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

interface AdminCourse {
  id: string;
  title: string;
  description: string;
  status: string;
  level: string;
  language: string;
  price: number;
  isFree: boolean;
  createdAt: string;
  instructor: { fullName: string; username: string; email: string };
  category: { name: string; nameMy: string };
  _count: { sections: number; enrollments: number };
}

function AdminCoursesSection() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('DRAFT');
  const courses = useQuery<{ courses: AdminCourse[] }>({
    queryKey: ['admin', 'courses', filter],
    queryFn: () => apiRequest(`/api/admin/courses?status=${filter}`),
  });
  const moderate = async (courseId: string, status: 'PUBLISHED' | 'ARCHIVED') => {
    await apiRequest(`/api/admin/courses/${courseId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
  };

  return <Card><CardHeader><div className="flex flex-wrap items-start justify-between gap-4"><div><CardTitle>{t('admin.courseTitle')}</CardTitle><CardDescription>{t('admin.courseSubtitle')}</CardDescription></div><select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-sm"><option value="DRAFT">{t('admin.awaitingApproval')}</option><option value="PUBLISHED">{t('admin.published')}</option><option value="ARCHIVED">{t('admin.rejected')}</option></select></div></CardHeader><CardContent>{courses.isLoading ? <p className="py-8 text-center text-sm text-muted-foreground">{t('common.loading')}</p> : <div className="space-y-3">{courses.data?.courses.map((course) => <div key={course.id} className="rounded-lg border border-border p-4"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{course.title}</p><Badge variant="secondary">{course.status}</Badge></div><p className="mt-1 text-sm text-muted-foreground">{course.category.name} · {course.level} · {course.language.toUpperCase()}</p><p className="mt-1 text-xs text-muted-foreground">{t('admin.submittedBy')} {course.instructor.fullName} (@{course.instructor.username}) · {course.instructor.email}</p><p className="mt-1 text-xs text-muted-foreground">{course._count.sections} {t('admin.sections')} · {course._count.enrollments} {t('admin.enrollments')}</p></div>{course.status === 'DRAFT' ? <div className="flex gap-2"><Button size="sm" onClick={() => void moderate(course.id, 'PUBLISHED')}>{t('admin.approveCourse')}</Button><Button size="sm" variant="outline" onClick={() => void moderate(course.id, 'ARCHIVED')}>{t('admin.rejectCourse')}</Button></div> : null}</div></div>)}{!courses.data?.courses.length ? <p className="py-8 text-center text-sm text-muted-foreground">{t('admin.noCourses')}</p> : null}</div>}</CardContent></Card>;
}

interface InstructorCourse {
  id: string;
  title: string;
  slug: string;
  status: string;
  level: string;
  language: string;
  isFree: boolean;
  price: number;
  category: { id: string; name: string; nameMy: string };
  _count: { sections: number; enrollments: number };
  sections: Array<{ id: string; title: string; titleMy: string | null; orderIndex: number; _count: { lessons: number } }>;
}

function InstructorCoursesSection() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ title: '', subtitle: '', description: '', categoryId: '', level: 'BEGINNER', language: 'en', isFree: true, price: '0' });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sectionDrafts, setSectionDrafts] = useState<Record<string, { title: string; titleMy: string }>>({});
  const categories = useQuery<{ categories: Array<{ id: string; name: string; nameMy: string }> }>({
    queryKey: ['course-categories'],
    queryFn: () => apiRequest('/api/courses/categories'),
  });
  const courses = useQuery<{ courses: InstructorCourse[] }>({
    queryKey: ['instructor', 'courses'],
    queryFn: () => apiRequest('/api/courses/mine'),
  });

  const createCourse = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await apiRequest('/api/courses', { method: 'POST', body: JSON.stringify({ ...form, price: Number(form.price) }) });
      setForm({ title: '', subtitle: '', description: '', categoryId: '', level: 'BEGINNER', language: 'en', isFree: true, price: '0' });
      setMessage(t('instructor.courseCreated'));
      await courses.refetch();
    } catch {
      setError(t('instructor.courseCreateError'));
    }
  };

  const createSection = async (courseId: string) => {
    const draft = sectionDrafts[courseId];
    if (!draft?.title.trim()) return;
    setError(null);
    try {
      await apiRequest(`/api/courses/${courseId}/sections`, {
        method: 'POST',
        body: JSON.stringify({ title: draft.title, titleMy: draft.titleMy || null }),
      });
      setSectionDrafts({ ...sectionDrafts, [courseId]: { title: '', titleMy: '' } });
      await courses.refetch();
    } catch {
      setError(t('instructor.sectionCreateError'));
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>{t('instructor.createCourseTitle')}</CardTitle><CardDescription>{t('instructor.createCourseSubtitle')}</CardDescription></CardHeader>
        <CardContent>
          {message ? <Alert variant="accent" className="mb-4"><CheckCircle2 className="h-4 w-4" /><AlertDescription>{message}</AlertDescription></Alert> : null}
          {error ? <Alert variant="destructive" className="mb-4"><AlertDescription>{error}</AlertDescription></Alert> : null}
          <form onSubmit={createCourse} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2"><label className="text-sm font-medium">{t('instructor.courseTitle')}</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" placeholder={t('instructor.courseTitlePlaceholder')} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">{t('instructor.subtitle')}</label><input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" /></div>
            <div className="space-y-2"><label className="text-sm font-medium">{t('instructor.category')}</label><select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">{t('instructor.chooseCategory')}</option>{(categories.data?.categories ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>
            <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><label className="text-sm font-medium">{t('instructor.level')}</label><select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="BEGINNER">Beginner</option><option value="INTERMEDIATE">Intermediate</option><option value="ADVANCED">Advanced</option></select></div><div className="space-y-2"><label className="text-sm font-medium">{t('instructor.language')}</label><select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="en">English</option><option value="my">မြန်မာ</option></select></div></div>
            <div className="space-y-2 md:col-span-2"><label className="text-sm font-medium">{t('instructor.description')}</label><textarea required minLength={20} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-32 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" /></div>
            <div className="flex items-center gap-3"><input id="isFree" type="checkbox" checked={form.isFree} onChange={(e) => setForm({ ...form, isFree: e.target.checked })} /><label htmlFor="isFree" className="text-sm font-medium">{t('instructor.freeCourse')}</label>{!form.isFree ? <input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="h-9 w-28 rounded-md border border-input bg-background px-3 text-sm" /> : null}</div>
            <div className="flex justify-end"><Button type="submit">{t('instructor.createCourse')}</Button></div>
          </form>
        </CardContent>
      </Card>
      <Card><CardHeader><CardTitle>{t('instructor.myCourses')}</CardTitle></CardHeader><CardContent><div className="space-y-4">{courses.data?.courses.map((course) => { const draft = sectionDrafts[course.id] ?? { title: '', titleMy: '' }; return <div key={course.id} className="rounded-lg border border-border p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold">{course.title}</p><p className="text-xs text-muted-foreground">{course.category.name} · {course._count.sections} sections · {course._count.enrollments} learners</p></div><Badge variant="secondary">{course.status}</Badge></div><div className="mt-3 space-y-2">{course.sections.map((section) => <div key={section.id} className="flex items-center justify-between rounded bg-muted/50 px-3 py-2 text-sm"><span>{section.orderIndex}. {section.title}</span><span className="text-xs text-muted-foreground">{section._count.lessons} lessons</span></div>)}</div><div className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><input value={draft.title} onChange={(e) => setSectionDrafts({ ...sectionDrafts, [course.id]: { ...draft, title: e.target.value } })} placeholder={t('instructor.sectionTitle')} className="h-9 rounded-md border border-input bg-background px-3 text-sm" /><input value={draft.titleMy} onChange={(e) => setSectionDrafts({ ...sectionDrafts, [course.id]: { ...draft, titleMy: e.target.value } })} placeholder={t('instructor.sectionTitleMy')} className="h-9 rounded-md border border-input bg-background px-3 text-sm" /><Button type="button" size="sm" onClick={() => void createSection(course.id)}>{t('instructor.addSection')}</Button></div></div>; })}{!courses.data?.courses.length && !courses.isLoading ? <p className="text-sm text-muted-foreground">{t('instructor.noCourses')}</p> : null}</div></CardContent></Card>
    </div>
  );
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

  if (user.role === 'ADMIN' && searchParams.get('section') === 'courses') {
    return <AppShell><div className="mx-auto max-w-6xl space-y-6"><div><h1 className="text-2xl font-bold tracking-tight">{t('admin.courseTitle')}</h1><p className="mt-1 text-sm text-muted-foreground">{t('admin.courseSubtitle')}</p></div><AdminCoursesSection /></div></AppShell>;
  }

  if (user.role === 'INSTRUCTOR' && searchParams.get('section') === 'courses' && user.instructorStatus === 'APPROVED') {
    return <AppShell><div className="mx-auto max-w-6xl space-y-6"><div><h1 className="text-2xl font-bold tracking-tight">{t('instructor.coursesTitle')}</h1><p className="mt-1 text-sm text-muted-foreground">{t('instructor.coursesSubtitle')}</p></div><InstructorCoursesSection /></div></AppShell>;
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
