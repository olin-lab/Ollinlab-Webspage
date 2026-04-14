import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: 'Ollinlab | Rule-Based AI Solutions for Business',
  description: 'Deterministic AI systems built by mathematicians. Consistent, auditable results that follow your business rules. No guesswork.',
  keywords: 'deterministic AI, rule-based AI, business automation, AI consulting, process automation, auditable AI systems',
  openGraph: {
    title: 'Ollinlab | Rule-Based AI Solutions for Business',
    description: 'Deterministic AI systems built by mathematicians. Consistent, auditable results that follow your business rules.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
