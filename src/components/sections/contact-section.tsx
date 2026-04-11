import { Button } from '@/components/ui/button';
import { Mail, Phone } from 'lucide-react';

export function ContactSection() {
  return (
    <section id="pricing" className="py-16 md:py-24 bg-muted/50">
      <div id="contact" className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-4">
            Tailored Solutions for Your Business
          </h2>
          <p className="text-lg text-foreground/80 mb-8">
            Every business has unique document processing needs. We work closely with you to design a custom solution that fits your requirements and budget. Get in touch to discuss your project.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground" asChild>
              <a href="mailto:contacto.ollinlab@gmail.com">
                <Mail className="h-5 w-5 mr-2" />
                contacto.ollinlab@gmail.com
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="https://wa.me/525578303021" target="_blank" rel="noopener noreferrer">
                <Phone className="h-5 w-5 mr-2" />
                +52 55 7830 3021
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
