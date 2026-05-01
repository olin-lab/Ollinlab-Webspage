'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { ReceiptUploader } from '@/components/receipt-analyzer/receipt-uploader';
import { ProcessingView } from '@/components/receipt-analyzer/processing-view';
import { SimpleResults } from '@/components/receipt-analyzer/simple-results';
import { ArrowRight } from 'lucide-react';

type ProcessingStage = 'upload' | 'processing' | 'results';

interface AnalysisResult {
  description: string;
  filename: string;
}

export default function ReceiptAnalyzerPage() {
  const [stage, setStage] = useState<ProcessingStage>('upload');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const isSubmitting = useRef(false);

  const handleReceiptUpload = async (imageFile: File) => {
    if (isSubmitting.current) return;
    isSubmitting.current = true;

    setImagePreviewUrl(URL.createObjectURL(imageFile));
    setStage('processing');

    try {
      const formData = new FormData();
      formData.append('file', imageFile);

      const response = await fetch('/api/analyze-receipt', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.error || `Request failed (${response.status})`;

        setAnalysisResult({
          description: errorMessage,
          filename: imageFile.name
        });
        setStage('results');
        return;
      }

      const apiResult = await response.json();

      setAnalysisResult({
        description: typeof apiResult.result === 'string' ? apiResult.result : JSON.stringify(apiResult.result, null, 2),
        filename: apiResult.filename
      });

      setStage('results');

    } catch (error) {
      console.error('Error analyzing receipt:', error);

      setAnalysisResult({
        description: 'We could not process this image. Please try a different image or try again later.',
        filename: imageFile.name
      });

      setStage('results');
    } finally {
      isSubmitting.current = false;
    }
  };

  const handleReset = () => {
    setStage('upload');
    setAnalysisResult(null);
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImagePreviewUrl(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow">
        {/* Hero */}
        <section className="pt-20 md:pt-28 pb-10 md:pb-14">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl">
              <p className="font-code text-xs tracking-widest uppercase text-muted-foreground mb-6">
                Free Tool
              </p>
              <h1 className="font-headline text-section-heading font-bold tracking-tight text-primary">
                Receipt Image Analyzer
              </h1>
              <p className="mt-4 text-muted-foreground max-w-[52ch] leading-relaxed">
                Upload a receipt image. Our AI extracts and structures the data
                into downloadable formats. No registration required.
              </p>
            </div>
          </div>
        </section>

        {/* Tool */}
        <section className="pb-20 md:pb-32">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl">
              {stage === 'upload' && (
                <ReceiptUploader onUpload={handleReceiptUpload} />
              )}

              {stage === 'processing' && (
                <ProcessingView />
              )}

              {stage === 'results' && analysisResult && (
                <SimpleResults
                  description={analysisResult.description}
                  filename={analysisResult.filename}
                  onReset={handleReset}
                  imageUrl={imagePreviewUrl}
                />
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
