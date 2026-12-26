-- Make the server-only cache explicitly deny app-client access while satisfying the database linter.
CREATE POLICY "App clients cannot access API cache" ON public.api_response_cache
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

-- Keep user identity lookups planner-cached for row filtering.
ALTER POLICY "Users read own charts" ON public.astro_charts
  USING (user_id = (SELECT auth.uid()));
ALTER POLICY "Likes visible with post visibility" ON public.post_likes
  USING (
    user_id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.community_posts p
      WHERE p.id = post_likes.post_id
        AND (p.visibility = 'public'::public.visibility_type OR p.user_id = (SELECT auth.uid()))
    )
  );

-- Separate anonymous public-post comment reads from signed-in owner/admin reads.
DROP POLICY IF EXISTS "Comments visible with post visibility" ON public.post_comments;
DROP POLICY IF EXISTS "Admins moderate all comments" ON public.post_comments;
CREATE POLICY "Public comments on public posts" ON public.post_comments
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.community_posts p
      WHERE p.id = post_comments.post_id
        AND p.visibility = 'public'::public.visibility_type
    )
  );
CREATE POLICY "Comments visible to signed-in users" ON public.post_comments
  FOR SELECT TO authenticated
  USING (
    post_comments.user_id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.community_posts p
      WHERE p.id = post_comments.post_id
        AND (p.visibility = 'public'::public.visibility_type OR p.user_id = (SELECT auth.uid()))
    )
    OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
  );
ALTER POLICY "Authenticated users create comments" ON public.post_comments
  WITH CHECK (
    auth.uid() = user_id
    OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
  );
ALTER POLICY "Users delete own comments" ON public.post_comments
  USING (
    auth.uid() = user_id
    OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
  );
ALTER POLICY "Users update own comments" ON public.post_comments
  USING (
    auth.uid() = user_id
    OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
  );