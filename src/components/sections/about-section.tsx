'use client';

import { Reveal } from '@/components/ui/reveal';
import { useI18n } from '@/lib/i18n';

const disciplineKeys = [
  { title: 'disc.math.title' as const, desc: 'disc.math.desc' as const },
  { title: 'disc.finance.title' as const, desc: 'disc.finance.desc' as const },
  { title: 'disc.ai.title' as const, desc: 'disc.ai.desc' as const },
  { title: 'disc.eng.title' as const, desc: 'disc.eng.desc' as const },
  { title: 'disc.arch.title' as const, desc: 'disc.arch.desc' as const },
  { title: 'disc.auto.title' as const, desc: 'disc.auto.desc' as const },
];

export function AboutSection() {
  const { t } = useI18n();
  const disciplines = disciplineKeys.map((d) => ({ title: t(d.title), description: t(d.desc) }));

  return (
    <section id="about" className="pt-20 md:pt-28 pb-8 md:pb-12 overflow-hidden">
      <div className="container mx-auto px-4">
        <Reveal>
          <div className="text-center">
            <h2 className="font-headline text-display font-semibold tracking-tight text-primary">
              {t('about.title')}
            </h2>
            <p className="mt-8 text-lg text-muted-foreground leading-relaxed mx-auto max-w-[65ch]">
              {t('about.description')}
            </p>
          </div>
        </Reveal>
      </div>

      {/* Infinite marquee */}
      <div className="mt-14 md:mt-20 relative overflow-hidden">
        {/* Edge fade masks */}
        <div className="absolute left-0 top-0 bottom-0 w-24 md:w-40 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-24 md:w-40 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

        <div className="flex will-change-transform animate-marquee" style={{ width: 'max-content' }}>
          {[...disciplines, ...disciplines].map((d, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-[260px] md:w-[300px] mr-16 md:mr-24"
            >
              <h3 className="font-headline text-lg md:text-xl font-bold tracking-tight text-primary">
                {d.title}
              </h3>
              <p className="mt-3 text-sm text-muted-foreground/60 leading-relaxed">
                {d.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
