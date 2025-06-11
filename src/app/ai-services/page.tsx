import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Ticket, Bot, Zap, Gift } from 'lucide-react';
import Link from 'next/link';

export default function AIServicesPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-4xl mx-auto">
              <Badge variant="secondary" className="mb-4">
                <Gift className="w-4 h-4 mr-2" />
                Free AI Service
              </Badge>
              <h1 className="font-headline text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-6 leading-tight">
                AI-Powered Ticket Structuring
              </h1>
              <p className="text-lg text-foreground/80 mb-8 leading-relaxed max-w-2xl mx-auto">
                Transform your unstructured support tickets into organized, actionable data with our free AI service. 
                Powered by Google's Gemini AI for intelligent document processing.
              </p>
            </div>
          </div>
        </section>

        {/* Service Features */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="text-center">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Bot className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>AI-Powered Analysis</CardTitle>
                  <CardDescription>
                    Advanced natural language processing to understand and categorize your tickets
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="text-center">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Ticket className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>Smart Structuring</CardTitle>
                  <CardDescription>
                    Automatically extract priority, category, urgency, and key information from tickets
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="text-center">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>Instant Processing</CardTitle>
                  <CardDescription>
                    Get structured results in seconds with our optimized AI pipeline
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>

        {/* Free Service CTA */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-6">
                Try Our Free Ticket Structuring Service
              </h2>
              <p className="text-lg text-foreground/80 mb-8">
                Upload your support tickets and see how our AI can transform them into structured, actionable data. 
                No registration required - completely free to try.
              </p>
              
              <Card className="max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle className="text-xl">What You'll Get:</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-left">
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      Priority classification (Low, Medium, High, Critical)
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      Category assignment (Technical, Billing, General, etc.)
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      Key information extraction
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      Structured JSON output
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      Actionable insights and next steps
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <div className="mt-8">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-md transition-transform hover:scale-105">
                  <Ticket className="w-5 h-5 mr-2" />
                  Start Processing Tickets
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 text-center">
            <h2 className="font-headline text-3xl md:text-4xl font-bold text-primary mb-6">
              Need Custom AI Solutions?
            </h2>
            <p className="text-lg text-foreground/80 mb-8 max-w-2xl mx-auto">
              Looking for enterprise-level document processing or custom AI integrations? 
              Let's discuss how we can help scale your business.
            </p>
            <Button size="lg" variant="outline" asChild className="shadow-md transition-transform hover:scale-105 border-primary text-primary hover:bg-primary/5">
              <Link href="#contact">Contact Us</Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}