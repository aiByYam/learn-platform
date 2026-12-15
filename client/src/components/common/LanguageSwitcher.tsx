import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { changeAppLanguage, type SupportedLanguage } from '@/i18n';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const { isAuthenticated, updatePreferences } = useAuth();
  const currentLang = (i18n.language === 'my' ? 'my' : 'en') as SupportedLanguage;

  const handleSelect = (lang: SupportedLanguage) => {
    changeAppLanguage(lang);
    if (isAuthenticated) {
      void updatePreferences({ languagePreference: lang }).catch(() => undefined);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 font-medium"
          aria-label={t('language.label')}
        >
          <Languages className="h-4 w-4 text-accent" />
          <span>{currentLang === 'my' ? 'မြန်မာ' : 'EN'}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => handleSelect('en')}
          className={currentLang === 'en' ? 'bg-muted font-semibold' : ''}
        >
          <span>English (EN)</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleSelect('my')}
          className={currentLang === 'my' ? 'bg-muted font-semibold' : ''}
        >
          <span>မြန်မာ (MY)</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
