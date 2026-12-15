import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, BookOpenCheck, CheckCircle2, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError, apiRequest } from '@/lib/api';
import type { AuthUser } from '@/types/auth';

export function VerifyEmailPage() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const { setAuthUser } = useAuth();
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        token: z.string().trim().min(16, t('auth.validation.tokenRequired')),
      }),
    [i18n.language, t],
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ token: string }>({
    resolver: zodResolver(schema),
    defaultValues: {
      token: searchParams.get('token') ?? '',
    },
  });

  const onSubmit = async (values: { token: string }) => {
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setAuthUser(res.user);
      setSuccess(true);
    } catch (error) {
      if (error instanceof ApiError) {
        const key = `auth.errors.${error.code}`;
        const translated = t(key);
        setErrorMsg(translated !== key ? translated : t('auth.errors.GENERIC'));
      } else {
        setErrorMsg(t('auth.errors.GENERIC'));
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BookOpenCheck className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight">{t('brand.name')}</span>
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">{t('auth.verifyEmailTitle')}</CardTitle>
            <CardDescription>{t('auth.verifyEmailSubtitle')}</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <CardContent className="space-y-4">
              {errorMsg ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errorMsg}</AlertDescription>
                </Alert>
              ) : null}

              {success ? (
                <Alert variant="accent">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>{t('auth.verifySuccess')}</AlertDescription>
                </Alert>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="token">{t('auth.tokenLabel')}</Label>
                <Input
                  id="token"
                  type="text"
                  placeholder={t('auth.tokenPlaceholder')}
                  {...register('token')}
                />
                {errors.token ? (
                  <p className="text-xs font-medium text-destructive">{errors.token.message}</p>
                ) : null}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>{t('auth.verifyButton')}</span>
              </Button>
            </CardContent>
          </form>

          <CardFooter className="justify-center border-t border-border pt-5 text-sm text-muted-foreground">
            <Link to="/profile" className="font-semibold text-primary hover:underline">
              {t('nav.profile')}
            </Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
