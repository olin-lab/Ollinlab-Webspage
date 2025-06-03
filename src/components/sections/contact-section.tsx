import { ContactForm } from '@/components/contact-form';
import Image from 'next/image';
import { Mail, Phone, MapPin } from 'lucide-react';

export function ContactSection() {
  return (
    <section id="contact" className="py-16 md:py-24 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-4">
            Get in Touch
          </h2>
          <p className="text-lg text-foreground/80 max-w-2xl mx-auto">
            We're here to answer your questions and help you find the best solution for your data challenges. Reach out to us today.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div className="bg-card p-8 rounded-lg shadow-xl">
            <h3 className="font-headline text-2xl text-primary mb-6">Send us a message</h3>
            <ContactForm />
          </div>
          <div className="space-y-8 pt-4">
            <div>
                <Image
                    src="https://placehold.co/600x350.png"
                    alt="Contact illustration or office image"
                    width={600}
                    height={350}
                    className="rounded-lg shadow-lg mb-8"
                    data-ai-hint="office contact"
                />
            </div>
            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-md bg-accent/10">
                 <Mail className="h-6 w-6 text-accent" />
              </div>
              <div>
                <h4 className="font-headline text-xl text-primary">Email Us</h4>
                <p className="text-foreground/70">For inquiries and support, email us at:</p>
                <a href="mailto:info@grafalia.com" className="text-accent hover:underline">info@grafalia.com</a>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-md bg-accent/10">
                <Phone className="h-6 w-6 text-accent" />
              </div>
              <div>
                <h4 className="font-headline text-xl text-primary">Call Us</h4>
                <p className="text-foreground/70">Speak to our team directly:</p>
                <a href="tel:+1234567890" className="text-accent hover:underline">+1 (234) 567-890</a>
              </div>
            </div>
             <div className="flex items-start space-x-4">
              <div className="p-3 rounded-md bg-accent/10">
                <MapPin className="h-6 w-6 text-accent" />
              </div>
              <div>
                <h4 className="font-headline text-xl text-primary">Our Office</h4>
                <p className="text-foreground/70">123 Data Drive, Innovation City, TX 75001</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
