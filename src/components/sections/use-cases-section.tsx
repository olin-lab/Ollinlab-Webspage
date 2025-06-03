
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, Zap, FileText, Database, Briefcase } from 'lucide-react';
import Image from 'next/image';
// Removed: import { getAIUseCases } from '@/app/actions'; 

const iconMap: { [key: string]: React.ElementType } = {
  default: Lightbulb,
  automation: Zap,
  extraction: FileText,
  structuring: Database,
  compliance: Briefcase,
  invoice: FileText,
  legal: Briefcase,
  medical: Database,
};

const getIconForUseCase = (title: string): React.ElementType => {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('automate') || lowerTitle.includes('automation')) return iconMap.automation;
  if (lowerTitle.includes('extract') || lowerTitle.includes('extraction')) return iconMap.extraction;
  if (lowerTitle.includes('structure') || lowerTitle.includes('data')) return iconMap.structuring;
  if (lowerTitle.includes('compliance') || lowerTitle.includes('legal')) return iconMap.compliance;
  if (lowerTitle.includes('invoice')) return iconMap.invoice;
  if (lowerTitle.includes('medical') || lowerTitle.includes('healthcare')) return iconMap.medical;
  return iconMap.default;
};

export async function UseCasesSection() {
  // Forcing use of fallback cases as requested
  const fallbackUseCases = [
    "Automated Invoice Processing: Extract key data from invoices to streamline accounts payable.",
    "Legal Document Analysis: Quickly identify and categorize clauses in legal contracts.",
    "Medical Record Structuring: Convert unstructured clinical notes into standardized formats for research and EMR integration.",
  ];

  let rawUseCases = [...fallbackUseCases];
  
  // This filter is technically not needed if we are only using the hardcoded fallbackUseCases,
  // as "enhanced data entry automation" is not in the list.
  // However, it doesn't hurt to keep it for consistency if the AI call is re-enabled later.
  const filteredUseCases = rawUseCases.filter(
    useCase => !useCase.toLowerCase().startsWith("enhanced data entry automation")
  );
  
  return (
    <section id="use-cases" className="py-16 md:py-24 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-4">
            Transformative Use Cases
          </h2>
          <p className="text-lg text-foreground/80 max-w-2xl mx-auto">
            Discover how Grafalia's intelligent document processing can revolutionize your operations and unlock new efficiencies.
          </p>
        </div>
        
        {filteredUseCases.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-1 gap-y-12">
            {filteredUseCases.map((useCaseString, index) => {
              const parts = useCaseString.split(':');
              const title = parts[0].trim();
              const description = parts.slice(1).join(':').trim();
              const IconComponent = getIconForUseCase(title);

              return (
                <div key={index} className="bg-card p-6 rounded-xl shadow-xl flex flex-col">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-lg bg-accent/10 shrink-0">
                      <IconComponent className="h-7 w-7 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-headline text-2xl text-primary">{title}</h3>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6 flex-grow">
                    <Card className="flex flex-col border-border/70">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg font-semibold text-primary/90">Input Document</CardTitle>
                      </CardHeader>
                      <CardContent className="flex-grow flex flex-col items-center justify-center p-4">
                        <Image
                          src="https://placehold.co/280x180.png"
                          alt={`Sample input for ${title}`}
                          width={280}
                          height={180}
                          className="rounded-lg shadow-md mb-3 object-cover"
                          data-ai-hint="document paper"
                        />
                        <p className="text-xs text-foreground/60 text-center">
                          Represents a typical document for {title.toLowerCase()}.
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="flex flex-col border-border/70">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg font-semibold text-primary/90">Structured Output</CardTitle>
                      </CardHeader>
                      <CardContent className="flex-grow p-4">
                        <p className="text-sm text-foreground/80 mb-3">
                          {description || "Key data is extracted and organized for immediate use and analysis."}
                        </p>
                        <div className="bg-muted/60 p-3 rounded-md text-xs h-36 overflow-auto">
                          <pre className="text-foreground/70 whitespace-pre-wrap" data-ai-hint="json code">
                            {`{\n  "use_case": "${title}",\n  "status": "Processed",\n  "data_points": [\n    { "field": "Example Field 1", "value": "Parsed Value" },\n    { "field": "Example Field 2", "value": "Another Value" }\n  ],\n  "confidence_score": 0.95\n}`}
                          </pre>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center text-foreground/70 py-8">
            <p>Currently, there are no use case suggestions available. Please check back later.</p>
          </div>
        )}
         <div className="mt-16 md:mt-20 text-center">
          <p className="font-headline text-3xl font-bold text-primary">
            And many more...
          </p>
        </div>
      </div>
    </section>
  );
}
