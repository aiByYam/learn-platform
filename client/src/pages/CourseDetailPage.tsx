import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  PlayCircle,
  Star,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError, apiRequest } from '@/lib/api';

interface CourseDetailResponse {
  course: {
    id: string;
    title: string;
    titleMy: string | null;
    slug: string;
    subtitle: string | null;
    subtitleMy: string | null;
    description: string;
    descriptionMy: string | null;
    level: string;
    language: string;
    durationMinutes: number;
    isFree: boolean;
    price: number;
    avgRating: number | null;
    reviewCount: number;
    isEnrolled: boolean;
    category: { id: string; name: string; nameMy: string; slug: string };
    instructor: { id: string; fullName: string; avatarUrl: string | null; bio: string | null };
    sections: Array<{
      id: string;
      title: string;
      titleMy: string | null;
      orderIndex: number;
      lessons: Array<{
        id: string;
        title: string;
        titleMy: string | null;
        durationSeconds: number;
        isFreePreview: boolean;
      }>;
    }>;
    reviews: Array<{
      id: string;
      rating: number;
      comment: string | null;
      createdAt: string;
      user: { id: string; fullName: string; avatarUrl: string | null };
    }>;
    _count: { enrollments: number; quizzes: number; assignments: number };
  };
}

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, i18n } = useTranslation();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isMy = i18n.language === 'my';

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery<CourseDetailResponse>({
    queryKey: ['courses', 'detail', slug],
    queryFn: () => apiRequest<CourseDetailResponse>(`/api/courses/${slug}`),
    enabled: Boolean(slug),
  });

  const enrollMutation = useMutation({
    mutationFn: (courseId: string) =>
      apiRequest(`/api/courses/${courseId}/enroll`, { method: 'POST' }),
    onSuccess: (_res, courseId) => {
      void queryClient.invalidateQueries({ queryKey: ['courses', 'detail', slug] });
      void queryClient.invalidateQueries({ queryKey: ['student', 'dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      navigate(`/student/classroom/${courseId}`);
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : t('auth.errors.GENERIC'));
    },
  });

  const reviewMutation = useMutation({
    mutationFn: (courseId: string) =>
      apiRequest(`/api/courses/${courseId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating, comment }),
      }),
    onSuccess: () => {
      setComment('');
      void queryClient.invalidateQueries({ queryKey: ['courses', 'detail', slug] });
    },
  });

  const course = data?.course;

  const handleEnrollClick = () => {
    if (!course) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (course.isEnrolled) {
      navigate(`/student/classroom/${course.id}`);
      return;
    }
    setActionError(null);
    enrollMutation.mutate(course.id);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!course) return;
    reviewMutation.mutate(course.id);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {isLoading ? (
        <div className="py-20 text-center text-sm text-muted-foreground">
          {t('common.loading')}
        </div>
      ) : error || !course ? (
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">{t('errors.notFoundTitle')}</h1>
          <Button asChild className="mt-6">
            <Link to="/courses">{t('nav.catalog')}</Link>
          </Button>
        </div>
      ) : (
        <>
          {/* Course Header */}
          <section className="border-b border-border bg-card py-12">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
              <div className="space-y-4 lg:col-span-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">
                    {isMy ? course.category.nameMy : course.category.name}
                  </Badge>
                  <Badge variant="outline">{t(`catalog.levels.${course.level}`)}</Badge>
                  {course.isEnrolled ? (
                    <Badge variant="default" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      {t('catalog.enrolledBadge')}
                    </Badge>
                  ) : null}
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {isMy && course.titleMy ? course.titleMy : course.title}
                </h1>

                {course.subtitle ? (
                  <p className="text-lg text-muted-foreground">
                    {isMy && course.subtitleMy ? course.subtitleMy : course.subtitle}
                  </p>
                ) : null}

                <p className="leading-relaxed text-muted-foreground">
                  {isMy && course.descriptionMy ? course.descriptionMy : course.description}
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    {course.instructor.fullName}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="h-4 w-4" />
                    {course._count.enrollments} {t('common.students')}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {course.durationMinutes} {t('common.minutes')}
                  </span>
                  {course.avgRating !== null ? (
                    <span className="flex items-center gap-1 font-medium text-accent">
                      <Star className="h-4 w-4 fill-current" />
                      {course.avgRating} ({course.reviewCount})
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="lg:col-span-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-2xl">
                      {course.isFree ? t('common.free') : `$${course.price}`}
                    </CardTitle>
                    <CardDescription>
                      {t('catalog.sectionsCount', { count: course.sections.length })}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {actionError ? (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{actionError}</AlertDescription>
                      </Alert>
                    ) : null}

                    <Button
                      size="lg"
                      className="w-full"
                      disabled={enrollMutation.isPending}
                      onClick={handleEnrollClick}
                    >
                      {course.isEnrolled
                        ? t('catalog.openClassroom')
                        : enrollMutation.isPending
                          ? t('catalog.enrolling')
                          : t('catalog.enrollButton')}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          {/* Curriculum + Instructor + Reviews */}
          <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-8 lg:col-span-8">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  {t('catalog.curriculumTitle')}
                </h2>
                <div className="mt-4 space-y-4">
                  {course.sections.map((section) => (
                    <Card key={section.id}>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">
                          {isMy && section.titleMy ? section.titleMy : section.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {section.lessons.map((lesson) => (
                          <div
                            key={lesson.id}
                            className="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5 text-sm"
                          >
                            <div className="flex items-center gap-2.5">
                              <PlayCircle className="h-4 w-4 text-primary" />
                              <span>
                                {isMy && lesson.titleMy ? lesson.titleMy : lesson.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {lesson.isFreePreview ? (
                                <Badge variant="accent" className="text-[10px]">
                                  {t('catalog.previewBadge')}
                                </Badge>
                              ) : null}
                              <span className="text-xs text-muted-foreground">
                                {Math.max(1, Math.round(lesson.durationSeconds / 60))}{' '}
                                {t('common.minutes')}
                              </span>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Reviews */}
              <div className="space-y-4">
                <h2 className="text-2xl font-bold tracking-tight">
                  {t('catalog.reviewsTitle')}
                </h2>

                {course.isEnrolled ? (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">{t('catalog.writeReviewTitle')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleReviewSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                          <Label>{t('catalog.ratingLabel')}</Label>
                          <div className="flex items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((num) => (
                              <button
                                key={num}
                                type="button"
                                onClick={() => setRating(num)}
                                className="rounded p-1 hover:bg-muted"
                              >
                                <Star
                                  className={`h-5 w-5 ${
                                    num <= rating
                                      ? 'fill-accent text-accent'
                                      : 'text-muted-foreground'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="review-comment">{t('catalog.commentLabel')}</Label>
                          <Textarea
                            id="review-comment"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder={t('catalog.commentPlaceholder')}
                          />
                        </div>
                        <Button type="submit" disabled={reviewMutation.isPending}>
                          {t('catalog.submitReview')}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                ) : null}

                {course.reviews.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('catalog.noReviews')}</p>
                ) : (
                  <div className="space-y-3">
                    {course.reviews.map((rev) => (
                      <Card key={rev.id}>
                        <CardContent className="space-y-2 pt-5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold">{rev.user.fullName}</span>
                            <span className="flex items-center gap-1 text-xs font-semibold text-accent">
                              <Star className="h-3.5 w-3.5 fill-current" />
                              {rev.rating}/5
                            </span>
                          </div>
                          {rev.comment ? (
                            <p className="text-sm text-muted-foreground">{rev.comment}</p>
                          ) : null}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t('catalog.instructorTitle')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold">{course.instructor.fullName}</p>
                    </div>
                  </div>
                  {course.instructor.bio ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {course.instructor.bio}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
