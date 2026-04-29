import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { ArrowDown } from 'lucide-react';
import { Reveal } from '@/components/ui/reveal';

type DataTable = {
  name: string;
  headers: string[];
  rows: string[][];
};

const useCases = [
  {
    title: 'Automated Due Diligence',
    description: 'Cross-reference public records, credit bureaus, and tax databases in minutes instead of days.',
    image: '/images/usecase-duediligence.png',
    imageAlt: 'SAT constancia, credit bureau report, and public records certificate',
    mobilePreview: [
      ['RFC', 'APA-190823-KL5'],
      ['Score de Crédito', '782 — Bajo Riesgo'],
      ['Demandas', '0 registros ✓'],
      ['Estatus SAT', '✓ Activo'],
    ],
    tables: [
      {
        name: 'sat_constancia',
        headers: ['Field', 'Value'],
        rows: [
          ['RFC', 'APA-190823-KL5'],
          ['Razón Social', 'Agricola del Pacífico S.A. de C.V.'],
          ['Tipo de Persona', 'Moral'],
          ['Régimen Fiscal', 'Actividades Agrícolas, Ganaderas'],
          ['Estatus', '✓ Activo'],
          ['Inicio de Operaciones', '23 de agosto de 2019'],
        ],
      },
      {
        name: 'buro_credito',
        headers: ['Concept', 'Value'],
        rows: [
          ['Score de Crédito', '782 — Bajo Riesgo'],
          ['Antigüedad Crediticia', '5 años 7 meses'],
          ['Créditos Vigentes', '4'],
          ['Pagos Atrasados (30+ días)', '0'],
          ['Incumplimientos', '0'],
          ['Cuentas en Cobranza', '0'],
        ],
      },
      {
        name: 'registro_publico',
        headers: ['Concept', 'Result', 'Status'],
        rows: [
          ['Demandas Civiles', '0 registros', '✓ Limpio'],
          ['Demandas Mercantiles', '0 registros', '✓ Limpio'],
          ['Gravámenes', '0 registros', '✓ Limpio'],
          ['Embargos', '0 registros', '✓ Limpio'],
          ['Antecedentes Penales', 'Sin registro', '✓ Limpio'],
          ['Lista OFAC (SDN)', 'No listado', '✓ Limpio'],
          ['Quiebras/Concursos', '0 registros', '✓ Limpio'],
        ],
      },
    ] as DataTable[],
  },
  {
    title: 'Invoice & Document Processing',
    description: 'Extract and validate data from invoices following your business rules.',
    image: '/images/usecase-invoice.png',
    imageAlt: 'Sample invoice document',
    mobilePreview: [
      ['Invoice #', 'F-2024-0847'],
      ['Issuer', 'Distribuidora del Norte'],
      ['Line items', '6 extracted'],
      ['Total MXN', '$264,843.00'],
    ],
    tables: [
      {
        name: 'invoice_header',
        headers: ['Field', 'Value'],
        rows: [
          ['Invoice #', 'F-2024-0847'],
          ['Issuer', 'Distribuidora del Norte S.A. de C.V.'],
          ['RFC', 'DNO-150312-AB9'],
          ['Bill To', 'Agricola del Pacífico S.A. de C.V.'],
          ['Issue Date', 'Mar 15, 2024'],
          ['Due Date', 'Apr 14, 2024'],
          ['Payment', 'Electronic transfer'],
        ],
      },
      {
        name: 'line_items',
        headers: ['Description', 'Qty', 'Unit Price', 'Amount'],
        rows: [
          ['Fertilizante orgánico 50kg', '120', '$345.00', '$41,400.00'],
          ['Semilla de tomate certificada', '80', '$890.00', '$71,200.00'],
          ['Sistema de riego por goteo', '3', '$18,500.00', '$55,500.00'],
          ['Contenedor refrigerado 20ft', '1', '$12,800.00', '$12,800.00'],
          ['Flete Monterrey-Culiacán', '2', '$8,450.00', '$16,900.00'],
          ['Malla sombra 50% (rollo 100m)', '15', '$2,200.00', '$33,000.00'],
        ],
      },
      {
        name: 'totals',
        headers: ['Concept', 'Amount'],
        rows: [
          ['Subtotal', '$230,800.00'],
          ['IVA (16%)', '$36,928.00'],
          ['ISR Retention', '-$2,885.00'],
          ['Total MXN', '$264,843.00'],
        ],
      },
    ] as DataTable[],
  },
  {
    title: 'Contract & Compliance Analysis',
    description: 'Identify key clauses, obligations, and risk factors across legal documents.',
    image: '/images/usecase-contract.png',
    imageAlt: 'Sample service contract document',
    mobilePreview: [
      ['Parties', '2 identified'],
      ['Investment', '$430,000 + IVA'],
      ['Key clauses', '5 analyzed'],
      ['Confidentiality', '⚠ Review needed'],
    ],
    tables: [
      {
        name: 'contract_parties',
        headers: ['Role', 'Entity', 'RFC', 'Legal Rep'],
        rows: [
          ['Provider', 'Olin Technologies S.A. de C.V.', 'OTE-210601-MN3', 'Daniel Gutierrez Luna'],
          ['Client', 'Agricola del Pacífico S.A. de C.V.', 'APA-190823-KL5', 'Roberto Mendez Aguilar'],
        ],
      },
      {
        name: 'financial_terms',
        headers: ['Concept', 'Amount', 'Type'],
        rows: [
          ['System development', '$385,000.00', 'One-time'],
          ['Monthly license', '$18,500.00/mo', 'Recurring'],
          ['Team training', '$45,000.00', 'One-time'],
          ['Maintenance (optional)', '$12,000.00/mo', 'On demand'],
          ['Initial investment', '$430,000.00 + IVA', 'Total'],
        ],
      },
      {
        name: 'key_clauses',
        headers: ['Clause', 'Detail', 'Flag'],
        rows: [
          ['Scope', 'AI system for due diligence automation', '✓ OK'],
          ['Term', '12 months, auto-renewable', '✓ OK'],
          ['Implementation', '8 weeks from start', '✓ OK'],
          ['Confidentiality', '3 years post-termination', '⚠ Review'],
          ['Jurisdiction', 'Monterrey, N.L., México', '✓ OK'],
        ],
      },
    ] as DataTable[],
  },
];

