import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  BookOpenCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Info,
  Loader2,
  UserCheck,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useNavigate } from 'react-router-dom';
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
import { getDashboardPathForRole, useAuth } from '@/contexts/AuthContext';
import type { SupportedLanguage } from '@/i18n';
import { ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

type RegisterFormValues = {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'STUDENT' | 'INSTRUCTOR';
};

export function RegisterPage() {
  const { t, i18n } = useTranslation();
  const { register: registerAccount, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const registerSchema = useMemo(
    () =>
      z
        .object({
          fullName: z.string().trim().min(2, t('auth.validation.fullNameMin')).max(80),
          username: z
            .string()
            .trim()
            .min(3, t('auth.validation.usernameMin'))
            .max(32)
            .regex(/^[a-zA-Z0-9_.-]+$/, t('auth.validation.usernameFormat')),
          email: z.string().trim().email(t('auth.validation.emailInvalid')),
          password: z.string().min(6, t('auth.validation.passwordMin')).max(100),
          confirmPassword: z.string().min(1, t('auth.validation.passwordRequired')),
          role: z.enum(['STUDENT', 'INSTRUCTOR']),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: t('auth.validation.passwordsMismatch'),
          path: ['confirmPassword'],
        }),
    [i18n.language, t],
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'STUDENT',
    },
  });

  const selectedRole = watch('role');

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const lang = (i18n.language === 'my' ? 'my' : 'en') as SupportedLanguage;
      const createdUser = await registerAccount({
        fullName: values.fullName,
        username: values.username,
        email: values.email,
        password: values.password,
        role: values.role,
        languagePreference: lang,
      });
      navigate(getDashboardPathForRole(createdUser.role), { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        const key = `auth.errors.${error.code}`;
        const translated = t(key);
        setServerError(translated !== key ? translated : t('auth.errors.GENERIC'));
      } else {
        setServerError(t('auth.errors.GENERIC'));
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

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <Card className="w-full max-w-lg">
          <CardHeader className="space-y-1.5">
            <CardTitle className="text-2xl font-bold">{t('auth.registerTitle')}</CardTitle>
            <CardDescription>{t('auth.registerSubtitle')}</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <CardContent className="space-y-4">
              {serverError ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              ) : null}

              {/* Role Selection */}
              <div className="space-y-2">
                <Label>{t('auth.roleLabel')}</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setValue('role', 'STUDENT')}
                    className={cn(
                      'flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors',
                      selectedRole === 'STUDENT'
                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                        : 'border-border bg-card hover:bg-muted/60',
                    )}
                  >
                    <GraduationCap className="mb-1.5 h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold">{t('auth.roleStudent')}</span>
                    <span className="mt-0.5 text-xs text-muted-foreground">
                      {t('auth.roleStudentDesc')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setValue('role', 'INSTRUCTOR')}
                    className={cn(
                      'flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors',
                      selectedRole === 'INSTRUCTOR'
                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                        : 'border-border bg-card hover:bg-muted/60',
                    )}
                  >
                    <UserCheck className="mb-1.5 h-4 w-4 text-accent" />
                    <span className="text-sm font-semibold">{t('auth.roleInstructor')}</span>
                    <span className="mt-0.5 text-xs text-muted-foreground">
                      {t('auth.roleInstructorDesc')}
                    </span>
                  </button>
                </div>
              </div>

              {selectedRole === 'INSTRUCTOR' ? (
                <Alert variant="accent">
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    {t('auth.instructorApprovalNote')}
                  </AlertDescription>
                </Alert>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fullName">{t('auth.fullNameLabel')}</Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder={t('auth.fullNamePlaceholder')}
                    {...register('fullName')}
                  />
                  {errors.fullName ? (
                    <p className="text-xs font-medium text-destructive">
                      {errors.fullName.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">{t('auth.usernameLabel')}</Label>
                  <Input
                    id="username"
                    type="text"
                    autoComplete="username"
                    placeholder={t('auth.usernamePlaceholder')}
                    {...register('username')}
                  />
                  {errors.username ? (
                    <p className="text-xs font-medium text-destructive">
                      {errors.username.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{t('auth.emailLabel')}</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder={t('auth.emailPlaceholder')}
                  {...register('email')}
                />
                {errors.email ? (
                  <p className="text-xs font-medium text-destructive">{errors.email.message}</p>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="password">{t('auth.passwordLabel')}</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder={t('auth.passwordPlaceholder')}
                      className="pr-10"
                      {...register('password')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password ? (
                    <p className="text-xs font-medium text-destructive">
                      {errors.password.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">{t('auth.confirmPasswordLabel')}</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={t('auth.confirmPasswordPlaceholder')}
                    {...register('confirmPassword')}
                  />
                  {errors.confirmPassword ? (
                    <p className="text-xs font-medium text-destructive">
                      {errors.confirmPassword.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t('auth.registering')}</span>
                  </>
                ) : (
                  <span>{t('auth.registerButton')}</span>
                )}
              </Button>
            </CardContent>
          </form>

          <CardFooter className="justify-center border-t border-border pt-5 text-sm text-muted-foreground">
            <span>
              {t('auth.haveAccount')}{' '}
              <Link to="/login" className="font-semibold text-primary hover:underline">
                {t('auth.goToLogin')}
              </Link>
            </span>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
