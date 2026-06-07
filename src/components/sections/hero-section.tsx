'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';

export function HeroSection() {
  const { t } = useI18n();
  return (
    <section id="home" className="relative py-24 md:py-32 lg:py-40 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <Image
          src="/images/typo-flow.png"
          alt=""
          fill
          className="object-cover object-right"
          priority
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--background))_25%,transparent_50%)]" />
      </div>
      <div className="relative container mx-auto px-4">
        <div className="max-w-3xl">
          <p className="font-code text-xs tracking-widest uppercase text-muted-foreground mb-8 opacity-0 animate-fadeIn">
            {t('hero.eyebrow')}
          </p>
          <h1 className="font-headline text-display font-extrabold tracking-tight text-primary opacity-0 animate-fadeIn animation-delay-100">
            {t('hero.title')}
          </h1>
          <p className="mt-8 text-lg text-muted-foreground max-w-[52ch] leading-relaxed opacity-0 animate-fadeIn animation-delay-200">
            {t('hero.subtitle')}
          </p>
          <div className="mt-10 flex items-center gap-6 opacity-0 animate-fadeIn animation-delay-300">
            <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
              <Link href="#contact">{t('hero.cta')}</Link>
            </Button>
            <Link
              href="#use-cases"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {t('hero.link')} &rarr;
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
