import { Button } from '@/components/ui/button';
import { Mail, Phone } from 'lucide-react';
import { Reveal } from '@/components/ui/reveal';

export function ContactSection() {
  return (
    <section id="pricing" className="py-20 md:py-28 bg-muted/30">
      <div id="contact" className="container mx-auto px-4">
        <Reveal>
          <div className="text-center">
            <h2 className="font-headline text-display font-extrabold tracking-tight text-primary">
              Let's Talk About Your Business
            </h2>
            <p className="mt-8 text-lg text-muted-foreground leading-relaxed mx-auto max-w-[52ch]">
              Tell us about a process that's costing you time or money.
              We'll send you a diagnosis, not a quote.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground" asChild>
                <a href="mailto:contacto.ollinlab@gmail.com">
                  <Mail className="h-4 w-4 mr-2" />
                  contacto.ollinlab@gmail.com
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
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
