-- Close direct-read and direct-write paths used to poison shared or private records.
DROP POLICY IF EXISTS "Public read cache" ON public.api_response_cache;
REVOKE ALL ON TABLE public.api_response_cache FROM anon, authenticated;
GRANT ALL ON TABLE public.api_response_cache TO service_role;

DROP POLICY IF EXISTS "Anyone can read cache" ON public.youtube_shorts_cache;
REVOKE ALL ON TABLE public.youtube_shorts_cache FROM anon, authenticated;
GRANT ALL ON TABLE public.youtube_shorts_cache TO service_role;

-- The chart cache is server-managed; authenticated users may read only their own rows.
DROP POLICY IF EXISTS "Users insert charts" ON public.astro_charts;
DROP POLICY IF EXISTS "Users read own or anonymous charts" ON public.astro_charts;
CREATE POLICY "Users read own charts" ON public.astro_charts
  FOR SELECT TO authenticated USING (user_id = auth.uid());
REVOKE ALL ON TABLE public.astro_charts FROM anon, authenticated;
GRANT SELECT ON TABLE public.astro_charts TO authenticated;
GRANT ALL ON TABLE public.astro_charts TO service_role;

-- Only the trusted matching function may create scored match-history rows.
DROP POLICY IF EXISTS "Users create own kundali history" ON public.kundali_match_history;
REVOKE INSERT ON TABLE public.kundali_match_history FROM anon, authenticated;
GRANT ALL ON TABLE public.kundali_match_history TO service_role;

-- Usage counters are read-only to app users; edge functions update them atomically.
DROP POLICY IF EXISTS "Users insert own usage" ON public.user_api_usage;
REVOKE INSERT ON TABLE public.user_api_usage FROM anon, authenticated;
GRANT ALL ON TABLE public.user_api_usage TO service_role;

-- Hide like and comment rows unless the parent post is public, belongs to the viewer,
-- or the row itself belongs to the signed-in viewer.
DROP POLICY IF EXISTS "Likes viewable by authenticated" ON public.post_likes;
CREATE POLICY "Likes visible with post visibility" ON public.post_likes
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.community_posts p
      WHERE p.id = post_likes.post_id
        AND (p.visibility = 'public'::public.visibility_type OR p.user_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Comments viewable by everyone" ON public.post_comments;
CREATE POLICY "Comments visible with post visibility" ON public.post_comments
  FOR SELECT TO public
  USING (
    post_comments.user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.community_posts p
      WHERE p.id = post_comments.post_id
        AND (p.visibility = 'public'::public.visibility_type OR p.user_id = auth.uid())
    )
  );

-- Role checks may inspect only the caller's own roles, unless the caller is an admin.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT auth.uid() IS NOT NULL
    AND (
      _user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.user_roles actor
        WHERE actor.user_id = auth.uid() AND actor.role = 'admin'::public.app_role
      )
    )
    AND EXISTS (
      SELECT 1 FROM public.user_roles target
      WHERE target.user_id = _user_id AND target.role = _role
    )
$function$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
-- These storage rules only grant administrators write access; scope them to
-- authenticated sessions so anonymous requests never need to execute has_role.
ALTER POLICY "Admins can delete community media" ON storage.objects TO authenticated;
ALTER POLICY "Admins can delete storage" ON storage.objects TO authenticated;
ALTER POLICY "Admins can manage all storage" ON storage.objects TO authenticated;
ALTER POLICY "Admins can update community media" ON storage.objects TO authenticated;
ALTER POLICY "Admins can upload to audio library" ON storage.objects TO authenticated;
ALTER POLICY "Admins can upload to community media" ON storage.objects TO authenticated;
ALTER POLICY "Admins can upload to saints images" ON storage.objects TO authenticated;
ALTER POLICY "Admins can upload to scriptures audio" ON storage.objects TO authenticated;
ALTER POLICY "Admins can upload to scriptures pdfs" ON storage.objects TO authenticated;
ALTER POLICY "Admins can upload to temple images" ON storage.objects TO authenticated;

