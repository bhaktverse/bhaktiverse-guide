import { useEffect, useState, lazy, Suspense } from "react";
import { usePageTitle } from '@/hooks/usePageTitle';
import GitaVerseWidget from "@/components/GitaVerseWidget";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Navigation from "@/components/Navigation";
import MobileBottomNav from "@/components/MobileBottomNav";
import Breadcrumbs from "@/components/Breadcrumbs";
import DashboardSkeleton from "@/components/DashboardSkeleton";
import ScrollToTop from "@/components/ScrollToTop";
import { 
  Calendar, 
  BookOpen, 
  Heart, 
  Flame, 
  Target, 
  Trophy, 
  Star, 
  Sparkles,
  Hand,
  Binary,
  Music,
  MapPin,
  Users,
  ArrowRight,
  Zap,
  ChevronRight,
  Sun,
  Moon,
  Clock,
  TrendingUp,
  Gift,
  Crown,
  Scroll,
  Play,
  Loader2
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import OnboardingWizard from "@/components/OnboardingWizard";
import ShortsFeed from "@/components/ShortsFeed";

interface DailyDevotion {
  id: string;
  deity: string;
  color: string | null;
  mantra: string | null;
  planet: string;
  day_of_week: number;
  benefits: string | null;
}

interface DashboardStats {
  currentStreak: number;
  longestStreak: number;
  totalMantras: number;
  readingMinutes: number;
  meditationMinutes: number;
  level: number;
  xp: number;
  dailyGoals: {
    mantras: number;
    reading_minutes: number;
    meditation_minutes: number;
  };
}

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  usePageTitle('Dashboard');
  const navigate = useNavigate();
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    currentStreak: 0,
    longestStreak: 0,
    totalMantras: 0,
    readingMinutes: 0,
    meditationMinutes: 0,
    level: 1,
    xp: 0,
    dailyGoals: {
      mantras: 108,
      reading_minutes: 15,
      meditation_minutes: 10
    }
  });
  const [todayQuote, setTodayQuote] = useState("");
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [bhaktiShorts, setBhaktiShorts] = useState<any[]>([]);
  const [greeting, setGreeting] = useState({ text: "Namaste", icon: "🙏" });
  const [userName, setUserName] = useState("");
  const [userAvatarUrl, setUserAvatarUrl] = useState<string | null>(null);
  const [animateIn, setAnimateIn] = useState(false);
  const [todayDevotion, setTodayDevotion] = useState<DailyDevotion | null>(null);
  const [sadhanaLoading, setSadhanaLoading] = useState<string | null>(null);
  const [lastPalmReadingDate, setLastPalmReadingDate] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [aiCreditsUsed, setAiCreditsUsed] = useState(0);
  const [continueItems, setContinueItems] = useState<any[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    // Set greeting based on time of day
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting({ text: "शुभ प्रभात", icon: "🌅" });
    } else if (hour < 17) {
      setGreeting({ text: "नमस्ते", icon: "🙏" });
    } else {
      setGreeting({ text: "शुभ संध्या", icon: "🌆" });
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    setIsDataLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];

      // All independent queries in a single Promise.all
      const [profileRes, journeyRes, activitiesRes, usageRes, lastPalmRes, eventsRes, shortsRes, devotionRes, quoteRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('user_id', user?.id).maybeSingle(),
        supabase.from('spiritual_journey').select('*').eq('user_id', user?.id).maybeSingle(),
        supabase.from('user_activities').select('*').eq('user_id', user?.id).gte('created_at', today),
        supabase.from('user_api_usage').select('call_count').eq('user_id', user?.id).eq('usage_date', today),
        supabase.from('palm_reading_history').select('created_at').eq('user_id', user?.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('calendar_events').select('*').gte('date', today).order('date', { ascending: true }).limit(3),
        supabase.from('bhakti_shorts').select('*').eq('approved', true).eq('featured', true).order('created_at', { ascending: false }).limit(6),
        supabase.from('daily_devotions').select('*').eq('day_of_week', new Date().getDay()).maybeSingle(),
        supabase.from('spiritual_content').select('content, title').eq('category', 'teaching').limit(20),
      ]);

      // Process profile
      try {
        const profile = profileRes.data;
        if (profile) {
          setUserName(profile.name || user?.email?.split('@')[0] || 'Seeker');
          setUserAvatarUrl(profile.avatar_url || null);
          const deities = profile.favorite_deities as any[];
          if (!deities || deities.length === 0) setShowOnboarding(true);
          if (profile.streak_data && typeof profile.streak_data === 'object') {
            const streakData = profile.streak_data as any;
            setStats(prev => ({ ...prev, currentStreak: streakData.current_streak || 0, longestStreak: streakData.longest_streak || 0 }));
          }
        } else {
          setUserName(user?.email?.split('@')[0] || 'Seeker');
          setShowOnboarding(true);
        }
      } catch (e) { console.error('Profile processing failed:', e); }

      // Process journey
      try {
        if (journeyRes.data) {
          setStats(prev => ({ ...prev, level: journeyRes.data.level || 1, xp: journeyRes.data.experience_points || 0 }));
        }
      } catch (e) { console.error('Journey processing failed:', e); }

      // Process activities
      try {
        if (activitiesRes.data) {
          const activities = activitiesRes.data;
          const todayMantras = activities.filter(a => a.activity_type === 'mantra_chant').reduce((sum, a) => sum + ((a.activity_data as any)?.count || 0), 0);
          const todayReading = activities.filter(a => a.activity_type === 'scripture_read').reduce((sum, a) => sum + ((a.activity_data as any)?.minutes || 0), 0);
          const todayMeditation = activities.filter(a => a.activity_type === 'meditation').reduce((sum, a) => sum + ((a.activity_data as any)?.minutes || 0), 0);
          setStats(prev => ({ ...prev, totalMantras: todayMantras, readingMinutes: todayReading, meditationMinutes: todayMeditation }));
        }
      } catch (e) { console.error('Activities processing failed:', e); }

      // Process usage
      try {
        if (usageRes.data) {
          setAiCreditsUsed(usageRes.data.reduce((sum, row) => sum + row.call_count, 0));
        }
      } catch (e) { console.error('Usage processing failed:', e); }

      // Process palm
      try {
        if (lastPalmRes.data?.created_at) setLastPalmReadingDate(lastPalmRes.data.created_at);
      } catch (e) { console.error('Palm processing failed:', e); }

      // Process events
      try {
        if (eventsRes.data) {
          setUpcomingEvents(eventsRes.data.map(event => ({
            name: event.title,
            date: new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
            type: event.event_type
          })));
        }
      } catch (e) { console.error('Events processing failed:', e); }

      // Process shorts
      try {
        if (shortsRes.data) setBhaktiShorts(shortsRes.data);
      } catch (e) { console.error('Shorts processing failed:', e); }

      // Process devotion
      try {
        if (devotionRes.data) setTodayDevotion(devotionRes.data as DailyDevotion);
      } catch (e) { console.error('Devotion processing failed:', e); }

      // Process quote
      try {
        const quoteData = quoteRes.data;
        if (quoteData && quoteData.length > 0) {
          const randomQuote = quoteData[new Date().getDate() % quoteData.length];
          setTodayQuote(randomQuote.title ? `${randomQuote.content} — ${randomQuote.title}` : randomQuote.content);
        } else {
          const fallbackQuotes = [
            "The mind is everything. What you think you become. — Buddha",
            "The best way to find yourself is to lose yourself in service. — Gandhi",
            "Truth is one, paths are many. — Hindu Proverb",
          ];
          setTodayQuote(fallbackQuotes[new Date().getDate() % fallbackQuotes.length]);
        }
      } catch (e) { console.error('Quote processing failed:', e); }

      // Batch 3: Continue Your Journey items (depends on user, has nested queries)
      const items: any[] = [];
      
      const [chatSessionsRes, scriptureProgressRes] = await Promise.all([
        supabase.from('ai_chat_sessions').select('id, context_data, last_activity').eq('user_id', user?.id).eq('session_type', 'saint_specific').order('last_activity', { ascending: false }).limit(2),
        supabase.from('user_progress').select('content_id, progress_percentage, last_accessed').eq('user_id', user?.id).eq('content_type', 'scripture').eq('completed', false).order('last_accessed', { ascending: false }).limit(1),
      ]);

      // Process chat sessions — gather saint IDs and batch-fetch
      if (chatSessionsRes.data) {
        const saintIds = chatSessionsRes.data
          .map(s => (s.context_data as any)?.saint_id)
          .filter(Boolean);
        
        if (saintIds.length > 0) {
          const { data: saints } = await supabase
            .from('saints')
            .select('id, name')
            .in('id', saintIds);
          
          const saintMap = new Map(saints?.map(s => [s.id, s.name]) || []);
          
          for (const session of chatSessionsRes.data) {
            const saintId = (session.context_data as any)?.saint_id;
            const saintName = saintMap.get(saintId);
            if (saintName) {
              const diff = Math.floor((Date.now() - new Date(session.last_activity || '').getTime()) / 60000);
              const timeAgo = diff < 60 ? `${diff}m ago` : diff < 1440 ? `${Math.floor(diff / 60)}h ago` : `${Math.floor(diff / 1440)}d ago`;
              items.push({ icon: '🧘', title: `Chat with ${saintName}`, subtitle: timeAgo, path: `/saints/${saintId}/chat` });
            }
          }
        }
      }

      // Process scripture progress
      if (scriptureProgressRes.data && scriptureProgressRes.data.length > 0) {
        const sp = scriptureProgressRes.data[0];
        const { data: scripture } = await supabase.from('scriptures').select('title').eq('id', sp.content_id).maybeSingle();
        if (scripture) {
          items.push({ icon: '📖', title: scripture.title, subtitle: `${sp.progress_percentage}% done`, path: `/scriptures/${sp.content_id}` });
        }
      }

      setContinueItems(items.slice(0, 3));
      
    } catch (error) {
      console.error('Error loading dashboard:', error);
      setTodayQuote("Peace comes from within. Do not seek it without. — Buddha");
    } finally {
      setIsDataLoading(false);
      setTimeout(() => setAnimateIn(true), 100);
    }
  };

  if (authLoading || isDataLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-6 pb-24 md:pb-8 max-w-7xl">
          <Breadcrumbs className="mb-6" />
          <DashboardSkeleton />
        </div>
        <MobileBottomNav />
      </div>
    );
  }

  if (showOnboarding) {
    return <OnboardingWizard onComplete={() => setShowOnboarding(false)} />;
  }

  const mantrasProgress = Math.min((stats.totalMantras / stats.dailyGoals.mantras) * 100, 100);
  const readingProgress = Math.min((stats.readingMinutes / stats.dailyGoals.reading_minutes) * 100, 100);
  const meditationProgress = Math.min((stats.meditationMinutes / stats.dailyGoals.meditation_minutes) * 100, 100);
  const overallProgress = Math.round((mantrasProgress + readingProgress + meditationProgress) / 3);

  // Featured services - main actions
  const mainServices = [
    { 
      icon: Hand, 
      emoji: '🤚',
      label: 'AI Palm Reading', 
      description: 'Get personalized destiny insights from AI Guru',
      path: '/palm-reading', 
      gradient: 'from-purple-500 to-pink-500',
      featured: true,
      badge: 'Most Popular'
    },
    { 
      icon: Binary, 
      emoji: '🔮',
      label: 'Vedic Numerology', 
      description: 'Discover your life path through sacred numbers',
      path: '/numerology', 
      gradient: 'from-blue-500 to-indigo-500',
      featured: true,
      badge: 'New'
    },
  ];

  // Quick action grid
  const quickActions = [
    { emoji: '❤️', label: 'Favorites', path: '/favorites', description: 'Saved items' },
    { emoji: '🧘‍♂️', label: 'Saints', path: '/saints', description: 'Chat with saints' },
    { emoji: '🙏', label: 'Daily Puja', path: '/daily-devotion', description: 'Today\'s rituals' },
    { emoji: '🎵', label: 'Mantras', path: '/audio-library', description: 'Listen & chant' },
    { emoji: '🏛️', label: 'Temples', path: '/temples', description: 'Find nearby' },
    { emoji: '📖', label: 'Scriptures', path: '/scriptures', description: 'Read & learn' },
    { emoji: '📅', label: 'Calendar', path: '/spiritual-calendar', description: 'Festivals' },
    { emoji: '🌟', label: 'Horoscope', path: '/horoscope', description: 'Daily prediction' },
    { emoji: '💑', label: 'Kundali', path: '/kundali-match', description: 'Match making' },
  ];

  return (
    <div className="dashboard-ambient relative min-h-screen overflow-x-hidden">
      <Navigation />
      
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-5 pb-28 sm:px-6 sm:py-7 sm:pb-28 xl:px-8 xl:pb-10">
        {/* Breadcrumbs */}
        <Breadcrumbs className="mb-5 text-xs sm:mb-6 sm:text-sm" />

        {/* Animated Content Wrapper */}
        <div className={`space-y-5 sm:space-y-7 transition-all duration-700 ${animateIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        
        {/* Welcome Header */}
        <div className="relative overflow-hidden rounded-[1.65rem] border border-border/60 bg-gradient-to-br from-card via-card to-primary/[0.035] p-4 shadow-xl shadow-primary/[0.035] sm:rounded-[2rem] sm:p-6 md:p-8 animate-fade-in">
          {/* Decorative elements */}
          <div className="pointer-events-none absolute -right-20 -top-24 h-52 w-52 rounded-full bg-primary/10 blur-3xl sm:-right-12 sm:-top-28 sm:h-72 sm:w-72" />
          <div className="pointer-events-none absolute -bottom-28 left-1/4 h-48 w-48 rounded-full bg-secondary/10 blur-3xl sm:h-64 sm:w-64" />
          <div className="pointer-events-none absolute right-8 top-8 hidden text-6xl text-primary/[0.07] md:block" aria-hidden="true">✺</div>
          
          <div className="relative z-10 flex flex-col items-start justify-between gap-5 md:flex-row md:items-center sm:gap-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-14 w-14 flex-shrink-0 rounded-2xl border border-primary/25 shadow-lg shadow-primary/10 ring-4 ring-primary/5 sm:h-16 sm:w-16 md:h-[4.5rem] md:w-[4.5rem]">
                <AvatarImage src={userAvatarUrl || undefined} />
                <AvatarFallback className="bg-gradient-temple text-primary-foreground text-2xl font-bold">
                  {userName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
               <div className="min-w-0">
                <div className="mb-1.5 flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
                  <Clock className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                  <span className="truncate">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                </div>
                <h1 className="truncate text-xl font-bold tracking-tight sm:text-2xl md:text-3xl">
                  <span className="mr-1.5 sm:mr-2">{greeting.icon}</span>
                  <span className="bg-gradient-temple bg-clip-text text-transparent">{greeting.text}</span>
                  <span className="text-foreground">, {userName}!</span>
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="rounded-full border-primary/25 bg-primary/10 px-2.5">
                    <Crown className="h-3 w-3 mr-1" />
                    Level {stats.level}
                  </Badge>
                  <Badge variant="outline" className="rounded-full border-secondary/25 bg-secondary/10 px-2.5">
                    <Sparkles className="h-3 w-3 mr-1" />
                    {stats.xp} XP
                  </Badge>
                  <Badge variant="outline" className={`rounded-full px-2.5 ${aiCreditsUsed >= 18 ? 'border-destructive/30 bg-destructive/10 text-destructive' : 'border-border/70 bg-muted/50'}`}>
                    <Zap className="h-3 w-3 mr-1" />
                    AI: {aiCreditsUsed}/20
                  </Badge>
                </div>
              </div>
            </div>
            
            {/* Quick Stats Card */}
            <div className="flex w-full items-center gap-4 rounded-2xl border border-border/60 bg-background/45 p-3.5 backdrop-blur-sm sm:gap-6 sm:p-4 md:w-auto">
              <div className="flex-1 border-r border-border/60 px-2 text-center md:flex-none sm:px-4">
                <div className="text-2xl font-bold tracking-tight text-primary">{stats.currentStreak}</div>
                <div className="text-[10px] sm:text-xs text-muted-foreground">Day Streak 🔥</div>
              </div>
              <div className="flex-1 px-2 text-center md:flex-none sm:px-4">
                <div className="text-2xl font-bold tracking-tight text-secondary">{overallProgress}%</div>
                <div className="text-[10px] sm:text-xs text-muted-foreground">Today's Goal</div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Sadhana Widget */}
        {todayDevotion && (
          <Card className="overflow-hidden rounded-[1.5rem] border-primary/20 bg-gradient-to-r from-card via-card to-primary/[0.045] shadow-lg shadow-primary/[0.025] sm:rounded-[1.75rem]">
            <div className="h-1 bg-gradient-temple" />
            <CardContent className="p-3 sm:p-5">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-temple text-2xl shadow-lg shadow-primary/15 sm:h-14 sm:w-14 sm:text-3xl">
                    🙏
                  </div>
                   <div className="min-w-0 flex-1">
                    <h3 className="flex flex-wrap items-center gap-1.5 text-sm font-bold sm:gap-2 sm:text-base md:text-lg">
                      <Flame className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                      <span>Daily Sadhana</span>
                      {stats.currentStreak > 0 && (
                        <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] sm:text-xs">
                          🔥 {stats.currentStreak} Day Streak
                        </Badge>
                      )}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">
                      Today's Deity: <span className="font-semibold text-foreground">{todayDevotion.deity}</span>
                      {todayDevotion.color && (
                        <> • Color: <span className="font-semibold" style={{ color: todayDevotion.color === 'Red' ? '#ef4444' : todayDevotion.color === 'Yellow' ? '#eab308' : todayDevotion.color === 'Green' ? '#22c55e' : todayDevotion.color === 'White' ? '#94a3b8' : todayDevotion.color === 'Orange' ? '#f97316' : todayDevotion.color === 'Blue' ? '#3b82f6' : todayDevotion.color === 'Black' ? '#64748b' : 'inherit' }}>{todayDevotion.color}</span></>
                      )}
                    </p>
                    {todayDevotion.mantra && (
                      <p className="text-[10px] sm:text-xs text-primary font-medium mt-1 italic truncate">🕉️ {todayDevotion.mantra}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  {[
                    { label: 'Chant 108', type: 'mantra_chant' as const, data: { count: 108, mantra: todayDevotion.mantra || 'Om' }, points: 10, icon: '📿' },
                    { label: 'Read 15 min', type: 'scripture_read' as const, data: { minutes: 15 }, points: 15, icon: '📖' },
                    { label: 'Meditate', type: 'meditation' as const, data: { minutes: 10 }, points: 10, icon: '🧘' },
                  ].map((action) => (
                    <Button
                      key={action.type}
                      variant="outline"
                      size="sm"
                      className="h-10 min-w-0 flex-1 gap-1 rounded-xl border-border/70 bg-background/55 text-[10px] hover:border-primary/30 hover:bg-primary/10 sm:min-w-[88px] sm:flex-none sm:text-xs"
                      disabled={sadhanaLoading === action.type}
                      onClick={async () => {
                        if (!user) return;
                        setSadhanaLoading(action.type);
                        try {
                          // Server validates and awards points (anti-spoofing)
                          await supabase.rpc('award_activity', {
                            _activity_type: action.type,
                            _activity_data: action.data,
                          });

                          // Update local stats
                          setStats(prev => ({
                            ...prev,
                            totalMantras: action.type === 'mantra_chant' ? prev.totalMantras + 108 : prev.totalMantras,
                            readingMinutes: action.type === 'scripture_read' ? prev.readingMinutes + 15 : prev.readingMinutes,
                            meditationMinutes: action.type === 'meditation' ? prev.meditationMinutes + 10 : prev.meditationMinutes,
                          }));
                        } catch (e) {
                          console.error('Sadhana action error:', e);
                        } finally {
                          setSadhanaLoading(null);
                        }
                      }}
                    >
                      {sadhanaLoading === action.type ? <Loader2 className="h-3 w-3 animate-spin" /> : <span>{action.icon}</span>}
                      {action.label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Continue Your Journey */}
        {continueItems.length > 0 && (
          <Card className="card-sacred rounded-[1.5rem] border-border/60 bg-card/75 sm:rounded-[1.75rem]">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="h-5 w-5 text-primary" />
                Continue Your Journey
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory">
                {continueItems.map((item, idx) => (
                  <Button
                    key={idx}
                    variant="outline"
                    className="flex-shrink-0 h-auto py-2.5 px-3 sm:py-3 sm:px-4 gap-2 sm:gap-3 hover:shadow-divine transition-all hover:-translate-y-0.5 snap-start"
                    onClick={() => navigate(item.path)}
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <div className="text-left">
                      <div className="text-sm font-semibold">{item.title}</div>
                      <div className="text-xs text-muted-foreground">{item.subtitle}</div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground ml-2" />
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6 min-w-0">
            
            {/* Featured Services - Palm Reading & Numerology */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {mainServices.map((service) => (
                <Card 
                  key={service.path}
                  className="group relative cursor-pointer overflow-hidden rounded-[1.5rem] border border-border/60 bg-card/75 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/[0.05] sm:rounded-[1.75rem]"
                  onClick={() => navigate(service.path)}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-5 group-hover:opacity-10 transition-opacity`} />
                  <CardContent className="p-4 sm:p-6 relative z-10">
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br ${service.gradient} text-white shadow-lg group-hover:scale-110 transition-transform flex-shrink-0`}>
                        <service.icon className="h-5 w-5 sm:h-7 sm:w-7" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="font-bold text-base sm:text-lg group-hover:text-primary transition-colors">{service.label}</h3>
                          {service.badge && (
                            <Badge className={`text-xs ${service.badge === 'Most Popular' ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white' : 'bg-green-500/20 text-green-600'}`}>
                              {service.badge}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{service.description}</p>
                        <Button size="sm" variant="ghost" className="gap-1 p-0 h-auto text-primary hover:text-primary/80 hover:bg-transparent">
                          Get Reading <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Quick Actions Grid */}
            <Card className="card-sacred rounded-[1.5rem] border-border/60 bg-card/75 sm:rounded-[1.75rem]">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    Quick Actions
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3">
                  {quickActions.map((action) => (
                    <Button
                      key={action.path}
                      variant="ghost"
                      className="h-auto flex-col gap-1.5 sm:gap-2 p-2 sm:p-4 hover:shadow-divine transition-all duration-300 hover:-translate-y-1 group rounded-xl min-w-0"
                      onClick={() => navigate(action.path)}
                    >
                      <div className="text-2xl sm:text-3xl group-hover:scale-110 transition-transform">{action.emoji}</div>
                      <span className="text-[10px] sm:text-xs font-semibold text-foreground truncate w-full text-center">{action.label}</span>
                      <span className="text-[10px] text-muted-foreground hidden md:block">{action.description}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Bhakti Shorts - Enhanced with YouTube integration */}
            <ShortsFeed dbShorts={bhaktiShorts} />

            <Card className="card-sacred overflow-hidden rounded-[1.5rem] border-border/60 bg-card/75 sm:rounded-[1.75rem]">
              <CardHeader className="p-3 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                    <Target className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                    Today's Spiritual Goals
                  </CardTitle>
                  <Badge variant="outline" className="text-primary border-primary/30 text-xs w-fit">
                    {overallProgress}% Complete
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-5 px-3 sm:px-6 pb-3 sm:pb-6">
                {/* Mantras */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-medium flex items-center gap-2 min-w-0">
                      <div className="p-1.5 sm:p-2 rounded-lg bg-orange-500/10 flex-shrink-0">
                        <Flame className="h-4 w-4 text-orange-500" />
                      </div>
                      <span className="truncate">Mantras Chanted</span>
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-muted-foreground whitespace-nowrap flex-shrink-0">
                      {stats.totalMantras}/{stats.dailyGoals.mantras}
                    </span>
                  </div>
                  <Progress value={mantrasProgress} className="h-2" />
                </div>

                {/* Reading */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-medium flex items-center gap-2 min-w-0">
                      <div className="p-1.5 sm:p-2 rounded-lg bg-blue-500/10 flex-shrink-0">
                        <BookOpen className="h-4 w-4 text-blue-500" />
                      </div>
                      <span className="truncate">Scripture Reading</span>
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-muted-foreground whitespace-nowrap flex-shrink-0">
                      {stats.readingMinutes}/{stats.dailyGoals.reading_minutes} min
                    </span>
                  </div>
                  <Progress value={readingProgress} className="h-2" />
                </div>

                {/* Meditation */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-medium flex items-center gap-2 min-w-0">
                      <div className="p-1.5 sm:p-2 rounded-lg bg-purple-500/10 flex-shrink-0">
                        <Heart className="h-4 w-4 text-purple-500" />
                      </div>
                      <span className="truncate">Meditation</span>
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-muted-foreground whitespace-nowrap flex-shrink-0">
                      {stats.meditationMinutes}/{stats.dailyGoals.meditation_minutes} min
                    </span>
                  </div>
                  <Progress value={meditationProgress} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Today's Wisdom Quote */}
            <Card className="overflow-hidden rounded-[1.5rem] border-primary/15 bg-gradient-to-r from-card via-card-sacred to-card shadow-lg shadow-primary/[0.025] sm:rounded-[1.75rem]">
              <CardContent className="p-4 sm:p-6 relative">
                <div className="absolute top-0 right-0 text-6xl sm:text-8xl opacity-5 -mt-4 -mr-4">✨</div>
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="flex-shrink-0 text-2xl sm:text-3xl animate-sacred-float">📿</div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-primary mb-2 flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      Today's Spiritual Wisdom
                    </h3>
                    <p className="text-foreground italic text-sm sm:text-base md:text-lg leading-relaxed break-words">{todayQuote}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Gita Verse of the Day */}
          <div className="lg:col-span-2">
            <GitaVerseWidget variant="compact" />
          </div>

          {/* Right Sidebar */}
          <div className="space-y-4 sm:space-y-6 min-w-0">
            {/* Progress & Events side by side on small-medium, stacked on mobile and lg */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-6">
            {/* Streak & Level Card */}
            <Card className="card-sacred overflow-hidden rounded-[1.5rem] border-border/60 bg-card/75 sm:rounded-[1.75rem]">
              <CardHeader className="p-3 sm:p-6 pb-2 sm:pb-4">
                <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                  <Trophy className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />
                  Your Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 px-3 sm:px-6 pb-3 sm:pb-6">
                <div className="text-center p-3 sm:p-4 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-xl">
                  <div className="text-2xl sm:text-4xl font-bold text-amber-500">{stats.currentStreak}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">Day Streak 🔥</div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <div className="text-center p-2 sm:p-3 bg-muted/30 rounded-lg">
                    <div className="text-lg sm:text-xl font-bold text-primary">{stats.level}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">Level</div>
                  </div>
                  <div className="text-center p-2 sm:p-3 bg-muted/30 rounded-lg">
                    <div className="text-lg sm:text-xl font-bold text-secondary">{stats.xp}</div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground">XP</div>
                  </div>
                </div>
                
                <div className="text-center pt-2">
                  <div className="text-sm text-muted-foreground mb-1">Longest Streak</div>
                  <div className="font-semibold">{stats.longestStreak} days</div>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Events */}
            <Card className="card-sacred overflow-hidden rounded-[1.5rem] border-border/60 bg-card/75 sm:rounded-[1.75rem]">
              <CardHeader className="p-3 sm:p-6 pb-2 sm:pb-4">
                <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                  <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                  Upcoming Events
                </CardTitle>
              </CardHeader>
              <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
                {upcomingEvents.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingEvents.map((event, idx) => (
                      <div key={idx} className="flex items-center gap-2 sm:gap-3 p-1.5 sm:p-2 rounded-lg hover:bg-muted/30 transition-colors">
                        <div className="p-1.5 sm:p-2 rounded-lg bg-primary/10 flex-shrink-0">
                          <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-xs sm:text-sm truncate">{event.name}</p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">{event.date}</p>
                        </div>
                        <Badge variant="outline" className="text-[10px] sm:text-xs flex-shrink-0">
                          {event.type}
                        </Badge>
                      </div>
                    ))}
                    <Button 
                      variant="ghost" 
                      className="w-full text-primary"
                      onClick={() => navigate('/spiritual-calendar')}
                    >
                      View Calendar <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    <p className="text-sm">No upcoming events</p>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="mt-2 text-primary"
                      onClick={() => navigate('/spiritual-calendar')}
                    >
                      Explore Calendar
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
            </div> {/* End Progress & Events grid */}

            {/* Palm Re-scan Reminder */}
            {lastPalmReadingDate && (() => {
              const daysSince = Math.floor((Date.now() - new Date(lastPalmReadingDate).getTime()) / (1000 * 60 * 60 * 24));
              if (daysSince < 90) return null;
              const monthsSince = Math.floor(daysSince / 30);
              return (
                <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 via-card to-secondary/5 overflow-hidden">
                  <div className="h-1 bg-gradient-temple" />
                  <CardContent className="p-3 sm:p-5 text-center">
                    <div className="text-4xl mb-3">🤚</div>
                    <h3 className="font-bold text-base mb-1">Time for a Re-scan!</h3>
                    <p className="text-sm text-muted-foreground mb-1">
                      Your last palm reading was <span className="font-semibold text-foreground">{monthsSince} months ago</span>
                    </p>
                    <p className="text-xs text-muted-foreground mb-4">
                      Compare how your spiritual growth is reflected in your palm lines
                    </p>
                    <Button
                      size="sm"
                      className="w-full gap-2"
                      onClick={() => navigate('/palm-reading')}
                    >
                      <Hand className="h-4 w-4" />
                      Re-scan & Compare
                    </Button>
                  </CardContent>
                </Card>
              );
            })()}

            {/* Premium CTA */}
            <Card className="bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-pink-500/10 border-amber-500/30">
              <CardContent className="p-4 sm:p-5 text-center">
                <Crown className="h-8 w-8 sm:h-10 sm:w-10 mx-auto mb-2 sm:mb-3 text-amber-500" />
                <h3 className="font-bold text-base sm:text-lg mb-1">Unlock Premium</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                  Get detailed readings, PDF reports, and exclusive features
                </p>
                <Button 
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                  onClick={() => navigate('/premium')}
                >
                  Upgrade Now <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
        </div> {/* End animated wrapper */}
      </div>

      <ScrollToTop />
      <MobileBottomNav />
    </div>
  );
};

export default Dashboard;
