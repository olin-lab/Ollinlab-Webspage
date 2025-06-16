'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  RotateCcw, 
  Download, 
  FileJson, 
  FileSpreadsheet, 
  FileX,
  FileText,
  Calendar,
  DollarSign,
  Building
} from 'lucide-react';

interface Transaction {
  price: number;
  service: string;
}

interface ReceiptData {
  issuer: string;
  issue_date: string;
  total: number;
  transactions: Transaction[];
}

interface SimpleResultsProps {
  description: string;
  filename: string;
  onReset: () => void;
}

export function SimpleResults({ description, filename, onReset }: SimpleResultsProps) {
  // Try to parse the description as JSON to see if it's receipt data
  let receiptData: ReceiptData | null = null;
  let isReceiptData = false;
  
  try {
    const parsed = JSON.parse(description);
    if (parsed.issuer && parsed.issue_date && typeof parsed.total === 'number' && Array.isArray(parsed.transactions)) {
      receiptData = parsed;
      isReceiptData = true;
    }
  } catch {
    // Not JSON or not receipt format, keep as text
  }

  const downloadJSON = () => {
    const jsonData = isReceiptData ? JSON.stringify(receiptData, null, 2) : description;
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename.replace(/\.[^/.]+$/, '')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCSV = () => {
    let csvContent = '';
    
    if (isReceiptData && receiptData) {
      // Create table format with each transaction as a row
      const headers = ['Issuer', 'Issue Date', 'Total', 'Service', 'Price'];
      csvContent = headers.join(',') + '\n';
      
      receiptData.transactions.forEach(transaction => {
        const row = [
          `"${receiptData.issuer}"`,
          `"${receiptData.issue_date}"`,
          receiptData.total.toString(),
          `"${transaction.service}"`,
          transaction.price.toString()
        ];
        csvContent += row.join(',') + '\n';
      });
    } else {
      // Simple text export
      csvContent = 'Content\n"' + description.replace(/"/g, '""') + '"';
    }
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename.replace(/\.[^/.]+$/, '')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadXML = () => {
    let xmlContent = '';
    
    if (isReceiptData && receiptData) {
      xmlContent = `<?xml version="1.0" encoding="UTF-8"?>\n<receipt>\n`;
      xmlContent += `  <issuer>${receiptData.issuer}</issuer>\n`;
      xmlContent += `  <issue_date>${receiptData.issue_date}</issue_date>\n`;
      xmlContent += `  <total>${receiptData.total}</total>\n`;
      xmlContent += `  <transactions>\n`;
      
      receiptData.transactions.forEach(transaction => {
        xmlContent += `    <transaction>\n`;
        xmlContent += `      <service>${transaction.service}</service>\n`;
        xmlContent += `      <price>${transaction.price}</price>\n`;
        xmlContent += `    </transaction>\n`;
      });
      
      xmlContent += `  </transactions>\n`;
      xmlContent += `</receipt>`;
    } else {
      xmlContent = `<?xml version="1.0" encoding="UTF-8"?>\n<content>${description}</content>`;
    }
    
    const blob = new Blob([xmlContent], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename.replace(/\.[^/.]+$/, '')}.xml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadExcel = () => {
    // For Excel, we'll create a CSV that Excel can open properly
    let csvContent = '';
    
    if (isReceiptData && receiptData) {
      // Create table format with each transaction as a row
      const headers = ['Issuer', 'Issue Date', 'Total', 'Service', 'Price'];
      csvContent = headers.join('\t') + '\n';
      
      receiptData.transactions.forEach(transaction => {
        const row = [
          receiptData.issuer,
          receiptData.issue_date,
          receiptData.total.toString(),
          transaction.service,
          transaction.price.toString()
        ];
        csvContent += row.join('\t') + '\n';
      });
    } else {
      csvContent = 'Content\n' + description;
    }
    
    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename.replace(/\.[^/.]+$/, '')}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-primary mb-2">
          Analysis Complete!
        </h2>
        <p className="text-foreground/60">
          {isReceiptData ? 'Receipt data structured and ready for download' : "Here's what Gemini AI sees in your image"}
        </p>
      </div>

      {/* Download Buttons */}
      {isReceiptData && (
        <div className="flex flex-wrap justify-center gap-3 mb-6">
          <Button onClick={downloadJSON} className="bg-blue-600 hover:bg-blue-700">
            <FileJson className="w-4 h-4 mr-2" />
            JSON
          </Button>
          <Button onClick={downloadCSV} variant="outline">
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            CSV
          </Button>
          <Button onClick={downloadXML} variant="outline">
            <FileX className="w-4 h-4 mr-2" />
            XML
          </Button>
          <Button onClick={downloadExcel} variant="outline">
            <FileText className="w-4 h-4 mr-2" />
            Excel
          </Button>
        </div>
      )}

      {/* Results */}
      {isReceiptData && receiptData ? (
        <Tabs defaultValue="structured" className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="structured">Structured View</TabsTrigger>
              <TabsTrigger value="raw">Raw JSON</TabsTrigger>
            </TabsList>
            <Button
              variant="outline"
              size="sm"
              onClick={onReset}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Analyze Another
            </Button>
          </div>

          <TabsContent value="structured" className="space-y-6">
            {/* Receipt Summary Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Building className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <p className="text-sm text-foreground/60 mb-1">Issuer</p>
                  <p className="font-medium">{receiptData.issuer}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Calendar className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <p className="text-sm text-foreground/60 mb-1">Date</p>
                  <p className="font-medium">{receiptData.issue_date}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-600" />
                  <p className="text-sm text-foreground/60 mb-1">Total</p>
                  <p className="font-bold text-lg text-green-600">${receiptData.total.toFixed(2)}</p>
                </CardContent>
              </Card>
            </div>

            {/* Transactions Table */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Transactions</CardTitle>
                <p className="text-sm text-foreground/60">File: {filename}</p>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-3 font-medium">Service</th>
                        <th className="text-right p-3 font-medium">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {receiptData.transactions.map((transaction, index) => (
                        <tr key={index} className="border-b hover:bg-muted/50">
                          <td className="p-3">{transaction.service}</td>
                          <td className="p-3 text-right font-mono">${transaction.price.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 font-bold">
                        <td className="p-3">Total</td>
                        <td className="p-3 text-right font-mono">${receiptData.total.toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="raw">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Raw JSON Data</CardTitle>
                <p className="text-sm text-foreground/60">File: {filename}</p>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/30 rounded-lg p-6">
                  <pre className="text-sm overflow-x-auto">
                    {JSON.stringify(receiptData, null, 2)}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      ) : (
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
      )}
    </div>
  );
}