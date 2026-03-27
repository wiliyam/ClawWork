import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Moon, Sun, Globe, LogOut } from 'lucide-react';
import { useUiStore } from '../stores/hooks';
import { SUPPORTED_LANGUAGE_CODES } from '@clawwork/shared';
import { BottomSheet } from './BottomSheet';

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  zh: '简体中文',
  'zh-TW': '繁體中文',
  ja: '日本語',
  ko: '한국어',
  pt: 'Português',
  de: 'Deutsch',
  es: 'Español',
};

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
  onSignOut: () => void;
}

export function SettingsSheet({ open, onClose, onSignOut }: SettingsSheetProps) {
  const { t, i18n } = useTranslation();
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);

  const isDark = theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const toggleTheme = useCallback(() => {
    setTheme(isDark ? 'light' : 'dark');
  }, [isDark, setTheme]);

  const changeLanguage = useCallback(
    (lang: string) => {
      i18n.changeLanguage(lang);
      try {
        localStorage.setItem('clawwork-lang', lang);
      } catch {
        /* storage unavailable */
      }
    },
    [i18n],
  );

  return (
    <BottomSheet open={open} onClose={onClose} maxHeight="70vh" ariaLabel={t('drawer.settings')}>
      <div className="overflow-y-auto px-4 pb-4" style={{ touchAction: 'pan-y' }}>
        <h2 className="type-section-title py-3" style={{ color: 'var(--text-primary)' }}>
          {t('drawer.settings')}
        </h2>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3.5 transition-colors active:bg-[var(--state-hover)]"
          style={{ color: 'var(--text-primary)' }}
        >
          {isDark ? <Moon size={18} strokeWidth={1.8} /> : <Sun size={18} strokeWidth={1.8} />}
          <span className="flex-1 text-left type-body">
            {isDark ? t('settings.darkMode') : t('settings.lightMode')}
          </span>
          <div
            className="rounded-full px-2 py-0.5 type-support"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-muted)',
            }}
          >
            {isDark ? 'Dark' : 'Light'}
          </div>
        </button>

        {/* Language selector */}
        <div className="mt-2">
          <div className="flex items-center gap-3 px-3.5 py-3">
            <Globe size={18} strokeWidth={1.8} style={{ color: 'var(--text-primary)' }} />
            <span className="type-body" style={{ color: 'var(--text-primary)' }}>
              {t('settings.language')}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 px-1">
            {(SUPPORTED_LANGUAGE_CODES as readonly string[]).map((code) => {
              const active = i18n.resolvedLanguage === code;
              return (
                <button
                  key={code}
                  onClick={() => changeLanguage(code)}
                  className="rounded-xl px-3.5 py-2.5 text-left type-support transition-all duration-150 active:scale-[0.97]"
                  style={{
                    backgroundColor: active ? 'var(--state-selected)' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--text-secondary)',
                    fontWeight: active ? 600 : 400,
                    border: active ? '1px solid var(--border-accent)' : '1px solid transparent',
                  }}
                >
                  {LANGUAGE_LABELS[code] ?? code}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sign out */}
        <div className="mt-4" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12 }}>
          <button
            onClick={onSignOut}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3.5 transition-colors active:bg-[var(--danger-bg)]"
            style={{ color: 'var(--danger)' }}
          >
            <LogOut size={18} strokeWidth={1.8} />
            <span className="type-body">{t('drawer.signOut')}</span>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
