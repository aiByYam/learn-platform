import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, BookOpenCheck, CheckCircle2, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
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
import { apiRequest } from '@/lib/api';

export function ForgotPasswordPage() {
  const { t, i18n } = useTranslation();
  const [submitted, setSubmitted] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        email: z.string().trim().email(t('auth.validation.emailInvalid')),
      }),
    [i18n.language, t],
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: { email: string }) => {
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ sent: boolean; devResetToken?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify(values),
        },
      );
      setSubmitted(true);
      setDevToken(res.devResetToken ?? null);
    } catch {
      setErrorMsg(t('auth.errors.GENERIC'));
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
            <CardTitle className="text-2xl font-bold">{t('auth.forgotTitle')}</CardTitle>
            <CardDescription>{t('auth.forgotSubtitle')}</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <CardContent className="space-y-4">
              {errorMsg ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errorMsg}</AlertDescription>
                </Alert>
              ) : null}

              {submitted ? (
                <Alert variant="accent">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription className="space-y-2">
                    <p>{t('auth.resetSentMessage')}</p>
                    {devToken ? (
                      <div className="rounded bg-muted p-2 font-mono text-xs break-all">
                        Dev Token: {devToken}
                      </div>
                    ) : null}
                    <Link
                      to={devToken ? `/reset-password?token=${devToken}` : '/reset-password'}
                      className="inline-block text-xs font-semibold text-primary hover:underline"
                    >
                      {t('auth.resetTitle')} →
                    </Link>
                  </AlertDescription>
                </Alert>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="email">{t('auth.emailLabel')}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t('auth.emailPlaceholder')}
                  {...register('email')}
                />
                {errors.email ? (
                  <p className="text-xs font-medium text-destructive">{errors.email.message}</p>
                ) : null}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>{t('auth.sendResetButton')}</span>
              </Button>
            </CardContent>
          </form>

          <CardFooter className="justify-center border-t border-border pt-5 text-sm text-muted-foreground">
            <Link to="/login" className="font-semibold text-primary hover:underline">
              {t('auth.goToLogin')}
            </Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
