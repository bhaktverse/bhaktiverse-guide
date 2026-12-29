import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  Compass,
  Crown,
  Hand,
  Heart,
  Home,
  LogOut,
  MessageCircle,
  Music2,
  Sparkles,
  Star,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/useAuth';
import MobileBottomNav from '@/components/MobileBottomNav';
import GlobalSearch from '@/components/GlobalSearch';
import NotificationCenter from '@/components/NotificationCenter';
import ThemeToggle from '@/components/ThemeToggle';

const Navigation = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const active = (...paths: string[]) =>
    paths.some((path) => pathname === path || (path !== '/' && pathname.startsWith(`${path}/`)));

  const logout = async () => {
    await signOut();
    navigate('/auth');
  };

  const exploreLinks = [
    { label: 'Saints & teachers', path: '/saints', icon: UsersRound },
    { label: 'Sacred scriptures', path: '/scriptures', icon: BookOpen },
    { label: 'Temples & darshan', path: '/temples', icon: Compass },
    { label: 'Devotional audio', path: '/audio-library', icon: Music2 },
    { label: 'Daily devotion', path: '/daily-devotion', icon: Heart },
    { label: 'Sacred calendar', path: '/spiritual-calendar', icon: CalendarDays },
  ];

  const serviceLinks = [
    { label: 'Palm reading', path: '/palm-reading', icon: Hand },
    { label: 'Numerology', path: '/numerology', icon: Sparkles },
    { label: 'Daily horoscope', path: '/horoscope', icon: Compass },
    { label: 'Kundali match', path: '/kundali-match', icon: Heart },
  ];

  const menuClass = (paths: string[]) =>
    `inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm transition-colors ${
      active(...paths) ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
    }`;

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/75">
        <nav aria-label="Main navigation" className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" aria-label="BhaktVerse home" className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-xl shadow-sm transition-transform group-hover:scale-105" aria-hidden="true">🕉️</span>
              <span className="hidden text-lg font-bold tracking-tight text-foreground sm:block">Bhakt<span className="text-primary">Verse</span></span>
            </Link>
            <div className="hidden xl:block">
              {user && <GlobalSearch />}
            </div>
          </div>

          <div className="hidden items-center gap-1 xl:flex">
            {user && (
              <Link to="/dashboard" className={menuClass(['/dashboard'])} aria-current={active('/dashboard') ? 'page' : undefined}>
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Link>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger className={menuClass(exploreLinks.map((item) => item.path))}>
                <BookOpen className="h-4 w-4" />
                <span>Explore</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-60 rounded-2xl border-border/70 bg-popover/95 p-2 shadow-xl backdrop-blur-xl">
                {exploreLinks.map(({ label, path, icon: Icon }) => (
                  <DropdownMenuItem key={path} asChild className="cursor-pointer rounded-xl py-2.5">
                    <Link to={path}><Icon className="mr-2.5 h-4 w-4 text-primary" />{label}</Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger className={menuClass(serviceLinks.map((item) => item.path))}>
                <Sparkles className="h-4 w-4" />
                <span>Guidance</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-56 rounded-2xl border-border/70 bg-popover/95 p-2 shadow-xl backdrop-blur-xl">
                {serviceLinks.map(({ label, path, icon: Icon }) => (
                  <DropdownMenuItem key={path} asChild className="cursor-pointer rounded-xl py-2.5">
                    <Link to={path}><Icon className="mr-2.5 h-4 w-4 text-primary" />{label}</Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link to="/community" className={menuClass(['/community'])} aria-current={active('/community') ? 'page' : undefined}>
              <MessageCircle className="h-4 w-4" />
              <span>Community</span>
            </Link>
            {user && (
              <Link to="/leaderboard" className={menuClass(['/leaderboard'])} aria-current={active('/leaderboard') ? 'page' : undefined}>
                <Star className="h-4 w-4" />
                <span>Leaderboard</span>
              </Link>
            )}
            <Link to="/premium" className={`inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm transition-colors ${active('/premium') ? 'bg-secondary/15 text-secondary' : 'text-secondary hover:bg-secondary/10'}`}>
              <Crown className="h-4 w-4" />
              <span>Premium</span>
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <ThemeToggle />
            {user ? (
              <>
                <NotificationCenter />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" aria-label="Open account menu" className="h-10 w-10 rounded-full border-border/70 bg-card/60">
                      <UserRound className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52 rounded-2xl border-border/70 p-2">
                    <DropdownMenuItem asChild className="cursor-pointer rounded-xl py-2.5"><Link to="/profile"><UserRound className="mr-2.5 h-4 w-4" />My profile</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer rounded-xl py-2.5"><Link to="/favorites"><Heart className="mr-2.5 h-4 w-4" />Saved favorites</Link></DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="cursor-pointer rounded-xl py-2.5 text-destructive focus:text-destructive"><LogOut className="mr-2.5 h-4 w-4" />Sign out</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button asChild size="sm" className="h-10 rounded-full px-4 shadow-sm">
                <Link to="/auth"><Sparkles className="mr-2 h-4 w-4" />Get started</Link>
              </Button>
            )}
            <div className="xl:hidden">
              {user && <GlobalSearch />}
            </div>
          </div>
        </nav>
      </header>
      <MobileBottomNav />
    </>
  );
};

export default Navigation;