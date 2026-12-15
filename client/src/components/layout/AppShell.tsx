import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  ClipboardList,
  Compass,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Settings,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { NotificationBell } from '@/components/common/NotificationBell';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDashboardPathForRole, useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import type { RoleName } from '@/types/auth';

interface NavItem {
  labelKey: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

function getSidebarItems(role: RoleName): NavItem[] {
  const basePath = getDashboardPathForRole(role);

  if (role === 'ADMIN') {
    return [
      { labelKey: 'nav.dashboard', to: basePath, icon: LayoutDashboard },
      { labelKey: 'nav.catalog', to: '/courses', icon: Compass },
      { labelKey: 'nav.users', to: `${basePath}?section=users`, icon: Users },
      { labelKey: 'nav.courses', to: `${basePath}?section=courses`, icon: BookOpen },
      { labelKey: 'nav.announcements', to: `${basePath}?section=announcements`, icon: Megaphone },
      { labelKey: 'nav.reports', to: `${basePath}?section=reports`, icon: BarChart3 },
      { labelKey: 'nav.settings', to: `${basePath}?section=settings`, icon: Settings },
      { labelKey: 'nav.profile', to: '/profile', icon: UserCircle },
    ];
  }

  if (role === 'INSTRUCTOR') {
    return [
      { labelKey: 'nav.dashboard', to: basePath, icon: LayoutDashboard },
      { labelKey: 'nav.catalog', to: '/courses', icon: Compass },
      { labelKey: 'nav.courses', to: `${basePath}?section=courses`, icon: BookOpen },
      { labelKey: 'nav.quizzes', to: `${basePath}?section=quizzes`, icon: ClipboardList },
      { labelKey: 'nav.assignments', to: `${basePath}?section=assignments`, icon: FileCheck2 },
      { labelKey: 'nav.profile', to: '/profile', icon: UserCircle },
    ];
  }

  return [
    { labelKey: 'nav.dashboard', to: basePath, icon: LayoutDashboard },
    { labelKey: 'nav.catalog', to: '/courses', icon: Compass },
    { labelKey: 'nav.courses', to: `${basePath}?section=courses`, icon: BookOpen },
    { labelKey: 'nav.quizzes', to: `${basePath}?section=quizzes`, icon: ClipboardList },
    { labelKey: 'nav.assignments', to: `${basePath}?section=assignments`, icon: FileCheck2 },
    { labelKey: 'nav.certificates', to: `${basePath}?section=certificates`, icon: Award },
    { labelKey: 'nav.profile', to: '/profile', icon: UserCircle },
  ];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const navItems = getSidebarItems(user.role);
  const currentFull = `${location.pathname}${location.search}`;
  const initials = user.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookOpenCheck className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight">{t('brand.name')}</span>
          </Link>
        </div>

        <div className="flex-1 space-y-1 p-4">
          <div className="mb-4 rounded-lg border border-border bg-muted/50 p-3">
            <div className="flex items-center gap-2.5">
              <Avatar className="h-9 w-9">
                {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.fullName} /> : null}
                <AvatarFallback>{initials || 'LH'}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{user.fullName}</p>
                <Badge variant="accent" className="mt-1 text-[10px]">
                  {t(`dashboard.roleBadge.${user.role}`)}
                </Badge>
              </div>
            </div>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentFull === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t(item.labelKey)}</span>
              </Link>
            );
          })}
        </div>

        <div className="border-t border-border p-4">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            <span>{t('nav.signOut')}</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col border-r border-border bg-card">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <span className="font-bold">{t('brand.name')}</span>
              <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 space-y-1 p-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = currentFull === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{t(item.labelKey)}</span>
                  </Link>
                );
              })}
            </div>
            <div className="border-t border-border p-4">
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 text-destructive"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                <span>{t('nav.signOut')}</span>
              </Button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>
            <h1 className="text-sm font-semibold text-muted-foreground sm:text-base">
              {t('dashboard.welcome', { name: user.fullName })}
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <NotificationBell />
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
