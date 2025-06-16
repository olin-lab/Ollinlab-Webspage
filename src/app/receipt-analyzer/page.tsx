'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { ReceiptUploader } from '@/components/receipt-analyzer/receipt-uploader';
import { ProcessingView } from '@/components/receipt-analyzer/processing-view';
import { SimpleResults } from '@/components/receipt-analyzer/simple-results';
import { Badge } from '@/components/ui/badge';
import { Gift, Receipt } from 'lucide-react';

type ProcessingStage = 'upload' | 'processing' | 'results';

interface AnalysisResult {
  description: string;
  filename: string;
}

// Force deployment update
export default function ReceiptAnalyzerPage() {
  const [stage, setStage] = useState<ProcessingStage>('upload');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const handleReceiptUpload = async (imageFile: File) => {
    setStage('processing');
    
    try {
      // Call the Python backend API for simple image description
      const formData = new FormData();
      formData.append('file', imageFile);
      
      const response = await fetch('https://olinlab-production.up.railway.app/analyze-receipt', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      
      const apiResult = await response.json();
      
      // Handle the new analyze-receipt response structure
      setAnalysisResult({
        description: typeof apiResult.result === 'string' ? apiResult.result : JSON.stringify(apiResult.result, null, 2),
        filename: apiResult.filename
      });
      
      setStage('results');
      
    } catch (error) {
      console.error('Error analyzing receipt:', error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        name: error instanceof Error ? error.name : 'Unknown',
        stack: error instanceof Error ? error.stack : 'No stack trace'
      });
      
      // Simple error response with more details
      setAnalysisResult({
        description: `Error processing image: ${error instanceof Error ? error.message : 'Unknown error occurred'}

Error Type: ${error instanceof Error ? error.name : 'Unknown'}

Please make sure:
1. The Railway backend is running at olinlab-production.up.railway.app
2. The API endpoint /analyze-receipt is accessible
3. The image is a valid file
4. Check browser console for detailed error logs`,
        filename: imageFile.name
      });
      
      setStage('results');
    }
  };

  const handleReset = () => {
    setStage('upload');
    setAnalysisResult(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="py-12 md:py-16 bg-background border-b">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-4xl mx-auto">
              <Badge variant="secondary" className="mb-4">
                <Gift className="w-4 h-4 mr-2" />
                Free AI Tool
              </Badge>
              <h1 className="font-headline text-3xl md:text-4xl lg:text-5xl font-bold text-primary mb-4 leading-tight">
                Free Receipt Image Analyzer
              </h1>
              <p className="text-lg text-foreground/80 mb-6 leading-relaxed max-w-2xl mx-auto">
                Upload a screenshot or image of your receipt and watch our AI extract and structure the data into downloadable formats.
                No registration required.
              </p>
              <div className="flex items-center justify-center gap-6 text-sm text-foreground/60">
                <div className="flex items-center">
                  <Receipt className="w-4 h-4 mr-2" />
                  Instant Processing
                </div>
                <div className="flex items-center">
                  <Gift className="w-4 h-4 mr-2" />
                  100% Free
                </div>
                <div className="flex items-center">
                  <span className="w-4 h-4 mr-2 text-green-500">✓</span>
                  No Registration
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main App Section */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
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