export function UseCasesSection() {
  return (
    <section id="use-cases" className="max-sm:py-10 py-16 md:py-24 bg-muted/50">
      <div className="container mx-auto px-4">
        <Reveal className="text-center max-sm:mb-6 mb-12 md:mb-16">
          <h2 className="font-headline text-section-heading font-bold text-primary max-sm:mb-2 mb-4">
            What We Do
          </h2>
          <p className="text-lg max-sm:text-base text-foreground/80 max-w-[60ch] mx-auto leading-relaxed">
            We map your processes, identify what should be automated, and build AI systems that follow your business rules. Every output is consistent, verifiable, and fully auditable.
          </p>
        </Reveal>

        {/* Mobile view */}
        <div className="sm:hidden space-y-6">
          {useCases.map((useCase, index) => (
            <Reveal key={index} delay={index * 100}>
            <div className="bg-card rounded-xl shadow-lg overflow-hidden">
              {/* Document thumbnail + title */}
              <div className="flex items-center gap-3 p-4 pb-3">
                <Image
                  src={useCase.image}
                  alt={useCase.imageAlt}
                  width={64}
                  height={48}
                  className="rounded-md shadow-sm object-cover flex-shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-headline text-base font-bold text-primary leading-tight">{useCase.title}</h3>
                  <p className="text-xs text-foreground/60 mt-0.5 line-clamp-2">{useCase.description}</p>
                </div>
              </div>

              {/* Arrow indicating transformation */}
              <div className="flex items-center justify-center py-1">
                <div className="flex items-center gap-2 text-xs text-foreground/40 font-medium">
                  <div className="h-px w-8 bg-border" />
                  <ArrowDown className="h-3.5 w-3.5 text-primary/50" />
                  <span className="text-primary/60 uppercase tracking-wider">Structured output</span>
                  <div className="h-px w-8 bg-border" />
                </div>
              </div>

              {/* Compact output preview */}
              <div className="px-4 pb-4 pt-1">
                <div className="rounded-lg border border-border/50 overflow-hidden">
                  {useCase.mobilePreview.map((row, rIndex) => (
                    <div
                      key={rIndex}
                      className={`flex justify-between items-baseline px-3 py-2 text-xs ${rIndex % 2 === 0 ? 'bg-muted/30' : 'bg-card'} ${rIndex < useCase.mobilePreview.length - 1 ? 'border-b border-border/30' : ''}`}
                    >
                      <span className="text-foreground/50 font-medium">{row[0]}</span>
                      <span className="text-foreground/90 font-semibold text-right ml-3">{row[1]}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-foreground/30 mt-1.5 text-center">
                  + {useCase.tables.reduce((acc, t) => acc + t.rows.length, 0) - useCase.mobilePreview.length} more fields extracted
                </p>
              </div>
            </div>
            </Reveal>
          ))}
        </div>

        {/* Desktop view */}
        <div className="hidden sm:grid grid-cols-1 gap-y-12">
          {useCases.map((useCase, index) => (
            <Reveal key={index} delay={index * 100}>
            <div className="bg-card p-6 rounded-xl shadow-xl flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
              <div className="mb-6">
                <h3 className="font-headline text-2xl text-primary">{useCase.title}</h3>
                <p className="text-sm text-foreground/70 mt-1">{useCase.description}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 flex-grow">
                <Card className="flex flex-col border-border/70">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg font-semibold text-primary/90">Input Document</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow flex flex-col items-center justify-center p-4">
                    <Image
                      src={useCase.image}
                      alt={useCase.imageAlt}
                      width={500}
                      height={350}
                      className="rounded-lg shadow-md mb-3 object-contain w-full"
                    />
                  </CardContent>
                </Card>

                <Card className="flex flex-col border-border/70">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg font-semibold text-primary/90">Structured Output</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow p-4 space-y-4">
                    {useCase.tables.map((table, tIndex) => (
                      <div key={tIndex}>
                        <p className="text-xs font-mono text-foreground/50 mb-1">{table.name}</p>
                        <div className="overflow-auto rounded-lg border border-border/50">
                          <table className="w-full text-sm tabular-nums">
                            <thead>
                              <tr className="bg-primary text-primary-foreground">
                                {table.headers.map((header, i) => (
                                  <th key={i} className="px-3 py-1.5 text-left font-medium text-xs whitespace-nowrap">
                                    {header}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {table.rows.map((row, rowIndex) => (
                                <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-muted/30' : 'bg-card'}>
                                  {row.map((cell, cellIndex) => (
                                    <td key={cellIndex} className="px-3 py-1.5 text-xs text-foreground/80 whitespace-nowrap">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="max-sm:mt-10 mt-16 md:mt-20 text-center">
          <p className="font-headline text-section-heading font-bold text-primary">
            Have a process that's costing you time or money?
          </p>
          <p className="text-lg text-foreground/80 mt-4 max-w-3xl mx-auto">
            Our technology adapts to any industry. We automate the repetitive work so your team can focus on what actually requires human judgment and expertise.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
