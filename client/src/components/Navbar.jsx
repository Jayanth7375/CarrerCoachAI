import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  LogOut, Rocket, Trophy, Award, Code, HelpCircle, ChevronDown, 
  Sparkles, Shield, UserCheck, MessageSquare, FileText, Target, Menu, X,
  GraduationCap, Calendar, Users, Swords, Languages, Globe, Video
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MenuToggleIcon } from '@/components/ui/menu-toggle-icon';
import { createPortal } from 'react-dom';
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';

function useScroll(threshold) {
	const [scrolled, setScrolled] = React.useState(false);
	const onScroll = React.useCallback(() => {
		setScrolled(window.scrollY > threshold);
	}, [threshold]);
	React.useEffect(() => {
		window.addEventListener('scroll', onScroll);
		return () => window.removeEventListener('scroll', onScroll);
	}, [onScroll]);
	React.useEffect(() => {
		onScroll();
	}, [onScroll]);
	return scrolled;
}

function MobileMenu({ open, children, className, ...props }) {
	if (!open || typeof window === 'undefined') return null;
	return createPortal(
		<div
			id="mobile-menu"
			className={cn(
				'bg-background/95 supports-[backdrop-filter]:bg-background/50 backdrop-blur-lg',
				'fixed top-14 right-0 bottom-0 left-0 z-40 flex flex-col overflow-hidden border-y md:hidden',
			)}
		>
			<div
				data-slot={open ? 'open' : 'closed'}
				className={cn(
					'data-[slot=open]:animate-in data-[slot=open]:zoom-in-97 ease-out',
					'size-full p-4 overflow-hidden flex flex-col',
					className,
				)}
				{...props}
			>
				{children}
			</div>
		</div>,
		document.body,
	);
}

