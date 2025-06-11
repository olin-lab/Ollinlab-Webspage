'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Download, 
  RotateCcw, 
  CheckCircle, 
  Clock, 
  Tag, 
  User, 
  AlertTriangle,
  FileJson,
  FileSpreadsheet,
  Copy,
  Eye,
  EyeOff
} from 'lucide-react';

interface TicketData {
  originalText: string;
  structured: {
    title: string;
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    category: string;
    urgency: 'Low' | 'Medium' | 'High';
    description: string;
    customerInfo: {
      name?: string;
      email?: string;
      id?: string;
    };
    technicalDetails: string[];
    suggestedActions: string[];
    estimatedResolutionTime: string;
    tags: string[];
  };
  processingTime: number;
}

interface ResultsViewProps {
  data: TicketData;
  onReset: () => void;
}

export function ResultsView({ data, onReset }: ResultsViewProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const [activeTab, setActiveTab] = useState('structured');

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-500 text-white';
      case 'High': return 'bg-orange-500 text-white';
      case 'Medium': return 'bg-yellow-500 text-black';
      case 'Low': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const downloadJSON = () => {
    const jsonData = JSON.stringify(data.structured, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'structured-ticket.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCSV = () => {
    const csvRows = [
      ['Field', 'Value'],
      ['Title', data.structured.title],
      ['Priority', data.structured.priority],
      ['Category', data.structured.category],
      ['Urgency', data.structured.urgency],
      ['Description', data.structured.description],
      ['Customer Name', data.structured.customerInfo.name || ''],
      ['Customer Email', data.structured.customerInfo.email || ''],
      ['Customer ID', data.structured.customerInfo.id || ''],
      ['Technical Details', data.structured.technicalDetails.join('; ')],
      ['Suggested Actions', data.structured.suggestedActions.join('; ')],
      ['Estimated Resolution Time', data.structured.estimatedResolutionTime],
      ['Tags', data.structured.tags.join(', ')],
      ['Processing Time (seconds)', data.processingTime.toString()]
    ];
    
    const csvContent = csvRows.map(row => 
      row.map(field => `"${field.replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'structured-ticket.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(data.structured, null, 2));
  };

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-primary mb-2">
          Ticket Successfully Processed!
        </h2>
        <p className="text-foreground/60">
          Processed in {data.processingTime} seconds with AI-powered analysis
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={downloadJSON} className="bg-blue-600 hover:bg-blue-700">
          <FileJson className="w-4 h-4 mr-2" />
          Download JSON
        </Button>
        <Button onClick={downloadCSV} variant="outline">
          <FileSpreadsheet className="w-4 h-4 mr-2" />
          Download CSV
        </Button>
        <Button onClick={copyToClipboard} variant="outline">
          <Copy className="w-4 h-4 mr-2" />
          Copy JSON
        </Button>
        <Button onClick={onReset} variant="outline">
          <RotateCcw className="w-4 h-4 mr-2" />
          Analyze Another
        </Button>
      </div>

      {/* Results Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="structured">Structured Output</TabsTrigger>
          <TabsTrigger value="comparison">Before vs After</TabsTrigger>
        </TabsList>

        <TabsContent value="structured" className="space-y-6">
          {/* Key Information Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <AlertTriangle className={`w-8 h-8 mx-auto mb-2 ${
                  data.structured.priority === 'Critical' ? 'text-red-500' :
                  data.structured.priority === 'High' ? 'text-orange-500' :
                  data.structured.priority === 'Medium' ? 'text-yellow-500' : 'text-green-500'
                }`} />
                <p className="text-sm text-foreground/60 mb-1">Priority</p>
                <Badge className={getPriorityColor(data.structured.priority)}>
                  {data.structured.priority}
                </Badge>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <Tag className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-sm text-foreground/60 mb-1">Category</p>
                <p className="font-medium">{data.structured.category}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <Clock className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-sm text-foreground/60 mb-1">Est. Resolution</p>
                <p className="font-medium">{data.structured.estimatedResolutionTime}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <User className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-sm text-foreground/60 mb-1">Customer</p>
                <p className="font-medium text-xs">
                  {data.structured.customerInfo.name || 'Not specified'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Information */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Ticket Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Title</h4>
                  <p className="text-sm bg-muted p-3 rounded">{data.structured.title}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-sm bg-muted p-3 rounded">{data.structured.description}</p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {data.structured.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">{tag}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Technical & Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Technical Details</h4>
                  <ul className="text-sm space-y-1">
                    {data.structured.technicalDetails.map((detail, index) => (
                      <li key={index} className="bg-muted p-2 rounded text-xs">
                        • {detail}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Suggested Actions</h4>
                  <ol className="text-sm space-y-1">
                    {data.structured.suggestedActions.map((action, index) => (
                      <li key={index} className="bg-blue-50 p-2 rounded text-xs">
                        {index + 1}. {action}
                      </li>
                    ))}
                  </ol>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Customer Information */}
          {(data.structured.customerInfo.name || data.structured.customerInfo.email || data.structured.customerInfo.id) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Customer Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  {data.structured.customerInfo.name && (
                    <div>
                      <span className="font-medium">Name:</span>
                      <p className="mt-1">{data.structured.customerInfo.name}</p>
                    </div>
                  )}
                  {data.structured.customerInfo.email && (
                    <div>
                      <span className="font-medium">Email:</span>
                      <p className="mt-1">{data.structured.customerInfo.email}</p>
                    </div>
                  )}
                  {data.structured.customerInfo.id && (
                    <div>
                      <span className="font-medium">Customer ID:</span>
                      <p className="mt-1">{data.structured.customerInfo.id}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="comparison" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-red-600">Before: Original Ticket</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <pre className="text-sm whitespace-pre-wrap text-red-800 max-h-96 overflow-y-auto">
                    {data.originalText}
                  </pre>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg text-green-600">After: Structured Data</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <pre className="text-sm text-green-800 max-h-96 overflow-y-auto">
                    {JSON.stringify(data.structured, null, 2)}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}