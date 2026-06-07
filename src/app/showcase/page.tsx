'use client';

import Link from 'next/link';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ReceiptPortrait } from '@/components/showcase/receipt-portrait';
import { ScriptPortrait } from '@/components/showcase/script-portrait';

function Portrait({
  index,
  eyebrow,
  title,
  description,
  href,
  visual,
}: {
  index: number;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  visual: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="opacity-0 translate-y-6"
      style={
        visible
          ? {
              opacity: 1,
              transform: 'translateY(0)',
              transition: `opacity 0.7s cubic-bezier(0.25, 1, 0.5, 1) ${index * 120}ms, transform 0.7s cubic-bezier(0.25, 1, 0.5, 1) ${index * 120}ms`,
            }
          : undefined
      }
    >
      <Link href={href} className="group block">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,20rem)_1fr] gap-8 md:gap-12 items-center">
          {/* Text */}
          <div>
            <p className="font-code text-xs tracking-[0.15em] uppercase text-muted-foreground mb-3">
              {eyebrow}
            </p>
            <h2 className="font-headline text-section-heading font-bold tracking-tight text-primary mb-3">
              {title}
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              {description}
            </p>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-primary group-hover:gap-3 transition-all">
              View showcase
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>

          {/* Visual */}
          <div className="relative rounded-md border border-border overflow-hidden bg-muted/30 group-hover:shadow-lg transition-shadow duration-500">
            {visual}
          </div>
        </div>
      </Link>
    </div>
  );
}

export default function ShowcasePage() {
  const { t } = useI18n();

  const portraits = [
    {
      eyebrow: '01',
      titleKey: 'showcase.receipt.title' as const,
      descKey: 'showcase.receipt.desc' as const,
      href: '/receipt-analyzer',
      visual: <ReceiptPortrait />,
    },
    {
      eyebrow: '02',
      titleKey: 'showcase.scripts.title' as const,
      descKey: 'showcase.scripts.desc' as const,
      href: '/example_breakdown',
      visual: <ScriptPortrait />,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow">
        {/* Hero */}
        <section className="pt-20 md:pt-28 pb-10 md:pb-14">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl">
              <p className="font-code text-xs tracking-widest uppercase text-muted-foreground mb-6">
                {t('showcase.eyebrow')}
              </p>
              <h1 className="font-headline text-display font-bold tracking-tight text-primary">
                {t('showcase.title')}
              </h1>
              <p className="mt-4 text-muted-foreground max-w-[52ch] leading-relaxed">
                {t('showcase.subtitle')}
              </p>
            </div>
          </div>
        </section>

        {/* Portraits */}
        <section className="pb-24 md:pb-36">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl flex flex-col gap-20 md:gap-28">
              {portraits.map((p, i) => (
                <Portrait
                  key={p.href}
                  index={i}
                  eyebrow={p.eyebrow}
                  title={t(p.titleKey)}
                  description={t(p.descKey)}
                  href={p.href}
                  visual={p.visual}
                />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
