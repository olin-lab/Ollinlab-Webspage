'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';

interface SimpleResultsProps {
  description: string;
  filename: string;
  onReset: () => void;
}

export function SimpleResults({ description, filename, onReset }: SimpleResultsProps) {
  return (
    <div className="space-y-6">
      {/* Simple Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-primary mb-2">
          Analysis Complete!
        </h2>
        <p className="text-foreground/60">
          Here's what Gemini AI sees in your image
        </p>
      </div>

      {/* Simple Results Card */}
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">Image Analysis</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={onReset}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Analyze Another
            </Button>
          </div>
          <p className="text-sm text-foreground/60">File: {filename}</p>
        </CardHeader>
        <CardContent>
          <div className="bg-muted/30 rounded-lg p-6">
            <p className="text-foreground leading-relaxed whitespace-pre-wrap">
              {description}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}