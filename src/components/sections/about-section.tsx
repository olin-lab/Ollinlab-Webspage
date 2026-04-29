import { Reveal } from '@/components/ui/reveal';

export function AboutSection() {
  const areas = [
    { title: 'Applied Mathematics', description: 'Modeling, optimization, and statistical analysis to design systems grounded in rigorous methodology.' },
    { title: 'Finance & Risk', description: 'Experience in monetary policy, commercial risk, and regulatory compliance at major financial institutions.' },
    { title: 'Artificial Intelligence', description: 'Deterministic AI pipelines, NLP, computer vision, and custom model development for real business problems.' },
    { title: 'Software Engineering', description: 'Full-stack development, API design, and production-grade infrastructure built for reliability and scale.' },
    { title: 'Systems Architecture', description: 'End-to-end system design — from data pipelines to deployment — engineered for auditability and performance.' },
    { title: 'Process Automation', description: 'Identifying bottlenecks and replacing manual, repetitive work with intelligent, rule-based automation.' },
  ];

  return (
    <section id="about" className="max-sm:py-10 py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <Reveal className="text-center max-sm:mb-6 mb-12">
          <h2 className="font-headline text-section-heading font-bold text-primary mb-4 max-sm:mb-2">
            Who We Are
          </h2>
          <p className="text-lg text-foreground/80 max-w-[60ch] mx-auto max-sm:text-base leading-relaxed">
            A team with deep expertise across the disciplines that matter most when building reliable AI systems. We combine technical rigor with hands-on industry experience to deliver solutions that actually work.
          </p>
        </Reveal>

        <Reveal delay={150}>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-sm:gap-3">
            {areas.map((area) => (
              <div key={area.title} className="bg-card p-6 max-sm:p-3 rounded-xl shadow-md border border-border/50 transition-transform duration-200 hover:-translate-y-1">
                <h3 className="font-headline text-lg max-sm:text-sm font-bold text-primary mb-2 max-sm:mb-0">{area.title}</h3>
                <p className="text-foreground/70 text-sm max-sm:hidden">{area.description}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
