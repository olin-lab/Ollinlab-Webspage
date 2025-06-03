import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

const pricingPlans = [
  {
    name: 'Essential',
    price: '$99',
    period: '/month',
    description: 'For small businesses and startups getting started with document automation.',
    features: [
      'Up to 500 documents/month',
      'Standard parsing models',
      'Email support',
      'Basic analytics',
    ],
    cta: 'Choose Essential',
    popular: false,
  },
  {
    name: 'Professional',
    price: '$299',
    period: '/month',
    description: 'For growing businesses needing advanced features and higher volumes.',
    features: [
      'Up to 2,000 documents/month',
      'Advanced parsing models',
      'Priority email support',
      'Detailed analytics & reporting',
      'API access',
    ],
    cta: 'Choose Professional',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'Tailored solutions for large organizations with specific requirements.',
    features: [
      'Unlimited documents',
      'Custom model development',
      'Dedicated account manager',
      'Premium support & SLAs',
      'On-premise deployment option',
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
            Flexible Pricing for Every Need
          </h2>
          <p className="text-lg text-foreground/80 max-w-2xl mx-auto">
            Choose the plan that best fits your document processing volume and feature requirements. All plans are designed for scalability and value.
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
          Need a custom solution or have specific questions? <Link href="#contact" className="text-accent font-medium hover:underline">Contact our team</Link>.
        </p>
      </div>
    </section>
  );
}
