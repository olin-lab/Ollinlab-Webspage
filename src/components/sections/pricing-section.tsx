import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

const pricingPlans = [
  {
    name: 'Essential',
    price: '$99',
    period: '/month',
    description: 'Perfect for small businesses and startups needing reliable AI document processing and automated data extraction services.',
    features: [
      'Process up to 500 documents monthly',
      'Standard AI OCR and data extraction',
      'Email support and documentation',
      'Basic processing analytics and reports',
    ],
    cta: 'Choose Essential',
    popular: false,
  },
  {
    name: 'Professional',
    price: '$299',
    period: '/month',
    description: 'Ideal for growing businesses requiring advanced AI document processing, higher volumes, and enhanced data extraction capabilities.',
    features: [
      'Process up to 2,000 documents monthly',
      'Advanced AI models and custom field extraction',
      'Priority support and dedicated assistance',
      'Comprehensive analytics and detailed reporting',
      'Full API access for system integration',
    ],
    cta: 'Choose Professional',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'Scalable AI document processing solutions for large organizations with custom requirements and high-volume processing needs.',
    features: [
      'Unlimited document processing capacity',
      'Custom AI model development and training',
      'Dedicated account manager and consultation',
      'Premium support with guaranteed SLAs',
      'On-premise or private cloud deployment options',
    ],
    cta: 'Contact Sales',
    popular: false,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-4">
            AI Document Processing Pricing Plans
          </h2>
          <p className="text-lg text-foreground/80 max-w-2xl mx-auto">
            Transparent pricing for AI-powered document processing and data extraction services. Choose the plan that matches your business volume and automation needs. All plans include advanced OCR technology and intelligent data structuring.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
          {pricingPlans.map((plan) => (
            <Card key={plan.name} className={`flex flex-col shadow-lg hover:shadow-xl transition-shadow duration-300 ${plan.popular ? 'border-2 border-accent ring-2 ring-accent/50' : 'border-border'}`}>
              {plan.popular && (
                <div className="py-1 px-4 bg-accent text-accent-foreground text-sm font-semibold text-center rounded-t-md -mb-px">
                  Most Popular
                </div>
              )}
              <CardHeader className="pb-4">
                <CardTitle className="font-headline text-2xl text-primary">{plan.name}</CardTitle>
                <CardDescription className="text-foreground/70 h-16">{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="mb-6">
                  <span className="text-4xl font-bold text-primary">{plan.price}</span>
                  {plan.period && <span className="text-foreground/60">{plan.period}</span>}
                </div>
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle2 className="h-5 w-5 text-accent mr-2 mt-0.5 shrink-0" />
                      <span className="text-foreground/80">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button size="lg" className={`w-full ${plan.popular ? 'bg-accent hover:bg-accent/90 text-accent-foreground' : 'bg-primary hover:bg-primary/90 text-primary-foreground'}`}>
                  <Link href="#contact">{plan.cta}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        <p className="text-center mt-12 text-foreground/70">
          Need custom document processing solutions or have specific automation requirements? <Link href="#contact" className="text-accent font-medium hover:underline">Contact our AI document processing specialists</Link>.
        </p>
      </div>
    </section>
  );
}
