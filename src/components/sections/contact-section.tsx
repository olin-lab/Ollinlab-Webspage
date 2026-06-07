'use client';

import { Button } from '@/components/ui/button';
import { Mail, Phone } from 'lucide-react';
import { Reveal } from '@/components/ui/reveal';
import { useI18n } from '@/lib/i18n';

export function ContactSection() {
  const { t } = useI18n();
  return (
    <section id="pricing" className="py-20 md:py-28 bg-muted/30">
      <div id="contact" className="container mx-auto px-4">
        <Reveal>
          <div className="text-center">
            <h2 className="font-headline text-display font-extrabold tracking-tight text-primary">
              {t('contact.title')}
            </h2>
            <p className="mt-8 text-lg text-muted-foreground leading-relaxed mx-auto max-w-[52ch]">
              {t('contact.subtitle')}
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-primary hover:bg-[hsl(165_75%_48%)] hover:text-primary text-primary-foreground transition-colors" asChild>
                <a href="mailto:contacto.ollinlab@gmail.com">
                  <Mail className="h-4 w-4 mr-2" />
                  contacto.ollinlab@gmail.com
                </a>
              </Button>
              <Button size="lg" variant="outline" className="hover:bg-[hsl(165_75%_48%)] hover:text-primary hover:border-[hsl(165_75%_48%)] transition-colors" asChild>
                <a href="https://wa.me/525578303021" target="_blank" rel="noopener noreferrer">
                  <Phone className="h-4 w-4 mr-2" />
                  +52 55 7830 3021
                </a>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
