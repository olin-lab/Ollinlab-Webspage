import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';

export const metadata = {
  title: 'Script Breakdown | Ollinlab',
  robots: 'noindex, nofollow',
};

export default function ExampleBreakdownPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow flex flex-col">
        {/* Hero */}
        <section className="pt-20 md:pt-28 pb-10 md:pb-14">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl">
              <p className="font-code text-xs tracking-widest uppercase text-muted-foreground mb-6">
                Showcase
              </p>
              <h1 className="font-headline text-section-heading font-bold tracking-tight text-primary">
                Script Breakdown
              </h1>
              <p className="mt-4 text-muted-foreground max-w-[52ch] leading-relaxed">
                A production report broken down by AI into structured, searchable
                data: scenes, characters, departments, and props.
              </p>
            </div>
          </div>
        </section>

        {/* Breakdown iframe */}
        <section className="flex-grow pb-0">
          <div className="container mx-auto px-4">
            <div className="border rounded-md overflow-hidden" style={{ height: 'calc(100vh - 120px)' }}>
              <iframe
                src="/production_report_es.html"
                className="w-full h-full border-0"
                title="Production Report Breakdown"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
