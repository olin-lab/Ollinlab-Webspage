'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Globe } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export function Header() {
  const { t, lang, toggle } = useI18n();

  const navItems = [
    { label: t('nav.home'), href: '/' },
    { label: t('nav.whoWeAre'), href: '/#about' },
    { label: t('nav.whatWeDo'), href: '/#use-cases' },
    { label: t('nav.showcase'), href: '/showcase' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-0">
          <Image src="/images/ollinlab-logo.svg" alt="Ollinlab icon" width={28} height={28} />
          <span className="ml-0.5 font-brand text-2xl font-semibold tracking-[-0.04em] text-primary">Ollin<span className="text-[hsl(165_75%_48%)]">lab</span></span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {item.label}
            </Link>
          ))}

          <button
            onClick={toggle}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5" />
            {lang === 'en' ? 'ES' : 'EN'}
          </button>

          <Button size="sm" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground ml-2">
            <Link href="/#contact">{t('nav.contact')}</Link>
          </Button>
        </nav>

        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={toggle}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors p-2"
            aria-label="Toggle language"
          >
            <Globe className="h-4 w-4" />
            {lang === 'en' ? 'ES' : 'EN'}
          </button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-9 w-9">
                <Menu className="h-4 w-4" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="grid gap-4 py-6">
                <Link href="/" className="flex items-center gap-2 mb-4">
                  <span className="font-brand text-3xl font-bold tracking-[-0.04em] text-primary">Ollin<span className="text-[hsl(165_75%_48%)]">lab</span></span>
                </Link>
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex w-full items-center py-2 text-base font-medium hover:text-accent transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/#contact"
                  className="flex w-full items-center py-2 text-base font-medium text-accent hover:text-accent/80 transition-colors"
                >
                  {t('nav.contact')}
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
