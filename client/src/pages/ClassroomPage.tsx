import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  FileText,
  MessageSquare,
  PlayCircle,
  StickyNote,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { apiRequest } from '@/lib/api';
import { cn } from '@/lib/utils';

interface ClassroomLesson {
  id: string;
  title: string;
  titleMy: string | null;
  content: string | null;
  contentMy: string | null;
  videoUrl: string | null;
  durationSeconds: number;
  resourceUrl: string | null;
  resourceName: string | null;
  orderIndex: number;
  progress: {
    isCompleted: boolean;
    watchedSeconds: number;
    notes: string;
    isBookmarked: boolean;
  };
}

interface ClassroomData {
  course: {
    id: string;
    title: string;
    titleMy: string | null;
    slug: string;
    instructor: { id: string; fullName: string };
  };
  progressPercent: number;
  sections: Array<{
    id: string;
    title: string;
    titleMy: string | null;
    lessons: ClassroomLesson[];
  }>;
}

interface LessonCommentItem {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; fullName: string; role: { name: string } };
  replies: Array<{
    id: string;
    content: string;
    createdAt: string;
    user: { id: string; fullName: string; role: { name: string } };
  }>;
}

export function ClassroomPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const isMy = i18n.language === 'my';

  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'discussion'>('overview');
  const [notesDraft, setNotesDraft] = useState('');
  const [notesSavedNotice, setNotesSavedNotice] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const { data: classroom, isLoading } = useQuery<ClassroomData>({
    queryKey: ['classroom', courseId],
    queryFn: () => apiRequest<ClassroomData>(`/api/classroom/courses/${courseId}`),
    enabled: Boolean(courseId),
  });

  const flatLessons = useMemo(
    () => classroom?.sections.flatMap((section) => section.lessons) ?? [],
    [classroom],
  );

  const requestedLessonId = searchParams.get('lesson');
  const currentLessonIndex = Math.max(
    0,
    flatLessons.findIndex((l) => l.id === requestedLessonId),
  );
  const activeLesson = flatLessons[currentLessonIndex] ?? flatLessons[0] ?? null;
  const prevLesson = currentLessonIndex > 0 ? flatLessons[currentLessonIndex - 1] : null;
  const nextLesson =
    currentLessonIndex < flatLessons.length - 1
      ? flatLessons[currentLessonIndex + 1]
      : null;

  useEffect(() => {
    if (activeLesson) {
      setNotesDraft(activeLesson.progress.notes ?? '');
      setNotesSavedNotice(false);
    }
  }, [activeLesson?.id]);

  const { data: commentsData } = useQuery<{ comments: LessonCommentItem[] }>({
    queryKey: ['classroom', 'comments', activeLesson?.id],
    queryFn: () =>
      apiRequest<{ comments: LessonCommentItem[] }>(
        `/api/classroom/lessons/${activeLesson!.id}/comments`,
      ),
    enabled: Boolean(activeLesson?.id) && activeTab === 'discussion',
  });

  const progressMutation = useMutation({
    mutationFn: (payload: {
      lessonId: string;
      isCompleted?: boolean;
      isBookmarked?: boolean;
      notes?: string;
    }) =>
      apiRequest(`/api/classroom/lessons/${payload.lessonId}/progress`, {
        method: 'PATCH',
        body: JSON.stringify({
          isCompleted: payload.isCompleted,
          isBookmarked: payload.isBookmarked,
          notes: payload.notes,
        }),
      }),
    onSuccess: (_res, vars) => {
      void queryClient.invalidateQueries({ queryKey: ['classroom', courseId] });
      void queryClient.invalidateQueries({ queryKey: ['student', 'dashboard'] });
      if (vars.notes !== undefined) {
        setNotesSavedNotice(true);
      }
    },
  });

  const commentMutation = useMutation({
    mutationFn: (payload: { lessonId: string; content: string; parentId?: string }) =>
      apiRequest(`/api/classroom/lessons/${payload.lessonId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: payload.content, parentId: payload.parentId }),
      }),
    onSuccess: () => {
      setCommentText('');
      setReplyText('');
      setReplyToId(null);
      void queryClient.invalidateQueries({
        queryKey: ['classroom', 'comments', activeLesson?.id],
      });
    },
  });

  const selectLesson = (lessonId: string) => {
    setSearchParams({ lesson: lessonId });
  };

  if (isLoading || !classroom) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        {t('common.loading')}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Top Classroom Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="ghost" size="sm" asChild className="gap-1.5">
            <Link to="/student">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{t('classroom.backToDashboard')}</span>
            </Link>
          </Button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {isMy && classroom.course.titleMy
                ? classroom.course.titleMy
                : classroom.course.title}
            </p>
            <div className="flex items-center gap-2">
              <Progress value={classroom.progressPercent} className="h-1.5 w-28" />
              <span className="text-xs font-medium text-muted-foreground">
                {Math.round(classroom.progressPercent)}%
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 p-4 sm:p-6 lg:grid-cols-12">
        {/* Main Player + Lesson Workspace */}
        <div className="space-y-6 lg:col-span-8">
          {activeLesson ? (
            <>
              {/* Video Player Area */}
              <div className="overflow-hidden rounded-xl border border-border bg-slate-950 shadow-editorial">
                {activeLesson.videoUrl ? (
                  <video
                    key={activeLesson.videoUrl}
                    controls
                    className="aspect-video w-full bg-black"
                    src={activeLesson.videoUrl}
                  />
                ) : (
                  <div className="flex aspect-video flex-col items-center justify-center gap-3 p-8 text-center text-slate-300">
                    <PlayCircle className="h-12 w-12 text-accent" />
                    <p className="max-w-md text-sm">{t('classroom.noVideoHint')}</p>
                  </div>
                )}
              </div>

              {/* Lesson Title & Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
                <div>
                  <h1 className="text-xl font-bold">
                    {isMy && activeLesson.titleMy ? activeLesson.titleMy : activeLesson.title}
                  </h1>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant={activeLesson.progress.isBookmarked ? 'accent' : 'outline'}
                    size="sm"
                    className="gap-1.5"
                    onClick={() =>
                      progressMutation.mutate({
                        lessonId: activeLesson.id,
                        isBookmarked: !activeLesson.progress.isBookmarked,
                      })
                    }
                  >
                    <Bookmark className="h-4 w-4" />
                    <span>
                      {activeLesson.progress.isBookmarked
                        ? t('classroom.bookmarked')
                        : t('classroom.bookmark')}
                    </span>
                  </Button>

                  <Button
                    variant={activeLesson.progress.isCompleted ? 'secondary' : 'default'}
                    size="sm"
                    className="gap-1.5"
                    onClick={() =>
                      progressMutation.mutate({
                        lessonId: activeLesson.id,
                        isCompleted: !activeLesson.progress.isCompleted,
                      })
                    }
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {activeLesson.progress.isCompleted
                        ? t('classroom.completed')
                        : t('classroom.markComplete')}
                    </span>
                  </Button>
                </div>
              </div>

              {/* Prev / Next Navigation */}
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && selectLesson(prevLesson.id)}
                  className="gap-1.5"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>{t('classroom.previousLesson')}</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={!nextLesson}
                  onClick={() => nextLesson && selectLesson(nextLesson.id)}
                  className="gap-1.5"
                >
                  <span>{t('classroom.nextLesson')}</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {/* Tabs: Overview & Resources / Notes / Discussion */}
              <Card>
                <div className="flex border-b border-border px-4">
                  {(
                    [
                      { key: 'overview', icon: FileText, label: t('classroom.tabs.overview') },
                      { key: 'notes', icon: StickyNote, label: t('classroom.tabs.notes') },
                      {
                        key: 'discussion',
                        icon: MessageSquare,
                        label: t('classroom.tabs.discussion'),
                      },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveTab(tab.key)}
                        className={cn(
                          'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
                          activeTab === tab.key
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground',
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <CardContent className="pt-6">
                  {activeTab === 'overview' ? (
                    <div className="space-y-6">
                      <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                        {isMy && activeLesson.contentMy
                          ? activeLesson.contentMy
                          : activeLesson.content}
                      </p>

                      <div className="border-t border-border pt-4">
                        <h3 className="text-sm font-semibold">{t('classroom.resourcesTitle')}</h3>
                        {activeLesson.resourceUrl ? (
                          <a
                            href={activeLesson.resourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            download
                            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border px-3.5 py-2 text-sm font-medium text-primary hover:bg-muted"
                          >
                            <Download className="h-4 w-4" />
                            <span>
                              {activeLesson.resourceName || t('classroom.downloadResource')}
                            </span>
                          </a>
                        ) : (
                          <p className="mt-2 text-xs text-muted-foreground">
                            {t('classroom.noResources')}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : null}

                  {activeTab === 'notes' ? (
                    <div className="space-y-3">
                      <Textarea
                        value={notesDraft}
                        onChange={(e) => {
                          setNotesDraft(e.target.value);
                          setNotesSavedNotice(false);
                        }}
                        rows={6}
                        placeholder={t('classroom.notesPlaceholder')}
                      />
                      <div className="flex items-center justify-between">
                        {notesSavedNotice ? (
                          <span className="text-xs font-medium text-accent">
                            {t('classroom.notesSaved')}
                          </span>
                        ) : (
                          <span />
                        )}
                        <Button
                          size="sm"
                          disabled={progressMutation.isPending}
                          onClick={() =>
                            progressMutation.mutate({
                              lessonId: activeLesson.id,
                              notes: notesDraft,
                            })
                          }
                        >
                          {t('classroom.saveNotes')}
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {activeTab === 'discussion' ? (
                    <div className="space-y-5">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!commentText.trim()) return;
                          commentMutation.mutate({
                            lessonId: activeLesson.id,
                            content: commentText.trim(),
                          });
                        }}
                        className="space-y-2.5"
                      >
                        <Textarea
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder={t('classroom.discussionPlaceholder')}
                          rows={3}
                        />
                        <Button
                          type="submit"
                          size="sm"
                          disabled={commentMutation.isPending || !commentText.trim()}
                        >
                          {t('classroom.postComment')}
                        </Button>
                      </form>

                      {!commentsData?.comments.length ? (
                        <p className="text-sm text-muted-foreground">
                          {t('classroom.noComments')}
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {commentsData.comments.map((comment) => (
                            <div
                              key={comment.id}
                              className="space-y-2.5 rounded-lg border border-border p-4"
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-foreground">
                                  {comment.user.fullName}
                                </span>
                                <span className="text-muted-foreground">
                                  {new Date(comment.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-sm">{comment.content}</p>
                              <button
                                type="button"
                                onClick={() =>
                                  setReplyToId((prev) =>
                                    prev === comment.id ? null : comment.id,
                                  )
                                }
                                className="text-xs font-medium text-primary hover:underline"
                              >
                                {t('classroom.reply')}
                              </button>

                              {replyToId === comment.id ? (
                                <div className="mt-2 flex gap-2">
                                  <input
                                    type="text"
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder={t('classroom.replyPlaceholder')}
                                    className="h-9 flex-1 rounded-md border border-input bg-card px-3 text-sm"
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      if (!replyText.trim()) return;
                                      commentMutation.mutate({
                                        lessonId: activeLesson.id,
                                        content: replyText.trim(),
                                        parentId: comment.id,
                                      });
                                    }}
                                  >
                                    {t('common.submit')}
                                  </Button>
                                </div>
                              ) : null}

                              {comment.replies.length > 0 ? (
                                <div className="mt-2 space-y-2 border-l-2 border-border pl-4">
                                  {comment.replies.map((reply) => (
                                    <div key={reply.id} className="text-sm">
                                      <span className="font-semibold">
                                        {reply.user.fullName}:{' '}
                                      </span>
                                      <span className="text-muted-foreground">
                                        {reply.content}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </>
          ) : null}
        </div>

        {/* Lesson Sidebar */}
        <aside className="lg:col-span-4">
          <Card className="sticky top-20">
            <CardHeader className="border-b border-border pb-3">
              <CardTitle className="text-base">{t('classroom.curriculum')}</CardTitle>
            </CardHeader>
            <CardContent className="max-h-[75vh] space-y-4 overflow-y-auto pt-4">
              {classroom.sections.map((section) => (
                <div key={section.id} className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {isMy && section.titleMy ? section.titleMy : section.title}
                  </p>
                  <div className="space-y-1">
                    {section.lessons.map((lesson) => {
                      const isActive = lesson.id === activeLesson?.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => selectLesson(lesson.id)}
                          className={cn(
                            'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                            isActive
                              ? 'bg-primary text-primary-foreground'
                              : 'hover:bg-muted text-foreground',
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            {lesson.progress.isCompleted ? (
                              <CheckCircle2
                                className={cn(
                                  'h-4 w-4 shrink-0',
                                  isActive ? 'text-primary-foreground' : 'text-accent',
                                )}
                              />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 opacity-60" />
                            )}
                            <span className="truncate">
                              {isMy && lesson.titleMy ? lesson.titleMy : lesson.title}
                            </span>
                          </div>
                          {lesson.progress.isBookmarked ? (
                            <Bookmark className="h-3.5 w-3.5 shrink-0 fill-current" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
