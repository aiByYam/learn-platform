import { CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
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
import { useAuth } from '@/contexts/AuthContext';

export function DashboardHomePage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  if (!user) return null;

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
