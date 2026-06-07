'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

export type Lang = 'en' | 'es';

const translations = {
  // Nav
  'nav.home': { en: 'Home', es: 'Inicio' },
  'nav.whoWeAre': { en: 'Who We Are', es: 'Quiénes Somos' },
  'nav.whatWeDo': { en: 'What We Do', es: 'Qué Hacemos' },
  'nav.showcase': { en: 'Showcase', es: 'Showcase' },
  'nav.receiptAnalyzer': { en: 'Receipt Analyzer', es: 'Analizador de Recibos' },
  'nav.scripts': { en: 'Scripts', es: 'Scripts' },
  'nav.contact': { en: 'Contact', es: 'Contacto' },

  // Showcase page
  'showcase.eyebrow': { en: 'Live demos', es: 'Demos en vivo' },
  'showcase.title': { en: 'Showcase', es: 'Showcase' },
  'showcase.subtitle': {
    en: 'Working examples of our AI systems.',
    es: 'Ejemplos funcionales de nuestros sistemas de IA.',
  },
  'showcase.receipt.title': { en: 'Receipt Analyzer', es: 'Analizador de Recibos' },
  'showcase.receipt.desc': {
    en: 'Upload a receipt image. The system extracts line items, totals, and metadata into structured, downloadable data.',
    es: 'Sube una imagen de recibo. El sistema extrae conceptos, totales y metadatos en datos estructurados y descargables.',
  },
  'showcase.scripts.title': { en: 'Script Breakdown', es: 'Desglose de Guion' },
  'showcase.scripts.desc': {
    en: 'A production report parsed by AI into scenes, characters, departments, and props. Searchable and structured.',
    es: 'Un reporte de produccion analizado por IA en escenas, personajes, departamentos y utileria. Buscable y estructurado.',
  },

  // Hero
  'hero.eyebrow': { en: 'Deterministic AI for business', es: 'IA determinista para negocios' },
  'hero.title': { en: 'Deterministic AI systems, built for businesses.', es: 'Sistemas de IA determinista, hechos para negocios.' },
  'hero.subtitle': {
    en: 'Consistent, auditable results that follow your business rules. No guesswork, just reliable automation.',
    es: 'Resultados consistentes y auditables que siguen las reglas de tu negocio. Sin conjeturas, solo automatización confiable.',
  },
  'hero.cta': { en: 'Get a Free Diagnosis', es: 'Diagnóstico Gratuito' },
  'hero.link': { en: 'See how we work', es: 'Conoce cómo trabajamos' },

  // About
  'about.title': { en: 'Who We Are', es: 'Quiénes Somos' },
  'about.description': {
    en: 'Applied mathematicians who build software. We combine formal methodology in statistical modeling, AI systems, and financial risk with production-ready engineering to deliver automation that follows your business rules.',
    es: 'Matemáticos aplicados que construyen software. Combinamos metodología formal en modelado estadístico, sistemas de IA y riesgo financiero con ingeniería lista para producción, entregando automatización que sigue las reglas de tu negocio.',
  },
  // Disciplines
  'disc.math.title': { en: 'Applied Mathematics', es: 'Matemáticas Aplicadas' },
  'disc.math.desc': {
    en: 'Modeling, optimization, and statistical analysis to design systems grounded in rigorous methodology.',
    es: 'Modelado, optimización y análisis estadístico para diseñar sistemas con metodología rigurosa.',
  },
  'disc.finance.title': { en: 'Finance & Risk', es: 'Finanzas y Riesgo' },
  'disc.finance.desc': {
    en: 'Experience in monetary policy, commercial risk, and regulatory compliance at major financial institutions.',
    es: 'Experiencia en política monetaria, riesgo comercial y cumplimiento regulatorio en instituciones financieras.',
  },
  'disc.ai.title': { en: 'Artificial Intelligence', es: 'Inteligencia Artificial' },
  'disc.ai.desc': {
    en: 'Deterministic AI pipelines, NLP, computer vision, and custom model development for real business problems.',
    es: 'Pipelines de IA determinista, NLP, visión por computadora y desarrollo de modelos para problemas reales de negocio.',
  },
  'disc.eng.title': { en: 'Software Engineering', es: 'Ingeniería de Software' },
  'disc.eng.desc': {
    en: 'Full-stack development, API design, and production-grade infrastructure built for reliability and scale.',
    es: 'Desarrollo full-stack, diseño de APIs e infraestructura de producción construida para confiabilidad y escala.',
  },
  'disc.arch.title': { en: 'Systems Architecture', es: 'Arquitectura de Sistemas' },
  'disc.arch.desc': {
    en: 'End-to-end system design, from data pipelines to deployment, engineered for auditability and performance.',
    es: 'Diseño de sistemas de punta a punta, desde pipelines de datos hasta despliegue, con auditabilidad y rendimiento.',
  },
  'disc.auto.title': { en: 'Process Automation', es: 'Automatización de Procesos' },
  'disc.auto.desc': {
    en: 'Identifying bottlenecks and replacing manual, repetitive work with intelligent, rule-based automation.',
    es: 'Identificar cuellos de botella y reemplazar trabajo manual y repetitivo con automatización inteligente basada en reglas.',
  },

  // Contact
  'contact.title': { en: "Let's Talk About Your Business", es: 'Hablemos de Tu Negocio' },
  'contact.subtitle': {
    en: "Tell us about a process that's costing you time or money. We'll send you a diagnosis, not a quote.",
    es: 'Cuéntanos sobre un proceso que te está costando tiempo o dinero. Te enviamos un diagnóstico, no una cotización.',
  },

  // Footer
  'footer.rights': { en: 'All rights reserved.', es: 'Todos los derechos reservados.' },

  // Animation — Open
  'anim.today': { en: 'Today', es: 'Hoy' },
  'anim.open.l1': { en: 'Manual input.', es: 'Entrada manual.' },
  'anim.open.l2': { en: 'Manual checks.', es: 'Revisión manual.' },
  'anim.open.l3': { en: 'Manual everything.', es: 'Todo manual.' },
  'anim.open.sub': { en: "Your team works. But the work doesn't scale.", es: 'Tu equipo trabaja. Pero el trabajo no escala.' },
  'anim.card.process': { en: 'Process invoice', es: 'Procesar factura' },
  'anim.card.verify': { en: 'Verify supplier', es: 'Verificar proveedor' },
  'anim.card.match': { en: 'Match PO lines', es: 'Cruzar líneas OC' },
  'anim.card.flag': { en: 'Flag exceptions', es: 'Marcar excepciones' },
  'anim.card.route': { en: 'Route approval', es: 'Ruta de aprobación' },
  'anim.manual': { en: 'manual', es: 'manual' },

  // Animation — Overload
  'anim.overload.eyebrow': { en: 'Volume arrives', es: 'Llega el volumen' },
  'anim.overload.title1': { en: 'The manual process ', es: 'El proceso manual ' },
  'anim.overload.title2': { en: 'soon becomes chaotic.', es: 'pronto se vuelve caótico.' },
  'anim.overload.tasks': { en: 'tasks pending', es: 'tareas pendientes' },
  'anim.overload.growing': { en: '↑ growing · every minute', es: '↑ creciendo · cada minuto' },
  'anim.overload.labels': {
    en: ['Invoice received', 'Client request', 'Pending approval', 'Validate data'],
    es: ['Factura recibida', 'Solicitud de cliente', 'Aprobación pendiente', 'Validar datos'],
  },

  // Animation — Map
  'anim.map.eyebrow': { en: '01 — Map', es: '01 — Mapear' },
  'anim.map.title1': { en: 'Your team', es: 'Tu equipo' },
  'anim.map.title2': { en: 'describes it.', es: 'lo describe.' },
  'anim.map.sub': {
    en: 'We sit with the people who do the work and document every step, dependency, and workaround.',
    es: 'Nos sentamos con las personas que hacen el trabajo y documentamos cada paso, dependencia y solución alternativa.',
  },
  'anim.map.quotes': {
    en: [
      '"I check three systems to find one number"',
      '"approval is a reply-all saying OK"',
    ],
    es: [
      '"Reviso tres sistemas para encontrar un número"',
      '"la aprobación es un responder-a-todos diciendo OK"',
    ],
  },

  // Animation — Optimize
  'anim.opt.eyebrow': { en: '02 — Optimize', es: '02 — Optimizar' },
  'anim.opt.title1': { en: 'Machines handle volume.', es: 'Las máquinas manejan el volumen.' },
  'anim.opt.title2': { en: 'People handle exceptions.', es: 'Las personas manejan excepciones.' },
  'anim.opt.sub': {
    en: 'We find bottlenecks, manual validations, approvals over WhatsApp. We decide what the system takes over.',
    es: 'Encontramos cuellos de botella, validaciones manuales, aprobaciones por WhatsApp. Decidimos qué asume el sistema.',
  },
  'anim.opt.system': { en: 'System', es: 'Sistema' },
  'anim.opt.errorProne': { en: 'error-prone input', es: 'entrada propensa a error' },

  // Animation — Build
  'anim.build.eyebrow': { en: '03 — Build', es: '03 — Construir' },
  'anim.build.title1': { en: 'The system', es: 'El sistema' },
  'anim.build.title2': { en: 'runs itself.', es: 'corre solo.' },
  'anim.build.sub': {
    en: 'Deterministic pipelines that parse, extract, and validate,',
    es: 'Pipelines deterministas que analizan, extraen y validan,',
  },
  'anim.build.status': { en: 'system.online', es: 'sistema.en_línea' },
  'anim.build.tools': { en: 'throughput · continuous', es: 'rendimiento · continuo' },

  // Animation — Scale
  'anim.scale.before': { en: 'Before · manual', es: 'Antes · manual' },
  'anim.scale.after': { en: 'After · system', es: 'Después · sistema' },
  'anim.scale.minDoc': { en: 'minutes / document', es: 'minutos / documento' },
  'anim.scale.secDoc': { en: 'seconds / document', es: 'segundos / documento' },
  'anim.scale.sub': {
    en: 'Your people do higher-value work. The system handles the rest.',
    es: 'Tu equipo hace trabajo de mayor valor. El sistema se encarga del resto.',
  },

  // Animation — End
  'anim.end.eyebrow': { en: 'Map · Optimize · Automate', es: 'Mapear · Optimizar · Automatizar' },
  'anim.end.sub': { en: 'We help scale your business.', es: 'Te ayudamos a escalar tu negocio.' },
} as const;

type TranslationKey = keyof typeof translations;

type LangCtx = {
  lang: Lang;
  toggle: () => void;
  t: (key: TranslationKey) => string;
  ta: (key: TranslationKey) => string[];
};

const I18nContext = createContext<LangCtx>({
  lang: 'en',
  toggle: () => {},
  t: (key) => (translations[key] as { en: string }).en,
  ta: (key) => (translations[key] as unknown as { en: string[] }).en,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const toggle = useCallback(() => setLang((l) => (l === 'en' ? 'es' : 'en')), []);
  const t = useCallback(
    (key: TranslationKey) => {
      const entry = translations[key];
      return (entry as Record<Lang, string>)[lang] ?? key;
    },
    [lang]
  );
  const ta = useCallback(
    (key: TranslationKey) => {
      const entry = translations[key];
      return (entry as unknown as Record<Lang, string[]>)[lang] ?? [];
    },
    [lang]
  );

  return <I18nContext.Provider value={{ lang, toggle, t, ta }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
