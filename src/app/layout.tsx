import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: 'AI Document Processing & Data Extraction Services | Olinlab Digital Solutions',
  description: 'Professional AI-powered document processing, data extraction, and intelligent parsing services. Transform unstructured documents into actionable business insights with automated OCR, invoice processing, and document analysis solutions.',
  keywords: 'AI document processing, automated data extraction, document parsing, OCR services, invoice processing, intelligent document analysis, data structuring, business document automation',
  openGraph: {
    title: 'AI Document Processing & Data Extraction Services | Olinlab Digital Solutions',
    description: 'Professional AI-powered document processing, data extraction, and intelligent parsing services. Transform unstructured documents into actionable business insights.',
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
        <link href="https://fonts.googleapis.com/css2?family=Inter&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Literata&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
