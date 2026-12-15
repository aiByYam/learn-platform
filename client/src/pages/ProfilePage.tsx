import React, { useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  KeyRound,
  Loader2,
  MailCheck,
  ShieldAlert,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { AppShell } from '@/components/layout/AppShell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError, apiRequest } from '@/lib/api';
import type { AuthUser } from '@/types/auth';

export function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { user, setAuthUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [avatarLoading, setAvatarLoading] = useState(false);

  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [devVerifyToken, setDevVerifyToken] = useState<string | null>(null);

  const profileSchema = useMemo(
    () =>
      z.object({
        fullName: z.string().trim().min(2, t('auth.validation.fullNameMin')).max(80),
        bio: z.string().trim().max(500).optional(),
      }),
    [i18n.language, t],
  );

  const passwordSchema = useMemo(
    () =>
      z.object({
        currentPassword: z.string().min(1, t('auth.validation.passwordRequired')),
        newPassword: z.string().min(6, t('auth.validation.passwordMin')).max(100),
      }),
    [i18n.language, t],
  );

  const profileForm = useForm<{ fullName: string; bio?: string }>({
    resolver: zodResolver(profileSchema),
    values: {
      fullName: user?.fullName ?? '',
      bio: user?.bio ?? '',
    },
  });

  const passwordForm = useForm<{ currentPassword: string; newPassword: string }>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
    },
  });

  if (!user) return null;

  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const onSaveProfile = async (values: { fullName: string; bio?: string }) => {
    setProfileMessage(null);
    setProfileError(null);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(values),
      });
      setAuthUser(res.user);
      setProfileMessage(t('profile.profileUpdated'));
    } catch {
      setProfileError(t('auth.errors.GENERIC'));
    }
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarLoading(true);
    setProfileMessage(null);
    setProfileError(null);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/avatar', {
        method: 'POST',
        body: formData,
      });
      setAuthUser(res.user);
      setProfileMessage(t('profile.avatarUpdated'));
    } catch (error) {
      setProfileError(error instanceof ApiError ? error.message : t('auth.errors.GENERIC'));
    } finally {
      setAvatarLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const onChangePassword = async (values: { currentPassword: string; newPassword: string }) => {
    setPasswordMessage(null);
    setPasswordError(null);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/password', {
        method: 'PATCH',
        body: JSON.stringify(values),
      });
      setAuthUser(res.user);
      passwordForm.reset();
      setPasswordMessage(t('profile.passwordUpdated'));
    } catch (error) {
      if (error instanceof ApiError) {
        const key = `auth.errors.${error.code}`;
        const translated = t(key);
        setPasswordError(translated !== key ? translated : t('auth.errors.GENERIC'));
      } else {
        setPasswordError(t('auth.errors.GENERIC'));
      }
    }
  };

  const handleResendVerification = async () => {
    const res = await apiRequest<{ sent?: boolean; devVerificationToken?: string }>(
      '/api/auth/resend-verification',
      { method: 'POST' },
    );
    if (res.devVerificationToken) {
      setDevVerifyToken(res.devVerificationToken);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('profile.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('profile.subtitle')}</p>
        </div>

        {/* Profile Details + Avatar */}
        <Card>
          <CardHeader>
            <CardTitle>{t('profile.detailsTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {profileMessage ? (
              <Alert variant="accent">
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>{profileMessage}</AlertDescription>
              </Alert>
            ) : null}
            {profileError ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{profileError}</AlertDescription>
              </Alert>
            ) : null}

            {/* Avatar Upload Row */}
            <div className="flex flex-wrap items-center gap-5 rounded-lg border border-border bg-muted/40 p-4">
              <Avatar className="h-16 w-16">
                {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.fullName} /> : null}
                <AvatarFallback className="text-lg">{initials || 'LH'}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-semibold">{t('profile.avatarLabel')}</p>
                <p className="text-xs text-muted-foreground">{t('profile.avatarHint')}</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={avatarLoading}
                onClick={() => fileInputRef.current?.click()}
                className="gap-2"
              >
                {avatarLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
                <span>{t('profile.uploadAvatar')}</span>
              </Button>
            </div>

            {/* Email Verification Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                {user.isEmailVerified ? (
                  <MailCheck className="h-5 w-5 text-accent" />
                ) : (
                  <ShieldAlert className="h-5 w-5 text-amber-500" />
                )}
                <div>
                  <p className="text-sm font-medium">{user.email}</p>
                  <p className="text-xs text-muted-foreground">{t('profile.emailStatus')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={user.isEmailVerified ? 'accent' : 'secondary'}>
                  {user.isEmailVerified ? t('profile.verified') : t('profile.unverified')}
                </Badge>
                {!user.isEmailVerified ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleResendVerification()}
                    >
                      {t('profile.resendVerification')}
                    </Button>
                    <Button type="button" size="sm" asChild>
                      <Link
                        to={
                          devVerifyToken
                            ? `/verify-email?token=${devVerifyToken}`
                            : '/verify-email'
                        }
                      >
                        {t('profile.verifyNow')}
                      </Link>
                    </Button>
                  </>
                ) : null}
              </div>
              {devVerifyToken ? (
                <div className="w-full rounded bg-muted p-2 font-mono text-xs break-all">
                  Dev Verification Token: {devVerifyToken}
                </div>
              ) : null}
            </div>

            <form
              onSubmit={profileForm.handleSubmit(onSaveProfile)}
              className="space-y-4"
              noValidate
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fullName">{t('auth.fullNameLabel')}</Label>
                  <Input id="fullName" {...profileForm.register('fullName')} />
                  {profileForm.formState.errors.fullName ? (
                    <p className="text-xs font-medium text-destructive">
                      {profileForm.formState.errors.fullName.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label>{t('auth.usernameLabel')}</Label>
                  <Input value={`@${user.username}`} disabled />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">{t('profile.bioLabel')}</Label>
                <Textarea
                  id="bio"
                  placeholder={t('profile.bioPlaceholder')}
                  {...profileForm.register('bio')}
                />
              </div>

              <Button type="submit" disabled={profileForm.formState.isSubmitting}>
                {profileForm.formState.isSubmitting
                  ? t('common.saving')
                  : t('common.saveChanges')}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Change Password */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-primary" />
              <CardTitle>{t('profile.passwordSectionTitle')}</CardTitle>
            </div>
            <CardDescription>{t('auth.loginSubtitle')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={passwordForm.handleSubmit(onChangePassword)}
              className="space-y-4"
              noValidate
            >
              {passwordMessage ? (
                <Alert variant="accent">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>{passwordMessage}</AlertDescription>
                </Alert>
              ) : null}
              {passwordError ? (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{passwordError}</AlertDescription>
                </Alert>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">{t('profile.currentPasswordLabel')}</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    {...passwordForm.register('currentPassword')}
                  />
                  {passwordForm.formState.errors.currentPassword ? (
                    <p className="text-xs font-medium text-destructive">
                      {passwordForm.formState.errors.currentPassword.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">{t('profile.newPasswordLabel')}</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    {...passwordForm.register('newPassword')}
                  />
                  {passwordForm.formState.errors.newPassword ? (
                    <p className="text-xs font-medium text-destructive">
                      {passwordForm.formState.errors.newPassword.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <Button type="submit" variant="outline" disabled={passwordForm.formState.isSubmitting}>
                {t('profile.changePasswordButton')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
