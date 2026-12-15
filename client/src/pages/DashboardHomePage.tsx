import { CheckCircle2, Clock, Search, ShieldCheck, UserCheck, UserX } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/lib/api';
import type { AuthUser } from '@/types/auth';

interface AdminUser extends AuthUser {
  counts: { enrollments: number; coursesTaught: number };
}

function AdminUsersSection() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const { data, isLoading } = useQuery<{ users: AdminUser[] }>({
    queryKey: ['admin', 'users', search, filter],
    queryFn: () => apiRequest(`/api/admin/users?${new URLSearchParams({ ...(search ? { search } : {}), ...(filter ? { status: filter } : {}) })}`),
  });

  const update = async (path: string, body: Record<string, unknown>) => {
    await apiRequest(path, { method: 'PATCH', body: JSON.stringify(body) });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <CardTitle>{t('admin.usersTitle')}</CardTitle>
            <CardDescription>{t('admin.usersSubtitle')}</CardDescription>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('admin.searchUsers')} className="h-9 w-52 rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
              <option value="">{t('common.all')}</option>
              <option value="pending">{t('admin.pending')}</option>
              <option value="active">{t('admin.active')}</option>
              <option value="banned">{t('admin.banned')}</option>
            </select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? <p className="py-8 text-center text-sm text-muted-foreground">{t('common.loading')}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead><tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-3 pr-4">{t('admin.user')}</th><th className="pb-3 pr-4">{t('admin.role')}</th><th className="pb-3 pr-4">{t('admin.status')}</th><th className="pb-3 pr-4">{t('admin.approval')}</th><th className="pb-3 pr-4">{t('admin.activity')}</th><th className="pb-3">{t('admin.actions')}</th>
              </tr></thead>
              <tbody>
                {(data?.users ?? []).map((person) => (
                  <tr key={person.id} className="border-b last:border-0">
                    <td className="py-4 pr-4"><div className="flex items-center gap-3"><Avatar className="h-9 w-9"><AvatarImage src={person.avatarUrl ?? undefined} /><AvatarFallback>{person.fullName.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar><div><p className="font-medium">{person.fullName}</p><p className="text-xs text-muted-foreground">@{person.username} · {person.email}</p></div></div></td>
                    <td className="py-4 pr-4"><select value={person.role} onChange={(e) => void update(`/api/admin/users/${person.id}/role`, { role: e.target.value })} className="rounded-md border border-input bg-background px-2 py-1 text-xs"><option value="STUDENT">Student</option><option value="INSTRUCTOR">Instructor</option><option value="ADMIN">Admin</option></select></td>
                    <td className="py-4 pr-4"><Badge variant={person.isActive ? 'accent' : 'destructive'}>{person.isActive ? t('admin.active') : t('admin.banned')}</Badge><p className="mt-1 text-xs text-muted-foreground">{person.isEmailVerified ? t('admin.verified') : t('admin.unverified')}</p></td>
                    <td className="py-4 pr-4">{person.role === 'INSTRUCTOR' ? <Badge variant={person.instructorStatus === 'APPROVED' ? 'accent' : 'secondary'}>{person.instructorStatus}</Badge> : <span className="text-muted-foreground">—</span>}</td>
                    <td className="py-4 pr-4 text-xs text-muted-foreground">{person.counts.enrollments} {t('admin.enrollments')}<br />{person.counts.coursesTaught} {t('admin.courses')}</td>
                    <td className="py-4"><div className="flex flex-wrap gap-2">{person.role === 'INSTRUCTOR' && person.instructorStatus === 'PENDING' ? <Button size="sm" variant="outline" className="gap-1" onClick={() => void update(`/api/admin/users/${person.id}/approval`, { action: 'approve' })}><UserCheck className="h-3.5 w-3.5" />{t('admin.approve')}</Button> : null}{person.role === 'INSTRUCTOR' && person.instructorStatus === 'PENDING' ? <Button size="sm" variant="ghost" onClick={() => void update(`/api/admin/users/${person.id}/approval`, { action: 'reject' })}>{t('admin.reject')}</Button> : null}<Button size="sm" variant={person.isActive ? 'destructive' : 'outline'} className="gap-1" onClick={() => void update(`/api/admin/users/${person.id}/status`, { active: !person.isActive })}>{person.isActive ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}{person.isActive ? t('admin.ban') : t('admin.unban')}</Button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data?.users.length ? <p className="py-8 text-center text-sm text-muted-foreground">{t('admin.noUsers')}</p> : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function DashboardHomePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  if (!user) return null;

  if (user.role === 'ADMIN' && searchParams.get('section') === 'users') {
    return <AppShell><div className="mx-auto max-w-7xl space-y-6"><div><h1 className="text-2xl font-bold tracking-tight">{t('admin.title')}</h1><p className="mt-1 text-sm text-muted-foreground">{t('admin.subtitle')}</p></div><AdminUsersSection /></div></AppShell>;
  }

  const upcomingDescription =
    user.role === 'ADMIN'
      ? t('dashboard.upcomingAdmin')
      : user.role === 'INSTRUCTOR'
        ? t('dashboard.upcomingInstructor')
        : t('dashboard.upcomingStudent');

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        {user.role === 'INSTRUCTOR' && user.instructorStatus === 'PENDING' ? (
          <Alert variant="accent">
            <Clock className="h-4 w-4" />
            <AlertDescription>{t('dashboard.instructorPendingBanner')}</AlertDescription>
          </Alert>
        ) : null}

        <Card className="border-primary/20">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-accent" />
                <CardTitle>{t('dashboard.phase1Title')}</CardTitle>
              </div>
              <Badge variant="default">{t(`dashboard.roleBadge.${user.role}`)}</Badge>
            </div>
            <CardDescription>{t('dashboard.phase1Subtitle')}</CardDescription>
          </CardHeader>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <CardTitle className="text-base">{t('dashboard.sessionCardTitle')}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">{t('dashboard.username')}</span>
                <span className="font-medium">@{user.username}</span>
              </div>
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">{t('dashboard.email')}</span>
                <span className="font-medium">{user.email}</span>
              </div>
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="text-muted-foreground">{t('dashboard.role')}</span>
                <Badge variant="secondary">{t(`dashboard.roleBadge.${user.role}`)}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t('dashboard.languagePref')}</span>
                <span className="font-medium uppercase">{user.languagePreference}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('dashboard.upcomingModulesTitle')}</CardTitle>
              <CardDescription className="pt-1 leading-relaxed">
                {upcomingDescription}
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
