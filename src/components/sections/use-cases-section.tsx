import { getAIUseCases } from '@/app/actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, Zap, FileText, Database, Briefcase } from 'lucide-react';
import Image from 'next/image';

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
  const useCases = await getAIUseCases();

  if (!useCases || useCases.length === 0) {
    // Fallback content if AI fails or returns no suggestions
    useCases.push(
      "Automated Invoice Processing: Extract key data from invoices to streamline accounts payable.",
      "Legal Document Analysis: Quickly identify and categorize clauses in legal contracts.",
      "Medical Record Structuring: Convert unstructured clinical notes into standardized formats for research and EMR integration.",
      "Enhanced Data Entry Automation: Minimize manual data entry by automatically parsing information from various forms and documents."
    );
  }
  
  return (
    <section id="use-cases" className="py-16 md:py-24 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-4">
            Transformative Use Cases
          </h2>
          <p className="text-lg text-foreground/80 max-w-2xl mx-auto">
            Discover how Grafalia's intelligent document processing can revolutionize your operations and unlock new efficiencies.
          </p>
        </div>
        
        {useCases.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {useCases.map((useCase, index) => {
              const IconComponent = getIconForUseCase(useCase);
              return (
                <Card key={index} className="bg-card shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
                  <CardHeader className="flex-row items-start gap-4 space-y-0 pb-4">
                    <div className="p-3 rounded-md bg-accent/10">
                       <IconComponent className="h-6 w-6 text-accent" />
                    </div>
                    <CardTitle className="font-headline text-xl text-primary pt-1.5">
                      {useCase.split(':')[0]} 
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-foreground/70">
                      {useCase.includes(':') ? useCase.substring(useCase.indexOf(':') + 1).trim() : useCase}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center text-foreground/70">
            <p>Currently, there are no use case suggestions available. Please check back later.</p>
          </div>
        )}
         <div className="mt-16 text-center">
          <Image 
            src="https://placehold.co/800x400.png"
            alt="Illustrative graphic for use cases"
            width={800}
            height={400}
            className="rounded-lg shadow-xl mx-auto"
            data-ai-hint="workflow automation"
          />
        </div>
      </div>
    </section>
  );
}
