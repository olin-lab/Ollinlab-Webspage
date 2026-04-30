'use client';

import { Reveal } from '@/components/ui/reveal';

const disciplines = [
  {
    title: 'Applied Mathematics',
    description:
      'Modeling, optimization, and statistical analysis to design systems grounded in rigorous methodology.',
  },
  {
    title: 'Finance & Risk',
    description:
      'Experience in monetary policy, commercial risk, and regulatory compliance at major financial institutions.',
  },
  {
    title: 'Artificial Intelligence',
    description:
      'Deterministic AI pipelines, NLP, computer vision, and custom model development for real business problems.',
  },
  {
    title: 'Software Engineering',
    description:
      'Full-stack development, API design, and production-grade infrastructure built for reliability and scale.',
  },
  {
    title: 'Systems Architecture',
    description:
      'End-to-end system design, from data pipelines to deployment, engineered for auditability and performance.',
  },
  {
    title: 'Process Automation',
    description:
      'Identifying bottlenecks and replacing manual, repetitive work with intelligent, rule-based automation.',
  },
];

export function AboutSection() {
  return (
    <section id="about" className="py-20 md:py-28 overflow-hidden">
      <div className="container mx-auto px-4">
        <Reveal>
          <div className="text-center">
            <h2 className="font-headline text-display font-extrabold tracking-tight text-primary">
              Who We Are
            </h2>
            <p className="mt-8 text-lg text-muted-foreground leading-relaxed mx-auto max-w-[65ch]">
              Applied mathematicians who build software. We combine formal methodology
              in statistical modeling, AI systems, and financial risk with production-ready
              engineering to deliver automation that follows your business rules.
            </p>
          </div>
        </Reveal>
      </div>

      {/* Infinite marquee */}
      <Reveal delay={150}>
        <div className="mt-14 md:mt-20 relative">
          {/* Fade edges */}
          <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

          <div className="flex animate-marquee">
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
      </Reveal>
    </section>
  );
}
