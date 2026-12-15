import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{t('errors.notFoundTitle')}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{t('errors.notFoundDesc')}</p>
        <Button asChild className="mt-6">
          <Link to="/">{t('common.backHome')}</Link>
        </Button>
      </main>
    </div>
  );
}