function ListItem({ title, description, icon: Icon, className, href, to, ...props }) {
	return (
		<NavigationMenuLink className={cn('w-full flex flex-row gap-x-2 data-[active=true]:focus:bg-accent data-[active=true]:hover:bg-accent data-[active=true]:bg-accent/50 data-[active=true]:text-accent-foreground hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground rounded-sm p-2', className)} asChild {...props}>
			<Link to={to || href || '#'}>
				<div className="bg-background/40 flex aspect-square size-12 items-center justify-center rounded-md border shadow-sm shrink-0">
					{Icon && <Icon className="text-primary size-5" />}
				</div>
				<div className="flex flex-col items-start justify-center">
					<span className="font-medium text-sm text-foreground">{title}</span>
					{description && <span className="text-muted-foreground text-xs line-clamp-2 mt-1">{description}</span>}
				</div>
			</Link>
		</NavigationMenuLink>
	);
}

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const token = localStorage.getItem('token');
  const [isCompany, setIsCompany] = useState(localStorage.getItem('isCompany') === 'true');
  const [rewards, setRewards] = useState({ xp: 0, level: 1 });
  const [open, setOpen] = useState(false);
  const scrolled = useScroll(10);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const langDropdownRef = useRef(null);

  useEffect(() => {
    const syncAuth = () => {
      setIsCompany(localStorage.getItem('isCompany') === 'true');
    };
    window.addEventListener('storage', syncAuth);
    window.addEventListener('authUpdated', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('authUpdated', syncAuth);
    };
  }, []);

  useEffect(() => {
    if (!token || isCompany) return;
    const fetchRewards = () => {
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reward`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data && data.xp !== undefined) {
            setRewards({ xp: data.xp, level: data.level });
          }
        })
        .catch(err => console.error(err));
    };
    fetchRewards();
    window.addEventListener('xpUpdated', fetchRewards);

    const handleClickOutside = (event) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('xpUpdated', fetchRewards);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [token, isCompany]);

  useEffect(() => {
    setOpen(false);
    setLangDropdownOpen(false);
  }, [location]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isCompany');
    localStorage.removeItem('companyName');
    setIsCompany(false);
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('authUpdated'));
    navigate('/login');
  };

  const languages = [
    { code: 'en', name: 'English (EN)' },
    { code: 'ta', name: 'தமிழ் (TA)' },
    { code: 'hi', name: 'हिन्दी (HI)' },
    { code: 'te', name: 'తెలుగు (TE)' },
    { code: 'ml', name: 'മലയാളം (ML)' }
  ];
  const currentLanguageName = languages.find(l => l.code === i18n.language)?.name || 'English (EN)';

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('language', code);
    setLangDropdownOpen(false);
    const setCookie = (name, value, days) => {
      const d = new Date();
      d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
      const expires = "expires=" + d.toUTCString();
      document.cookie = name + "=" + value + ";" + expires + ";path=/";
      document.cookie = name + "=" + value + ";" + expires + ";path=/;domain=" + window.location.hostname;
    };
    if (code === 'en') {
      setCookie('googtrans', '', -1);
    } else {
      setCookie('googtrans', `/en/${code}`, 365);
    }
    window.dispatchEvent(new Event('languageChanged'));
    window.location.reload();
  };

  const menuItems = isCompany
    ? [
        { path: '/company/dashboard', label: 'Dashboard' },
        { path: '/company/job-post', label: 'Post Job' }
      ]
    : [
        { path: '/dashboard', label: t('dashboard') },
        { path: '/chat', label: t('ai_chat') },
        { path: '/jobs', label: t('jobs') },
        { path: '/analytics', label: t('career_readiness') }
      ];

  const toolsItems = [
    { path: '/interview', label: 'Mock Interviews', icon: Award, desc: 'AI mock sessions with audio feedback' },
    { path: '/github', label: 'GitHub Audit', icon: Code, desc: 'Profile analyzer & Suggestions' },
    { path: '/resume-builder', label: 'CV Builder', icon: FileText, desc: 'STAR-aligned automated builder' },
    { path: '/courses', label: 'Course Portal', icon: GraduationCap, desc: 'Targeted skill-building tracks' },
    { path: '/planner', label: t('study_planner'), icon: Calendar, desc: 'AI 7-day study schedule scheduler' },
    { path: '/community', label: 'Community Feed', icon: MessageSquare, desc: 'Raise doubts and chat with peers' },
    { path: '/friends', label: 'Friend Portal', icon: Users, desc: 'Manage classmates and launch 1v1 duels' },
    { path: '/contest', label: 'Coding Arena', icon: Swords, desc: 'Hone coding with live AI grading' },
    { path: '/leaderboard', label: t('leaderboard'), icon: Trophy, desc: 'Global rankings & XP standing' },
    { path: '/rewards', label: t('rewards'), icon: Trophy, desc: 'Check milestones and achievements' },
    { path: '/certificates', label: 'Verified Certs', icon: Award, desc: 'Gemini visual OCR verifier' },
    { path: '/predictions', label: 'AI Predictions', icon: Sparkles, desc: 'Dropout risk & learning analytics' },
    { path: '/insights', label: 'Learning Insights', icon: Trophy, desc: 'Weekly completion statistics charts' },
    { path: '/career-twin', label: 'AI Career Twin', icon: Users, desc: 'Your Virtual AI avatar & Skill DNA Map' },
    { path: '/video-interview', label: 'Video Mock Simulator', icon: Video, desc: 'Webcam-based face eye-gaze tracker' },
    { path: '/project-generator', label: 'AI Project Builder', icon: Code, desc: 'Auto-generate full directory boilerplates' },
    { path: '/career-predictor', label: 'Career Future Predictor', icon: Sparkles, desc: '10-Year salaries & AI Replacement Risk' },
    { path: '/burnout-tracker', label: 'Emotional Wellness', icon: Calendar, desc: 'Burnout indices and fatigue diagnostics' }
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full shrink-0 bg-[#030303]/80 backdrop-blur-md border-b border-white/10 transition-all duration-300">
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 lg:px-8">
        <div className="flex items-center gap-5">
          <Link to="/" className="flex items-center gap-2 group shrink-0 hover:bg-accent rounded-md p-2 transition-colors">
            <div className="bg-orange-500/20 p-2 rounded-xl group-hover:bg-orange-500/30 transition-colors">
              <Rocket className="text-primary w-5 h-5" />
            </div>
            <span className="font-black text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-300 via-orange-500 to-orange-600 group-hover:from-zinc-200 group-hover:via-orange-400 group-hover:to-orange-500 transition-all">
              CareerPilot AI
            </span>
            {isCompany && (
              <span className="px-2 py-0.5 bg-violet-500/10 border border-violet-500/20 rounded-full text-[9px] font-extrabold text-violet-400 uppercase tracking-widest hidden sm:inline-block">
                Employer
              </span>
            )}
          </Link>
          
          <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList>
              {token && menuItems.map(item => (
                <NavigationMenuLink key={item.path} asChild>
                  <Link to={item.path} className={cn('px-4 py-2 hover:bg-accent hover:text-accent-foreground rounded-md transition-colors text-sm font-medium', location.pathname === item.path ? 'text-primary bg-accent/50' : 'text-muted-foreground')}>
                    {item.label}
                  </Link>
                </NavigationMenuLink>
              ))}

              {token && !isCompany && (
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="bg-transparent text-muted-foreground hover:text-foreground hover:bg-accent">AI Tools</NavigationMenuTrigger>
                  <NavigationMenuContent className="bg-popover p-2">
                    <div className="w-[600px] max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                      <ul className="grid grid-cols-2 gap-2">
                        {toolsItems.map((item, i) => (
                          <li key={i}>
                            <ListItem title={item.label} description={item.desc} icon={item.icon} to={item.path} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              )}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <div className="hidden items-center gap-4 lg:flex">
          <div className="relative" ref={langDropdownRef}>
            <button onClick={() => setLangDropdownOpen(!langDropdownOpen)} className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-accent rounded-xl text-xs font-medium text-muted-foreground hover:text-foreground transition-all cursor-pointer">
              <Globe className="w-4 h-4 text-primary" />
              <span>{currentLanguageName}</span>
              <ChevronDown className={cn('w-3.5 h-3.5 transition-transform duration-200', langDropdownOpen && 'rotate-180')} />
            </button>
            {langDropdownOpen && (
              <div className="absolute right-0 mt-2.5 w-44 bg-popover border border-border rounded-xl p-2 shadow-2xl z-[100]">
                <div className="grid gap-1">
                  {languages.map((lang) => (
                    <button key={lang.code} onClick={() => changeLanguage(lang.code)} className={cn('w-full text-left px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer', i18n.language === lang.code ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground')}>
                      {lang.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {token ? (
            <>
              {!isCompany && (
                <Link to="/rewards" className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1.5 rounded-full hover:bg-emerald-500/20 transition-all shrink-0">
                  <Trophy className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs text-foreground font-medium">Lvl {rewards.level}</span>
                  <span className="text-[10px] text-emerald-400 font-bold uppercase">{rewards.xp} XP</span>
                </Link>
              )}
              <Button variant="ghost" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link to="/login">Sign In</Link>
              </Button>
              <Button variant="outline" asChild className="hidden xl:inline-flex">
                <Link to="/company/login">Employer Access</Link>
              </Button>
              <Button asChild>
                <Link to="/register">Get Started</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2">
          {token && !isCompany && (
            <Link to="/rewards" className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full shrink-0 mr-2">
              <Trophy className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] text-emerald-400 font-bold">{rewards.xp} XP</span>
            </Link>
          )}
          <Button size="icon" variant="ghost" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
            <MenuToggleIcon open={open} className="size-5" duration={300} />
          </Button>
        </div>
      </nav>

      <MobileMenu open={open} className="flex flex-col justify-between gap-4">
        <div className="flex-1 overflow-y-auto space-y-6 pb-6">
          <div className="space-y-2 mt-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-2">Language</span>
            <div className="flex flex-wrap gap-2 px-2">
              {languages.map((lang) => (
                <button key={lang.code} onClick={() => changeLanguage(lang.code)} className={cn('px-3 py-1.5 text-xs font-medium rounded-lg transition-colors', i18n.language === lang.code ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground hover:bg-accent/80')}>
                  {lang.name}
                </button>
              ))}
            </div>
          </div>

          {token && (
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-2">Menu</span>
                <div className="flex flex-col gap-1">
                  {menuItems.map((item) => (
                    <Link key={item.path} to={item.path} onClick={() => setOpen(false)} className={cn('px-4 py-3 rounded-lg text-sm font-medium transition-colors', location.pathname === item.path ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-accent/50')}>
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
              
              {!isCompany && (
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-2">AI Tools</span>
                  <div className="flex flex-col gap-1">
                    {toolsItems.map((item) => (
                      <Link key={item.path} to={item.path} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors text-sm font-medium text-foreground">
                        <item.icon className="w-4 h-4 text-primary" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-4 border-t border-border shrink-0">
          {token ? (
            <Button variant="outline" onClick={handleLogout} className="w-full text-destructive hover:text-destructive hover:bg-destructive/10">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          ) : (
            <>
              <Button variant="outline" asChild className="w-full bg-transparent">
                <Link to="/login" onClick={() => setOpen(false)}>Sign In</Link>
              </Button>
              <Button variant="outline" asChild className="w-full bg-transparent">
                <Link to="/company/login" onClick={() => setOpen(false)}>Employer Access</Link>
              </Button>
              <Button asChild className="w-full">
                <Link to="/register" onClick={() => setOpen(false)}>Get Started</Link>
              </Button>
            </>
          )}
        </div>
      </MobileMenu>
    </header>
  );
};

export default Navbar;
