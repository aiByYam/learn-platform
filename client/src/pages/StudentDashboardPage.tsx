import { useQuery } from '@tanstack/react-query';
import {
  Award,
  Bookmark,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Compass,
  PlayCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/lib/api';

interface StudentDashboardData {
  summary: {
    enrolledCount: number;
    completedCoursesCount: number;
    completedLessonsCount: number;
    certificatesCount: number;
  };
  enrollments: Array<{
    id: string;
    courseId: string;
    status: string;
    progressPercent: number;
    course: {
      id: string;
      title: string;
      titleMy: string | null;
      slug: string;
      subtitle: string | null;
      subtitleMy: string | null;
      level: string;
      durationMinutes: number;
      totalLessons: number;
      firstLessonId: string | null;
      category: { name: string; nameMy: string; slug: string };
      instructor: { fullName: string };
    };
  }>;
  continueLearning: {
    lessonId: string;
    lessonTitle: string;
    lessonTitleMy: string | null;
    courseId: string;
    courseTitle: string;
    courseTitleMy: string | null;
    courseSlug: string;
  } | null;
  upcomingDeadlines: Array<{
    id: string;
    title: string;
    titleMy: string | null;
    dueDate: string;
    course: { id: string; title: string; titleMy: string | null; slug: string };
  }>;
  recentActivity: {
    lessons: Array<{
      id: string;
      isCompleted: boolean;
      updatedAt: string;
      lesson: {
        id: string;
        title: string;
        titleMy: string | null;
        section: {
          courseId: string;
          course: { title: string; titleMy: string | null; slug: string };
        };
      };
    }>;
  };
  bookmarkedLessons: Array<{
    id: string;
    lesson: {
      id: string;
      title: string;
      titleMy: string | null;
      section: {
        courseId: string;
        course: { title: string; titleMy: string | null };
      };
    };
  }>;
  certificates: Array<{
    id: string;
    verificationCode: string;
    issuedAt: string;
    course: { title: string; titleMy: string | null };
  }>;
}

export function StudentDashboardPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isMy = i18n.language === 'my';

  const { data, isLoading } = useQuery<StudentDashboardData>({
    queryKey: ['student', 'dashboard'],
    queryFn: () => apiRequest<StudentDashboardData>('/api/student/dashboard'),
  });

  if (!user) return null;

  const summary = data?.summary ?? {
    enrolledCount: 0,
    completedCoursesCount: 0,
    completedLessonsCount: 0,
    certificatesCount: 0,
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t('studentDashboard.welcomeHeading', { name: user.fullName })}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('studentDashboard.subtitle')}
            </p>
          </div>
          <Button asChild className="gap-2">
            <Link to="/courses">
              <Compass className="h-4 w-4" />
              <span>{t('studentDashboard.browseCatalog')}</span>
            </Link>
          </Button>
        </div>

        {/* Summary Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{t('studentDashboard.stats.enrolled')}</CardDescription>
              <CardTitle className="text-3xl">{summary.enrolledCount}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{t('studentDashboard.stats.completedCourses')}</CardDescription>
              <CardTitle className="text-3xl">{summary.completedCoursesCount}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{t('studentDashboard.stats.lessonsCompleted')}</CardDescription>
              <CardTitle className="text-3xl">{summary.completedLessonsCount}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{t('studentDashboard.stats.certificates')}</CardDescription>
              <CardTitle className="text-3xl text-accent">{summary.certificatesCount}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Continue Learning Banner */}
        {data?.continueLearning ? (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div className="space-y-1">
                <Badge variant="accent">{t('studentDashboard.continueLearning')}</Badge>
                <h2 className="text-lg font-semibold">
                  {isMy && data.continueLearning.courseTitleMy
                    ? data.continueLearning.courseTitleMy
                    : data.continueLearning.courseTitle}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {isMy && data.continueLearning.lessonTitleMy
                    ? data.continueLearning.lessonTitleMy
                    : data.continueLearning.lessonTitle}
                </p>
              </div>
              <Button asChild className="gap-2">
                <Link
                  to={`/student/classroom/${data.continueLearning.courseId}?lesson=${data.continueLearning.lessonId}`}
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>{t('studentDashboard.resumeLesson')}</span>
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {/* Enrolled Courses */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight">
            {t('studentDashboard.enrolledCourses')}
          </h2>

          {isLoading ? (
            <p className="text-sm text-muted-foreground">{t('common.loading')}</p>
          ) : !data?.enrollments.length ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                <BookOpen className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {t('studentDashboard.noEnrollments')}
                </p>
                <Button asChild size="sm">
                  <Link to="/courses">{t('studentDashboard.browseCatalog')}</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {data.enrollments.map((enrollment) => (
                <Card key={enrollment.id} className="flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="accent">
                        {isMy
                          ? enrollment.course.category.nameMy
                          : enrollment.course.category.name}
                      </Badge>
                      <span className="text-xs font-semibold text-primary">
                        {Math.round(enrollment.progressPercent)}%
                      </span>
                    </div>
                    <CardTitle className="pt-2 text-lg">
                      {isMy && enrollment.course.titleMy
                        ? enrollment.course.titleMy
                        : enrollment.course.title}
                    </CardTitle>
                    <CardDescription>{enrollment.course.instructor.fullName}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{t('studentDashboard.progressLabel')}</span>
                        <span>{Math.round(enrollment.progressPercent)}%</span>
                      </div>
                      <Progress value={enrollment.progressPercent} />
                    </div>

                    <Button asChild className="w-full">
                      <Link to={`/student/classroom/${enrollment.course.id}`}>
                        {t('catalog.openClassroom')}
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Deadlines, Activity, Bookmarks & Certificates */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-accent" />
                <CardTitle className="text-base">
                  {t('studentDashboard.upcomingDeadlines')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {!data?.upcomingDeadlines.length ? (
                <p className="text-sm text-muted-foreground">
                  {t('studentDashboard.noDeadlines')}
                </p>
              ) : (
                <div className="space-y-3">
                  {data.upcomingDeadlines.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-lg border border-border p-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">
                          {isMy && item.titleMy ? item.titleMy : item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {isMy && item.course.titleMy ? item.course.titleMy : item.course.title}
                        </p>
                      </div>
                      <Badge variant="outline">
                        {new Date(item.dueDate).toLocaleDateString()}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <CardTitle className="text-base">
                  {t('studentDashboard.recentActivity')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {!data?.recentActivity.lessons.length ? (
                <p className="text-sm text-muted-foreground">
                  {t('studentDashboard.noActivity')}
                </p>
              ) : (
                <div className="space-y-3">
                  {data.recentActivity.lessons.map((act) => (
                    <Link
                      key={act.id}
                      to={`/student/classroom/${act.lesson.section.courseId}?lesson=${act.lesson.id}`}
                      className="flex items-center justify-between rounded-lg border border-border p-3 text-sm transition-colors hover:bg-muted/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {isMy && act.lesson.titleMy ? act.lesson.titleMy : act.lesson.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {isMy && act.lesson.section.course.titleMy
                            ? act.lesson.section.course.titleMy
                            : act.lesson.section.course.title}
                        </p>
                      </div>
                      <Badge variant={act.isCompleted ? 'accent' : 'secondary'}>
                        {act.isCompleted ? t('classroom.completed') : t('studentDashboard.resumeLesson')}
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-accent" />
                <CardTitle className="text-base">{t('studentDashboard.bookmarks')}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {!data?.bookmarkedLessons.length ? (
                <p className="text-sm text-muted-foreground">
                  {t('studentDashboard.noBookmarks')}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {data.bookmarkedLessons.map((bm) => (
                    <Link
                      key={bm.id}
                      to={`/student/classroom/${bm.lesson.section.courseId}?lesson=${bm.lesson.id}`}
                      className="block rounded-lg border border-border p-3 text-sm hover:bg-muted/50"
                    >
                      <p className="font-medium">
                        {isMy && bm.lesson.titleMy ? bm.lesson.titleMy : bm.lesson.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {isMy && bm.lesson.section.course.titleMy
                          ? bm.lesson.section.course.titleMy
                          : bm.lesson.section.course.title}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-accent" />
                <CardTitle className="text-base">{t('studentDashboard.achievements')}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {!data?.certificates.length ? (
                <p className="text-sm text-muted-foreground">
                  {t('studentDashboard.noCertificates')}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {data.certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="flex items-center justify-between rounded-lg border border-border p-3 text-sm"
                    >
                      <span className="font-medium">
                        {isMy && cert.course.titleMy ? cert.course.titleMy : cert.course.title}
                      </span>
                      <Badge variant="outline" className="font-mono text-xs">
                        {cert.verificationCode}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
