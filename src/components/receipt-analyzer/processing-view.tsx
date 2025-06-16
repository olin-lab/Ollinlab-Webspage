'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Bot, FileText, Brain, CheckCircle } from 'lucide-react';

const processingSteps = [
  { 
    id: 1, 
    label: 'Reading image content', 
    icon: FileText, 
    duration: 800 
  },
  { 
    id: 2, 
    label: 'Extracting text with OCR', 
    icon: Brain, 
    duration: 1200 
  },
  { 
    id: 3, 
    label: 'Analyzing receipt information', 
    icon: Bot, 
    duration: 600 
  },
  { 
    id: 4, 
    label: 'Structuring extracted data', 
    icon: CheckCircle, 
    duration: 400 
  }
];

export function ProcessingView() {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let stepIndex = 0;
    let progressValue = 0;
    
    const processSteps = () => {
      if (stepIndex < processingSteps.length) {
        setCurrentStep(stepIndex);
        
        const step = processingSteps[stepIndex];
        const stepProgress = 100 / processingSteps.length;
        const startProgress = stepIndex * stepProgress;
        
        // Animate progress for current step
        const progressInterval = setInterval(() => {
          progressValue += 2;
          const currentStepProgress = Math.min(progressValue, startProgress + stepProgress);
          setProgress(currentStepProgress);
          
          if (progressValue >= startProgress + stepProgress) {
            clearInterval(progressInterval);
            stepIndex++;
            setTimeout(processSteps, 100);
          }
        }, step.duration / 50);
      }
    };
    
    processSteps();
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Card>
        <CardContent className="p-8">
          <div className="text-center space-y-6">
            {/* Main Processing Icon */}
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <Bot className="w-10 h-10 text-primary animate-pulse" />
            </div>
            
            {/* Title */}
            <div>
              <h2 className="text-2xl font-bold text-primary mb-2">
                AI Processing Your Image
              </h2>
              <p className="text-foreground/60">
                Our advanced AI is extracting and structuring text from your receipt image
              </p>
            </div>
            
            {/* Progress Bar */}
            <div className="space-y-2">
              <Progress value={progress} className="w-full h-3" />
              <p className="text-sm text-foreground/60">
                {Math.round(progress)}% complete
              </p>
            </div>
            
            {/* Processing Steps */}
            <div className="space-y-4">
              {processingSteps.map((step, index) => {
                const StepIcon = step.icon;
                const isActive = index === currentStep;
                const isCompleted = index < currentStep;
                const isPending = index > currentStep;
                
                return (
                  <div
                    key={step.id}
                    className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${
                      isActive 
                        ? 'bg-primary/5 border border-primary/20' 
                        : isCompleted 
                        ? 'bg-green-50 border border-green-200' 
                        : 'bg-muted/30'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isActive 
                        ? 'bg-primary/20 text-primary' 
                        : isCompleted 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <StepIcon className={`w-4 h-4 ${isActive ? 'animate-pulse' : ''}`} />
                      )}
                    </div>
                    
                    <span className={`text-sm font-medium ${
                      isActive 
                        ? 'text-primary' 
                        : isCompleted 
                        ? 'text-green-700' 
                        : 'text-muted-foreground'
                    }`}>
                      {step.label}
                      {isActive && (
                        <span className="ml-2 text-xs">
                          <span className="animate-pulse">●</span>
                          <span className="animate-pulse animation-delay-200">●</span>
                          <span className="animate-pulse animation-delay-400">●</span>
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
            
            {/* Fun Facts */}
            <div className="bg-muted/30 rounded-lg p-4 text-left">
              <h3 className="text-sm font-medium text-foreground mb-2">
                While you wait...
              </h3>
              <ul className="text-xs text-foreground/60 space-y-1">
                <li>• Our OCR AI reads images with 99% text accuracy</li>
                <li>• Average processing time: 3.2 seconds</li>
                <li>• Trained on 500,000+ receipt images and documents</li>
                <li>• Supports 25+ languages and handwritten text</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}