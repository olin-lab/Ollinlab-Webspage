import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function HeroSection() {
  return (
    <section id="home" className="max-sm:py-10 py-16 md:py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="animate-fadeInUp">
            <h1 className="font-headline text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-6 leading-tight">
              Rule-Based AI Solutions for Business
            </h1>
            <p className="text-lg text-foreground/80 mb-8 leading-relaxed max-sm:text-base max-sm:mb-6">
              We build deterministic AI systems that deliver consistent, auditable results — designed by mathematicians to work within your business logic. No guesswork, no hallucinations, just reliable automation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-md transition-transform hover:scale-105">
                <Link href="#contact">Get a Free Diagnosis</Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="shadow-md transition-transform hover:scale-105 border-primary text-primary hover:bg-primary/5">
                 <Link href="#use-cases">How We Work</Link>
              </Button>
            </div>
          </div>
          <div className="animate-fadeInUp animation-delay-200 max-sm:hidden">
            <Image
              src="/images/hero.jpeg"
              alt="Documents transformed into structured data — Ollinlab AI automation"
              width={600}
              height={450}
              className="rounded-xl shadow-2xl"
              data-ai-hint="data abstract"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// Add this to your globals.css or a style tag if not using a global animation utility
// @keyframes fadeInUp {
//   from {
//     opacity: 0;
//     transform: translateY(20px);
//   }
//   to {
//     opacity: 1;
//     transform: translateY(0);
//   }
// }
// .animate-fadeInUp {
//   animation: fadeInUp 0.8s ease-out forwards;
// }
// .animation-delay-200 {
//   animation-delay: 0.2s;
// }
//
// Or using Tailwind JIT (add to tailwind.config.js theme.extend.animation and theme.extend.keyframes)
// keyframes: {
//   fadeInUp: {
//     '0%': { opacity: '0', transform: 'translateY(20px)' },
//     '100%': { opacity: '1', transform: 'translateY(0)' },
//   },
// },
// animation: {
//   fadeInUp: 'fadeInUp 0.8s ease-out forwards',
// },
