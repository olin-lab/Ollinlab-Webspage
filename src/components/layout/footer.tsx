'use client';

import { useI18n } from '@/lib/i18n';

export function Footer() {
  const { t } = useI18n();
  const currentYear = new Date().getFullYear();
  return (
    <footer className="border-t border-border py-8">
      <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
        <p>&copy; {currentYear} <span className="font-brand font-extrabold tracking-[-0.04em]">Ollin<span className="text-[hsl(165_75%_48%)]">lab</span></span>. {t('footer.rights')}</p>
      </div>
    </footer>
  );
}
