'use client';

import { useState, useEffect } from 'react';

const steps = [
  'Reading image content',
  'Extracting text with OCR',
  'Analyzing receipt structure',
  'Structuring extracted data',
];

interface ProcessingViewProps {
  imageUrl?: string | null;
}

export function ProcessingView({ imageUrl }: ProcessingViewProps) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    let stepIndex = 0;
    const durations = [800, 1200, 600, 400];

    const advance = () => {
      stepIndex++;
      if (stepIndex < steps.length) {
        setCurrentStep(stepIndex);
        setTimeout(advance, durations[stepIndex]);
      }
    };

    setTimeout(advance, durations[0]);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-8 items-start">
      {/* Receipt image */}
      {imageUrl && (
        <div className="rounded-md border border-border overflow-hidden bg-muted/20 flex items-center justify-center p-4">
          <img
            src={imageUrl}
            alt="Receipt being analyzed"
            className="w-auto h-auto max-h-80 object-contain rounded opacity-60"
          />
        </div>
      )}

      {/* Processing steps */}
      <div className="py-4">
        <div className="space-y-6">
          <div>
            <p className="font-code text-xs tracking-widest uppercase text-muted-foreground mb-2">
              Processing
            </p>
            <div className="h-px bg-border relative overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-primary animate-pulse"
                style={{
                  width: `${((currentStep + 1) / steps.length) * 100}%`,
                  transition: 'width 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
                }}
              />
            </div>
          </div>

          <div className="space-y-3">
            {steps.map((step, index) => {
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;

              return (
                <div key={index} className="flex items-baseline gap-3">
                  <span className={`font-code text-[11px] tabular-nums w-5 text-right flex-shrink-0 ${
                    isActive ? 'text-primary' : isCompleted ? 'text-muted-foreground' : 'text-border'
                  }`}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className={`text-sm transition-colors ${
                    isActive ? 'text-primary font-medium' : isCompleted ? 'text-muted-foreground' : 'text-border'
                  }`}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
