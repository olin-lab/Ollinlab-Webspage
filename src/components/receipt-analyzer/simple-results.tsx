'use client';

import { ArrowLeft, Download } from 'lucide-react';

interface SimpleResultsProps {
  description: string;
  filename: string;
  onReset: () => void;
  imageUrl?: string | null;
}

type ParsedData = Record<string, unknown>;

function isItemsArray(val: unknown): val is Record<string, unknown>[] {
  return Array.isArray(val) && val.length > 0 && typeof val[0] === 'object' && val[0] !== null;
}

function formatKey(key: string): string {
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatValue(val: unknown): string {
  if (val === null || val === undefined) return '\u2014';
  if (typeof val === 'number') return val.toString();
  return String(val);
}

function downloadFile(content: string, name: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function SimpleResults({ description, filename, onReset, imageUrl }: SimpleResultsProps) {
  let parsed: ParsedData | null = null;

  try {
    const p = JSON.parse(description);
    if (p && typeof p === 'object' && !Array.isArray(p)) {
      parsed = p as ParsedData;
    }
  } catch {
    // Not valid JSON
  }

  // Separate scalar fields from array fields
  const scalarFields: [string, string][] = [];
  const arrayFields: [string, Record<string, unknown>[]][] = [];

  if (parsed) {
    for (const [key, val] of Object.entries(parsed)) {
      if (isItemsArray(val)) {
        arrayFields.push([key, val]);
      } else if (!Array.isArray(val)) {
        scalarFields.push([key, formatValue(val)]);
      }
    }
  }

  const baseName = filename.replace(/\.[^/.]+$/, '');

  const downloadJSON = () => {
    downloadFile(
      parsed ? JSON.stringify(parsed, null, 2) : description,
      `${baseName}.json`,
      'application/json'
    );
  };

  const downloadCSV = () => {
    if (!parsed) {
      downloadFile(`Content\n"${description.replace(/"/g, '""')}"`, `${baseName}.csv`, 'text/csv');
      return;
    }
    let csv = '';
    // Scalar fields as rows
    csv += 'Field,Value\n';
    scalarFields.forEach(([k, v]) => {
      csv += `"${formatKey(k)}","${v}"\n`;
    });
    // Items as separate table
    arrayFields.forEach(([key, items]) => {
      csv += `\n${formatKey(key)}\n`;
      const cols = Object.keys(items[0]);
      csv += cols.map((c) => `"${formatKey(c)}"`).join(',') + '\n';
      items.forEach((item) => {
        csv += cols.map((c) => `"${formatValue(item[c])}"`).join(',') + '\n';
      });
    });
    downloadFile(csv, `${baseName}.csv`, 'text/csv');
  };

  const downloadXML = () => {
    if (!parsed) {
      downloadFile(`<?xml version="1.0" encoding="UTF-8"?>\n<content>${description}</content>`, `${baseName}.xml`, 'application/xml');
      return;
    }
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<receipt>\n`;
    scalarFields.forEach(([k, v]) => { xml += `  <${k}>${v}</${k}>\n`; });
    arrayFields.forEach(([key, items]) => {
      xml += `  <${key}>\n`;
      items.forEach((item) => {
        xml += `    <item>\n`;
        Object.entries(item).forEach(([k, v]) => { xml += `      <${k}>${formatValue(v)}</${k}>\n`; });
        xml += `    </item>\n`;
      });
      xml += `  </${key}>\n`;
    });
    xml += `</receipt>`;
    downloadFile(xml, `${baseName}.xml`, 'application/xml');
  };

  const downloadExcel = () => {
    if (!parsed) {
      downloadFile(`Content\n${description}`, `${baseName}.xls`, 'application/vnd.ms-excel');
      return;
    }
    let tsv = 'Field\tValue\n';
    scalarFields.forEach(([k, v]) => { tsv += `${formatKey(k)}\t${v}\n`; });
    arrayFields.forEach(([key, items]) => {
      tsv += `\n${formatKey(key)}\n`;
      const cols = Object.keys(items[0]);
      tsv += cols.map(formatKey).join('\t') + '\n';
      items.forEach((item) => {
        tsv += cols.map((c) => formatValue(item[c])).join('\t') + '\n';
      });
    });
    downloadFile(tsv, `${baseName}.xls`, 'application/vnd.ms-excel');
  };

  const exportFormats = [
    { label: 'JSON', fn: downloadJSON },
    { label: 'CSV', fn: downloadCSV },
    { label: 'XML', fn: downloadXML },
    { label: 'Excel', fn: downloadExcel },
  ];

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

      {parsed ? (
        <>
          {/* Split layout: image left, data right */}
          <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-8 items-start">
            {/* Receipt image */}
            {imageUrl && (
              <div className="rounded-md border border-border overflow-hidden bg-muted/20 flex items-center justify-center p-4 md:sticky md:top-20">
                <img
                  src={imageUrl}
                  alt="Analyzed receipt"
                  className="w-auto h-auto max-h-[32rem] object-contain rounded"
                />
              </div>
            )}

            {/* Extracted data */}
            <div className="space-y-6">
              {/* Scalar fields as metadata grid */}
              {scalarFields.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-px bg-border rounded-md overflow-hidden">
                  {scalarFields.map(([key, value]) => (
                    <div key={key} className="bg-background p-4">
                      <p className="font-code text-[10px] tracking-wider uppercase text-muted-foreground mb-1">
                        {formatKey(key)}
                      </p>
                      <p className="text-sm font-medium text-primary break-words">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Array fields as tables */}
              {arrayFields.map(([key, items]) => {
                const columns = Object.keys(items[0]);
                return (
                  <div key={key}>
                    <p className="font-code text-[10px] tracking-wider uppercase text-muted-foreground mb-2">
                      {formatKey(key)}
                    </p>
                    <div className="border rounded-md overflow-hidden">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b bg-muted/30">
                            {columns.map((col) => (
                              <th
                                key={col}
                                className={`p-3 font-code text-[10px] tracking-wider uppercase text-muted-foreground font-medium ${
                                  typeof items[0][col] === 'number' ? 'text-right' : 'text-left'
                                }`}
                              >
                                {formatKey(col)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((item, i) => (
                            <tr key={i} className="border-b last:border-b-0">
                              {columns.map((col) => (
                                <td
                                  key={col}
                                  className={`p-3 text-sm ${
                                    typeof item[col] === 'number'
                                      ? 'text-right font-code tabular-nums'
                                      : ''
                                  }`}
                                >
                                  {formatValue(item[col])}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Export row */}
          <div className="flex items-center gap-3">
            <span className="font-code text-[10px] tracking-wider uppercase text-muted-foreground mr-1">Export</span>
            {exportFormats.map(({ label, fn }) => (
              <button
                key={label}
                onClick={fn}
                className="inline-flex items-center gap-1.5 font-code text-xs px-3 py-1.5 rounded-md border border-border text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors"
              >
                <Download className="w-3 h-3" />
                {label}
              </button>
            ))}
          </div>

          {/* Raw JSON */}
          <details className="group">
            <summary className="font-code text-[10px] tracking-wider uppercase text-muted-foreground cursor-pointer hover:text-primary transition-colors select-none">
              Raw JSON
            </summary>
            <div className="mt-3 bg-muted/20 border rounded-md p-4 overflow-x-auto">
              <pre className="font-code text-xs text-muted-foreground leading-relaxed">
                {JSON.stringify(parsed, null, 2)}
              </pre>
            </div>
          </details>
        </>
      ) : (
        <>
          {/* Non-JSON result */}
          <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-8 items-start">
            {imageUrl && (
              <div className="rounded-md border border-border overflow-hidden bg-muted/20 flex items-center justify-center p-4">
                <img
                  src={imageUrl}
                  alt="Analyzed receipt"
                  className="w-auto h-auto max-h-[32rem] object-contain rounded"
                />
              </div>
            )}
            <div className="border rounded-md p-6">
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {description}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
