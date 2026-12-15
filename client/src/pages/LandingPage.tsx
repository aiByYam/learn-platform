import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  GraduationCap,
  Languages,
  MonitorPlay,
  PenTool,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getDashboardPathForRole, useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/lib/api';
import type { LandingCategory, LandingCourse, LandingOverview } from '@/types/auth';

const FALLBACK_CATEGORIES: LandingCategory[] = [
  {
    id: 'cat-cs',
    name: 'Computer Science',
    nameMy: 'ကွန်ပျူတာသိပ္ပံ',
    slug: 'computer-science',
    description: 'Software engineering, algorithms, databases, and cloud architecture.',
    icon: 'Code2',
    courseCount: 1,
  },
  {
    id: 'cat-biz',
    name: 'Business & Economics',
    nameMy: 'စီးပွားရေးနှင့် စီမံခန့်ခွဲမှု',
    slug: 'business-economics',
    description: 'Finance, strategy, entrepreneurship, and organizational leadership.',
    icon: 'Briefcase',
    courseCount: 0,
  },
  {
    id: 'cat-design',
    name: 'Design & Editorial',
    nameMy: 'ဒီဇိုင်းနှင့် စာတည်းဖြတ်မှု',
    slug: 'design-editorial',
    description: 'Typography, editorial systems, UI craft, and visual communication.',
    icon: 'PenTool',
    courseCount: 0,
  },
  {
    id: 'cat-lang',
    name: 'Languages & Humanities',
    nameMy: 'ဘာသာစကားနှင့် လူမှုသိပ္ပံ',
    slug: 'languages-humanities',
    description: 'Academic writing, Myanmar literature, and bilingual communication.',
    icon: 'BookOpen',
    courseCount: 0,
  },
];

const FALLBACK_COURSES: LandingCourse[] = [
  {
    id: 'course-1',
    title: 'Foundations of Modern Web Engineering',
    titleMy: 'ခေတ်မီဝဘ်အင်ဂျင်နီယာပညာ အခြေခံ',
    slug: 'foundations-of-modern-web-engineering',
    subtitle: 'Master TypeScript, relational data modeling, and accessible bilingual interfaces.',
    subtitleMy: 'TypeScript၊ ဒေတာဘေ့စ်တည်ဆောက်ပုံနှင့် ဘာသာစကားနှစ်မျိုးသုံး UI များကို ကျွမ်းကျင်စွာလေ့လာပါ။',
    level: 'INTERMEDIATE',
    language: 'en',
    durationMinutes: 240,
    isFree: true,
    price: 0,
    category: {
      id: 'cat-cs',
      name: 'Computer Science',
      nameMy: 'ကွန်ပျူတာသိပ္ပံ',
      slug: 'computer-science',
    },
    instructor: {
      id: 'inst-1',
      fullName: 'Dr. Thura Aung',
      avatarUrl: null,
    },
    _count: {
      enrollments: 1,
      sections: 1,
    },
  },
];

function getCategoryIcon(iconName: string | null) {
  switch (iconName) {
    case 'Code2':
      return Code2;
    case 'Briefcase':
      return Briefcase;
    case 'PenTool':
      return PenTool;
    default:
      return BookOpen;
  }
}