-- Ignore client-provided streak values on profile creation and edits; the award RPC owns them.
CREATE OR REPLACE FUNCTION public.guard_profile_streak()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.streak_data := jsonb_build_object(
        'current_streak', 0,
        'longest_streak', 0,
        'last_activity', NULL
      );
    ELSE
      NEW.streak_data := OLD.streak_data;
    END IF;
  END IF;
  RETURN NEW;
END
$function$;
DROP TRIGGER IF EXISTS trg_guard_profile_streak ON public.profiles;
CREATE TRIGGER trg_guard_profile_streak
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_streak();

-- Prevent client-supplied post dates and self-featuring while retaining moderator curation.
CREATE OR REPLACE FUNCTION public.guard_community_post_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF length(NEW.content) > 2000 THEN
    RAISE EXCEPTION 'Post too long (max 2000 characters)';
  END IF;

  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.created_at := now();
      NEW.likes_count := 0;
      NEW.comments_count := 0;
      NEW.shares_count := 0;
      NEW.featured := false;
    ELSE
      NEW.created_at := OLD.created_at;
      NEW.likes_count := OLD.likes_count;
      NEW.comments_count := OLD.comments_count;
      NEW.shares_count := OLD.shares_count;
      NEW.user_id := OLD.user_id;
      IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
        NEW.featured := OLD.featured;
      ELSIF OLD.user_id = auth.uid()
        AND NEW.featured IS DISTINCT FROM OLD.featured
        AND NEW.featured IS TRUE THEN
        RAISE EXCEPTION 'A post author cannot feature their own post';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END
$function$;

-- Client-created referrals are pending only; completion and rewards are server-owned.
CREATE OR REPLACE FUNCTION public.guard_referral_reward_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status := 'pending';
      NEW.points_awarded := 0;
      NEW.referred_user_id := NULL;
      NEW.completed_at := NULL;
    ELSE
      NEW.referrer_id := OLD.referrer_id;
      NEW.referral_code := OLD.referral_code;
      NEW.referred_user_id := OLD.referred_user_id;
      NEW.status := OLD.status;
      NEW.points_awarded := OLD.points_awarded;
      NEW.completed_at := OLD.completed_at;
    END IF;
  END IF;
  RETURN NEW;
END
$function$;
DROP TRIGGER IF EXISTS trg_guard_referral_reward_fields ON public.referrals;
CREATE TRIGGER trg_guard_referral_reward_fields
  BEFORE INSERT OR UPDATE ON public.referrals
  FOR EACH ROW EXECUTE FUNCTION public.guard_referral_reward_fields();

-- Reward thresholds cannot be changed through signed-in client sessions.
CREATE OR REPLACE FUNCTION public.guard_achievement_reward_config()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' OR NEW.points_required IS DISTINCT FROM OLD.points_required THEN
      RAISE EXCEPTION 'Achievement reward thresholds are managed outside client sessions';
    END IF;
  END IF;
  RETURN NEW;
END
$function$;
DROP TRIGGER IF EXISTS trg_guard_achievement_reward_config ON public.achievements;
CREATE TRIGGER trg_guard_achievement_reward_config
  BEFORE INSERT OR UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.guard_achievement_reward_config();

-- Reward values for challenges can only be configured by trusted server operations.
CREATE OR REPLACE FUNCTION public.guard_challenge_reward_config()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' OR NEW.points_reward IS DISTINCT FROM OLD.points_reward THEN
      RAISE EXCEPTION 'Challenge reward values are managed outside client sessions';
    END IF;
  END IF;
  RETURN NEW;
END
$function$;
DROP TRIGGER IF EXISTS trg_guard_challenge_reward_config ON public.daily_challenges;
CREATE TRIGGER trg_guard_challenge_reward_config
  BEFORE INSERT OR UPDATE ON public.daily_challenges
  FOR EACH ROW EXECUTE FUNCTION public.guard_challenge_reward_config();