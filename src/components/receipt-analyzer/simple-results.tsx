'use client';

import { Button } from '@/components/ui/button';
import { ArrowLeft, Download } from 'lucide-react';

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
  imageUrl?: string | null;
}

export function SimpleResults({ description, filename, onReset, imageUrl }: SimpleResultsProps) {
  let receiptData: ReceiptData | null = null;
  let isReceiptData = false;

  try {
    const parsed = JSON.parse(description);
    if (parsed.issuer && parsed.issue_date && typeof parsed.total === 'number' && Array.isArray(parsed.transactions)) {
      receiptData = parsed;
      isReceiptData = true;
    }
  } catch {
    // Not JSON or not receipt format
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
    let csvContent = '';

    if (isReceiptData && receiptData) {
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
    <div className="space-y-8">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-code text-xs tracking-widest uppercase text-muted-foreground mb-1">
            Analysis Complete
          </p>
          <p className="font-code text-[11px] text-muted-foreground">
            {filename}
          </p>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Analyze another
        </button>
      </div>

      {isReceiptData && receiptData ? (
        <>
          {/* Receipt metadata */}
          <div className="grid grid-cols-3 gap-px bg-border rounded-md overflow-hidden">
            <div className="bg-background p-4">
              <p className="font-code text-[10px] tracking-wider uppercase text-muted-foreground mb-1">Issuer</p>
              <p className="text-sm font-medium text-primary">{receiptData.issuer}</p>
            </div>
            <div className="bg-background p-4">
              <p className="font-code text-[10px] tracking-wider uppercase text-muted-foreground mb-1">Date</p>
              <p className="text-sm font-medium text-primary">{receiptData.issue_date}</p>
            </div>
            <div className="bg-background p-4">
              <p className="font-code text-[10px] tracking-wider uppercase text-muted-foreground mb-1">Total</p>
              <p className="text-sm font-medium text-primary font-code">${receiptData.total.toFixed(2)}</p>
            </div>
          </div>

          {/* Transactions table */}
          <div className="border rounded-md overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left p-3 font-code text-[10px] tracking-wider uppercase text-muted-foreground font-medium">Service</th>
                  <th className="text-right p-3 font-code text-[10px] tracking-wider uppercase text-muted-foreground font-medium">Price</th>
                </tr>
              </thead>
              <tbody>
                {receiptData.transactions.map((transaction, index) => (
                  <tr key={index} className="border-b last:border-b-0">
                    <td className="p-3 text-sm">{transaction.service}</td>
                    <td className="p-3 text-sm text-right font-code tabular-nums">${transaction.price.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t bg-muted/20">
                  <td className="p-3 text-sm font-medium">Total</td>
                  <td className="p-3 text-sm text-right font-code font-medium tabular-nums">${receiptData.total.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Download row */}
          <div className="flex items-center gap-3">
            <span className="font-code text-[10px] tracking-wider uppercase text-muted-foreground mr-1">Export</span>
            <Button variant="outline" size="sm" onClick={downloadJSON} className="text-xs h-8">
              <Download className="w-3 h-3 mr-1.5" />
              JSON
            </Button>
            <Button variant="outline" size="sm" onClick={downloadCSV} className="text-xs h-8">
              <Download className="w-3 h-3 mr-1.5" />
              CSV
            </Button>
            <Button variant="outline" size="sm" onClick={downloadXML} className="text-xs h-8">
              <Download className="w-3 h-3 mr-1.5" />
              XML
            </Button>
            <Button variant="outline" size="sm" onClick={downloadExcel} className="text-xs h-8">
              <Download className="w-3 h-3 mr-1.5" />
              Excel
            </Button>
          </div>

          {/* Raw JSON (collapsed) */}
          <details className="group">
            <summary className="font-code text-[10px] tracking-wider uppercase text-muted-foreground cursor-pointer hover:text-primary transition-colors select-none">
              Raw JSON
            </summary>
            <div className="mt-3 bg-muted/20 border rounded-md p-4 overflow-x-auto">
              <pre className="font-code text-xs text-muted-foreground leading-relaxed">
                {JSON.stringify(receiptData, null, 2)}
              </pre>
            </div>
          </details>
        </>
      ) : (
        <>
          {/* Plain text result */}
          <div className="border rounded-md p-6">
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
              {description}
            </p>
          </div>

          {imageUrl && (
            <div className="bg-muted/20 rounded-md p-3">
              <img
                src={imageUrl}
                alt="Analyzed receipt"
                className="w-full h-auto max-h-64 object-contain rounded"
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
