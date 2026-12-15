import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Clock, Search, Star, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { apiRequest } from '@/lib/api';
import type { LandingCategory, LandingCourse } from '@/types/auth';

interface CatalogCourseItem extends LandingCourse {
  avgRating: number | null;
  reviewCount: number;
}

interface CatalogResponse {
  items: CatalogCourseItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function CatalogPage() {
  const { t, i18n } = useTranslation();
  const isMy = i18n.language === 'my';

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [page, setPage] = useState(1);

  const { data: categoriesData } = useQuery<{ categories: LandingCategory[] }>({
    queryKey: ['courses', 'categories'],
    queryFn: () => apiRequest<{ categories: LandingCategory[] }>('/api/courses/categories'),
  });

  const queryParams = new URLSearchParams();
  if (search.trim()) queryParams.set('search', search.trim());
  if (selectedCategory) queryParams.set('category', selectedCategory);
  if (selectedLevel) queryParams.set('level', selectedLevel);
  if (selectedLanguage) queryParams.set('language', selectedLanguage);
  queryParams.set('page', String(page));

  const { data: catalogData, isLoading } = useQuery<CatalogResponse>({
    queryKey: ['courses', 'list', search, selectedCategory, selectedLevel, selectedLanguage, page],
    queryFn: () => apiRequest<CatalogResponse>(`/api/courses?${queryParams.toString()}`),
  });

  const categories = categoriesData?.categories ?? [];
  const courses = catalogData?.items ?? [];
  const pagination = catalogData?.pagination;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{t('catalog.title')}</h1>
          <p className="text-muted-foreground">{t('catalog.subtitle')}</p>
        </div>

        {/* Filters Bar */}
        <div className="mt-8 grid gap-3 rounded-xl border border-border bg-card p-4 shadow-editorial sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t('catalog.searchPlaceholder')}
              className="pl-9"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            aria-label={t('catalog.categoryFilter')}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">
              {t('catalog.categoryFilter')}: {t('common.all')}
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {isMy ? cat.nameMy : cat.name}
              </option>
            ))}
          </select>

          <select
            value={selectedLevel}
            onChange={(e) => {
              setSelectedLevel(e.target.value);
              setPage(1);
            }}
            aria-label={t('catalog.levelFilter')}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">
              {t('catalog.levelFilter')}: {t('common.all')}
            </option>
            <option value="BEGINNER">{t('catalog.levels.BEGINNER')}</option>
            <option value="INTERMEDIATE">{t('catalog.levels.INTERMEDIATE')}</option>
            <option value="ADVANCED">{t('catalog.levels.ADVANCED')}</option>
          </select>

          <select
            value={selectedLanguage}
            onChange={(e) => {
              setSelectedLanguage(e.target.value);
              setPage(1);
            }}
            aria-label={t('catalog.languageFilter')}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">
              {t('catalog.languageFilter')}: {t('common.all')}
            </option>
            <option value="en">{t('language.en')}</option>
            <option value="my">{t('language.my')}</option>
          </select>
        </div>

        {/* Courses Grid */}
        {isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            {t('common.loading')}
          </div>
        ) : courses.length === 0 ? (
          <Card className="mt-8 py-12 text-center">
            <CardContent className="space-y-2 pt-6">
              <BookOpen className="mx-auto h-8 w-8 text-muted-foreground" />
              <h2 className="text-lg font-semibold">{t('catalog.emptyTitle')}</h2>
              <p className="text-sm text-muted-foreground">{t('catalog.emptyDesc')}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.id} className="flex flex-col justify-between transition-colors hover:border-primary/40">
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
                    <Link to={`/courses/${course.slug}`} className="hover:text-primary hover:underline">
                      {isMy && course.titleMy ? course.titleMy : course.title}
                    </Link>
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {isMy && course.subtitleMy ? course.subtitleMy : course.subtitle}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {course.instructor.fullName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {course.durationMinutes} {t('common.minutes')}
                    </span>
                    {course.avgRating !== null ? (
                      <span className="flex items-center gap-1 font-medium text-accent">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {course.avgRating} ({course.reviewCount})
                      </span>
                    ) : null}
                  </div>
                </CardContent>

                <CardFooter className="border-t border-border pt-4">
                  <Button asChild variant="outline" className="w-full">
                    <Link to={`/courses/${course.slug}`}>{t('common.viewDetails')}</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 1 ? (
          <div className="mt-10 flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              {t('classroom.previousLesson')}
            </Button>
            <span className="px-3 text-sm text-muted-foreground">
              {pagination.page} / {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              {t('classroom.nextLesson')}
            </Button>
          </div>
        ) : null}
      </main>
    </div>
  );
}