export function LandingPage() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const isMy = i18n.language === 'my';

  const { data: overview } = useQuery<LandingOverview>({
    queryKey: ['public', 'landing'],
    queryFn: () => apiRequest<LandingOverview>('/api/public/landing'),
    retry: false,
    staleTime: 60 * 1000,
  });

  const stats = overview?.stats ?? {
    publishedCourses: 1,
    activeStudents: 1,
    approvedInstructors: 1,
  };
  const categories = overview?.categories?.length ? overview.categories : FALLBACK_CATEGORIES;
  const featuredCourses = overview?.featuredCourses?.length
    ? overview.featuredCourses
    : FALLBACK_COURSES;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <Badge variant="accent" className="px-3 py-1 text-xs">
                {t('landing.eyebrow')}
              </Badge>

              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                {t('landing.heroTitle')}
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {t('landing.heroSubtitle')}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {isAuthenticated && user ? (
                  <Button size="lg" asChild className="gap-2">
                    <Link to={getDashboardPathForRole(user.role)}>
                      <span>{t('nav.dashboard')}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button size="lg" asChild className="gap-2">
                      <Link to="/courses">
                        <span>{t('landing.primaryCta')}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button size="lg" variant="outline" asChild>
                      <Link to="/login">{t('landing.secondaryCta')}</Link>
                    </Button>
                  </>
                )}
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-4 border-t border-border pt-8">
                <div>
                  <p className="text-2xl font-bold text-primary sm:text-3xl">
                    {stats.publishedCourses}
                  </p>
                  <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                    {t('landing.stats.publishedCourses')}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary sm:text-3xl">
                    {stats.activeStudents}
                  </p>
                  <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                    {t('landing.stats.activeStudents')}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary sm:text-3xl">
                    {stats.approvedInstructors}
                  </p>
                  <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                    {t('landing.stats.approvedInstructors')}
                  </p>
                </div>
              </div>
            </div>

            {/* Editorial Preview Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-border bg-background p-6 shadow-editorial">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{t('brand.name')}</p>
                      <p className="text-xs text-muted-foreground">EN • မြန်မာ</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-accent/40 text-accent">
                    RBAC
                  </Badge>
                </div>

                <div className="mt-5 space-y-4">
                  {[
                    {
                      icon: Languages,
                      title: t('landing.pillars.bilingualTitle'),
                      tag: 'EN / MY',
                    },
                    {
                      icon: MonitorPlay,
                      title: t('landing.pillars.classroomTitle'),
                      tag: 'HD + PDF',
                    },
                    {
                      icon: Award,
                      title: t('landing.pillars.assessmentTitle'),
                      tag: 'Verified ID',
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.tag}
                        className="flex items-start justify-between gap-3 rounded-lg border border-border bg-card p-3.5"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{item.title}</p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="shrink-0 text-[11px]">
                          {item.tag}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Methodology / Pillars */}
      <section id="methodology" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t('landing.pillarsTitle')}
          </h2>
          <p className="text-muted-foreground">{t('landing.pillarsSubtitle')}</p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Languages className="h-5 w-5" />
              </div>
              <CardTitle>{t('landing.pillars.bilingualTitle')}</CardTitle>
              <CardDescription>{t('landing.pillars.bilingualDesc')}</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <MonitorPlay className="h-5 w-5" />
              </div>
              <CardTitle>{t('landing.pillars.classroomTitle')}</CardTitle>
              <CardDescription>{t('landing.pillars.classroomDesc')}</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <CardTitle>{t('landing.pillars.assessmentTitle')}</CardTitle>
              <CardDescription>{t('landing.pillars.assessmentDesc')}</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Academic Categories & Featured Curriculum */}
      <section id="curriculum" className="border-t border-border bg-card/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t('landing.categoriesTitle')}
            </h2>
            <p className="text-muted-foreground">{t('landing.categoriesSubtitle')}</p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => {
              const Icon = getCategoryIcon(category.icon);
              return (
                <Card key={category.id} className="transition-colors hover:border-primary/40">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <Badge variant="secondary">
                        {category.courseCount} {t('common.courses')}
                      </Badge>
                    </div>
                    <CardTitle className="pt-3 text-base">
                      {isMy ? category.nameMy : category.name}
                    </CardTitle>
                    {category.description ? (
                      <CardDescription className="line-clamp-2 text-xs">
                        {category.description}
                      </CardDescription>
                    ) : null}
                  </CardHeader>
                </Card>
              );
            })}
          </div>

          {/* Featured Courses */}
          <div className="mt-14 max-w-2xl space-y-2">
            <h3 className="text-xl font-bold tracking-tight sm:text-2xl">
              {t('landing.featuredTitle')}
            </h3>
            <p className="text-sm text-muted-foreground">{t('landing.featuredSubtitle')}</p>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <Card key={course.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="accent">
                      {isMy ? course.category.nameMy : course.category.name}
                    </Badge>
                    <Badge variant="outline">
                      {course.isFree ? t('common.free') : `$${course.price}`}
                    </Badge>
                  </div>
                  <CardTitle className="pt-2">
                    <Link
                      to={`/courses/${course.slug}`}
                      className="hover:text-primary hover:underline"
                    >
                      {isMy && course.titleMy ? course.titleMy : course.title}
                    </Link>
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {isMy && course.subtitleMy ? course.subtitleMy : course.subtitle}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      {course.instructor.fullName}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {course.durationMinutes} {t('common.minutes')}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-primary/20 bg-primary p-8 text-primary-foreground shadow-editorial sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">{t('landing.ctaBannerTitle')}</h2>
            <p className="text-sm text-primary-foreground/85 sm:text-base">
              {t('landing.ctaBannerSubtitle')}
            </p>
          </div>
          <Button variant="accent" size="lg" asChild className="shrink-0">
            <Link to={isAuthenticated && user ? getDashboardPathForRole(user.role) : '/register'}>
              {t('landing.ctaBannerButton')}
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>{t('landing.footerCopy')}</p>
          <p className="text-xs">© {new Date().getFullYear()} LearnHub LMS</p>
        </div>
      </footer>
    </div>
  );
}
