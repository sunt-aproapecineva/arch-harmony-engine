import { START_EXERCISE_TEMPLATES } from './exerciseData.start';

export interface QuizQuestionItem {
  id: string;
  text: string;
  type: 'scale5' | 'yesno';
}

export interface ChecklistItem {
  id: string;
  label: string;
}

/** Răspuns deja dat de elev într-un exercițiu: un câmp text sau coloane dintr-un tabel. */
export interface ExerciseSource {
  exerciseId: string;
  fieldId: string;
  // Pentru tabele: coloanele citite din fiecare rând, unite cu „ — ”.
  columns?: string[];
}

export interface FormField {
  id: string;
  type: 'info' | 'textarea' | 'input' | 'dynamic-table' | 'checkboxes';
  label?: string;
  placeholder?: string;
  text?: string;
  columns?: string[];
  // Denumiri vechi ale coloanelor, pentru răspunsurile salvate înainte de redenumire.
  columnAliases?: Record<string, string[]>;
  // Exemple afișate permanent pe telefon și ca placeholder pe ecran lat.
  columnHints?: Record<string, string>;
  addLabel?: string;
  // Coloane cu răspuns la alegere: pe telefon apar ca butoane, valoarea salvată rămâne text.
  columnOptions?: Record<string, string[]>;
  options?: string[];
  // Variante preluate din răspunsurile anterioare ale elevului; alegerea se salvează ca text.
  sources?: ExerciseSource[];
  columnSources?: Record<string, ExerciseSource[]>;
  // Coloane care nu condiționează finalizarea exercițiului.
  optionalColumns?: string[];
  // Propoziție asamblată din alegeri; rămâne editabilă ca text obișnuit.
  compose?: { template: string; parts: { key: string; label: string; sources: ExerciseSource[] }[] };
}

/** Citește o celulă fără să piardă valorile salvate sub denumirea veche a coloanei. */
export function readExerciseTableCell(
  row: Record<string, unknown>,
  column: string,
  columnAliases?: Record<string, string[]>,
): unknown {
  if (Object.prototype.hasOwnProperty.call(row, column)) return row[column];
  for (const alias of columnAliases?.[column] ?? []) {
    if (Object.prototype.hasOwnProperty.call(row, alias)) return row[alias];
  }
  return undefined;
}

export interface MCQOption {
  label: string;
  correct: boolean;
  explanation?: string;
}

export interface MCQSituation {
  id: string;
  title?: string;
  text: string;
  options: MCQOption[];
}

export interface DMExampleRow {
  role: string;
  alone: string[];
  manager: string[];
  ceo: string[];
}

export interface ExerciseTemplate {
  exerciseId: string;
  type: 'checklist' | 'form-fields' | 'quiz' | 'text-input' | 'rating-grid' | 'dynamic-table'
      | 'activity-audit' | 'bottleneck-map' | 'absence-test' | 'diagnostic-grid'
      | 'partnership-diagnostic'
      | 'foundation-manifest' | 'quality-checklist' | 'team-feedback-report' | 'manifest-preview'
      | 'quiz-mcq' | 'function-roles' | 'miro-org' | 'decision-matrix';
  title: string;
  instructions: string;
  items?: ChecklistItem[];
  fields?: FormField[];
  questions?: QuizQuestionItem[];
  // quiz-mcq
  situations?: MCQSituation[];
  scoringTiers?: { min: number; max: number; label: string; tone: 'good' | 'ok' | 'bad' }[];
  // miro-org
  miroTemplateUrl?: string;
  colorLegend?: { color: string; name: string; meaning: string; action: string }[];
  // decision-matrix
  dmExample?: DMExampleRow[];
  dmRolesCount?: number;
  dmReflection?: { id: string; label: string; placeholder?: string }[];
  // function-roles
  functionOptions?: { value: string; label: string; sampleProduct: string }[];
}

const BUSINESS_EXERCISE_TEMPLATES: ExerciseTemplate[] = [
  // e-0-1: Auditul Activităților → activity-audit
  {
    exerciseId: 'e-0-1',
    type: 'activity-audit',
    title: 'Auditul Activităților Tale',
    instructions:
      'Scrie TOT ce faci în mod obișnuit în firma ta. Estimează % din timp și clasifică fiecare activitate: S (Specialist), D (Director) sau P (Proprietar). Totalul trebuie să fie 100%.',
  },

  // e-0-2: Harta Gâturilor de Sticlă → bottleneck-map
  {
    exerciseId: 'e-0-2',
    type: 'bottleneck-map',
    title: 'Harta Gâturilor de Sticlă',
    instructions:
      'Listează toate deciziile și situațiile din ultima săptămână care au ajuns la tine. Oricât de mici. Oricât de banale. Răspunde: chiar trebuia să fii tu implicat?',
  },

  // e-0-3: Testul de Absență → absence-test
  {
    exerciseId: 'e-0-3',
    type: 'absence-test',
    title: 'Testul de Absență',
    instructions:
      'Dacă ai pleca mâine 2 zile și nu ai răspunde la niciun mesaj — ce s-ar întâmpla? Scrie TOATE scenariile care îți vin în cap. Nu le filtra.',
  },

  // e-0-4: Diagnosticul Complet (50 întrebări) → diagnostic-grid
  {
    exerciseId: 'e-0-4',
    type: 'diagnostic-grid',
    title: 'Diagnosticul Complet · 50 de Întrebări',
    instructions:
      '50 de întrebări pe 6 dimensiuni ale sistematizării. Scala 1–5. Fii sincer — răspunsurile incomode sunt cele mai valoroase. Nu cum vrei să fie — cum e acum.',
  },

  // e-0-5: Diagnosticul Parteneriatului → partnership-diagnostic
  {
    exerciseId: 'e-0-5',
    type: 'partnership-diagnostic',
    title: 'Diagnosticul Parteneriatului',
    instructions:
      'Dacă ești singur în afacere, poți sări acest exercițiu. Dacă ai un partener — acesta e exercițiul cel mai important din Etapa 0.',
  },

  // e-1-1: Lista Rolului Tău → form-fields
  {
    exerciseId: 'e-1-1',
    type: 'form-fields',
    title: 'Lista Rolului Tău',
    instructions:
      'Completează minim 15 activități în fiecare coloană. Bazează-te pe datele din Auditul de Timp.',
    fields: [
      {
        id: 'lr_info',
        type: 'info',
        text: 'Completează minim 15 activități în fiecare coloană. Bazează-te pe datele din Auditul de Timp.',
      },
      {
        id: 'lr_a',
        type: 'textarea',
        label: 'Coloana A: Ce faci TU acum (minim 15 activități, una per rând)',
        placeholder: '1. Aprob fiecare factură\n2. Răspund la emailuri clienți\n3. ...',
      },
      {
        id: 'lr_b',
        type: 'textarea',
        label: 'Coloana B: Ce NU mai faci TU (minim 15 activități cu persoana responsabilă și termenul)',
        placeholder: '1. Aprobarea facturilor → Maria → din 01.06\n2. ...',
      },
    ],
  },

  // e-1-2: Manifestul Fundației → form-fields
  {
    exerciseId: 'e-1-2',
    type: 'form-fields',
    title: 'Manifestul Fundației',
    instructions:
      'Completează toate cele 4 secțiuni. Documentul final va fi imprimat și pus pe peretele biroului.',
    fields: [
      {
        id: 'mf_misiune',
        type: 'textarea',
        label: 'Misiunea companiei',
        placeholder: 'De ce există compania ta? (max 2 propoziții, înțelese de oricine)',
      },
      {
        id: 'mf_viziune',
        type: 'textarea',
        label: 'Viziunea la 3 ani (cu cifre reale)',
        placeholder: 'În [an], compania [Nume] va atinge [CA], cu [X] angajați, servind [piețe]...',
      },
      {
        id: 'mf_valori',
        type: 'textarea',
        label: 'Cele 5 valori cu comportamentele asociate',
        placeholder:
          '1. [Valoare]: Comportament care o respectă: ... / Care o încalcă: ...\n2. ...',
      },
      {
        id: 'mf_rol',
        type: 'textarea',
        label: 'Rolul tău rescris (ce faci și ce NU mai faci)',
        placeholder: 'Fac: strategie, decizii mari, parteneri cheie...\nNU mai fac: ...',
      },
    ],
  },

  // e-2-1..e-2-5 → definite mai jos cu noile tipuri (function-roles, quiz-mcq, miro-org, decision-matrix)

  // e-3-1: Inventarul Proceselor → checklist
  {
    exerciseId: 'e-3-1',
    type: 'checklist',
    title: 'Inventarul Proceselor',
    instructions:
      'Listează toate procesele firmei (de obicei 20–40). Le scorezi pe 2 axe: impact financiar și frecvență. Tai tot ce nu e în top.',
    items: [
      { id: 'ip1', label: 'Am listat toate procesele repetitive din firmă (minim 20)' },
      { id: 'ip2', label: 'Am scorat fiecare proces pe impact financiar (1–5)' },
      { id: 'ip3', label: 'Am scorat fiecare proces pe frecvență (1–5)' },
      { id: 'ip4', label: 'Am calculat scorul total (impact × frecvență)' },
      { id: 'ip5', label: 'Am selectat Top 5–7 procese de documentat' },
      { id: 'ip6', label: 'Am eliminat din listă tot ce nu e în top' },
    ],
  },

  // e-3-2: Cartografierea unui Proces Real → form-fields
  {
    exerciseId: 'e-3-2',
    type: 'form-fields',
    title: 'Cartografierea unui Proces Real',
    instructions:
      'Alege 1 proces din top 5. Desenează-l cu pașii REALI — cine face ce, cu ce documente intră, ce documente ies.',
    fields: [
      {
        id: 'cp_proces',
        type: 'input',
        label: 'Numele procesului ales',
        placeholder: 'Ex: Procesul de vânzare B2B',
      },
      {
        id: 'cp_input',
        type: 'textarea',
        label: 'Ce intră în proces (input)',
        placeholder: 'Ex: Cerere client, email/telefon...',
      },
      {
        id: 'cp_pasi',
        type: 'textarea',
        label: 'Pașii reali ai procesului (cine face ce)',
        placeholder: '1. Client trimite cerere → primit de Andrei\n2. Andrei contactează clientul în max 2h\n3. ...',
      },
      {
        id: 'cp_output',
        type: 'textarea',
        label: 'Ce iese din proces (output)',
        placeholder: 'Ex: Contract semnat, factură proformă...',
      },
      {
        id: 'cp_blocaje',
        type: 'textarea',
        label: 'Unde trece OBLIGATORIU prin tine și de ce',
        placeholder: 'Ex: Aprobarea discount-ului peste 10% — trece prin mine...',
      },
    ],
  },

  // e-3-3: Documentezi 2 Procese → form-fields
  {
    exerciseId: 'e-3-3',
    type: 'form-fields',
    title: 'Documentezi 2 Procese Pas cu Pas',
    instructions:
      'Metodă recomandată: filmezi cu telefonul în timp ce execuți, apoi transcrii. 20 minute de filmat = 1 oră de scris economisită.',
    fields: [
      {
        id: 'dp1_titlu',
        type: 'input',
        label: 'Procesul #1 — Titlu',
        placeholder: 'Ex: Procesul de onboarding client nou',
      },
      {
        id: 'dp1_doc',
        type: 'textarea',
        label: 'Documentație completă Procesul #1',
        placeholder:
          'Input: ...\nPas 1: ...\nPas 2: ...\nOutput: ...\nResponsabil: ...\nIndicator de calitate: ...',
      },
      {
        id: 'dp2_titlu',
        type: 'input',
        label: 'Procesul #2 — Titlu',
        placeholder: 'Ex: Procesul de gestionare reclamații',
      },
      {
        id: 'dp2_doc',
        type: 'textarea',
        label: 'Documentație completă Procesul #2',
        placeholder:
          'Input: ...\nPas 1: ...\nPas 2: ...\nOutput: ...\nResponsabil: ...\nIndicator de calitate: ...',
      },
    ],
  },

  // e-3-4: Matricea Decizională → dynamic-table
  {
    exerciseId: 'e-3-4',
    type: 'dynamic-table',
    title: 'Matricea Decizională pentru Procese',
    instructions:
      'Pentru cele mai frecvente 5 decizii din fiecare proces documentat: cine decide și până la ce nivel de autoritate.',
    fields: [
      {
        id: 'md_table',
        type: 'dynamic-table',
        columns: ['Decizia', 'Nivel 1 (Angajat)', 'Nivel 2 (Manager)', 'Nivel 3 (Tu)'],
        addLabel: 'Adaugă decizie',
      },
    ],
  },

  // e-3-5: Testul Instrucțiunii → checklist
  {
    exerciseId: 'e-3-5',
    type: 'checklist',
    title: 'Testul Instrucțiunii',
    instructions:
      'Dai instrucțiunea unui coleg sau prieten care NU lucrează în acel rol. El o execută doar pe baza documentului tău.',
    items: [
      { id: 'ti1', label: 'Am ales o persoană din afara rolului pentru test' },
      { id: 'ti2', label: 'I-am dat instrucțiunea fără explicații verbale' },
      { id: 'ti3', label: 'A executat instrucțiunea fără să mă întrebe nimic' },
      { id: 'ti4', label: 'Am notat toate întrebările sau blocajele apărute' },
      { id: 'ti5', label: 'Am revizuit instrucțiunea pe baza feedback-ului' },
      { id: 'ti6', label: 'Al doilea test: 0 întrebări adresate mie' },
    ],
  },

  // e-4-1: Produsul Finit al Fiecărui Rol → form-fields
  {
    exerciseId: 'e-4-1',
    type: 'form-fields',
    title: 'Produsul Finit al Fiecărui Rol',
    instructions:
      'Pentru cele 5 roluri cheie din organigrama ta: ce livrează concret rolul? Trebuie să fie o cifră sau un rezultat măsurabil.',
    fields: [
      {
        id: 'pf_info',
        type: 'info',
        text: 'Exemplu greșit: "răspunde la clienți". Exemplu corect: "20 de cereri procesate pe zi, timp de răspuns max 2h".',
      },
      {
        id: 'pf_rol1',
        type: 'input',
        label: 'Rolul #1',
        placeholder: 'Titlul rolului',
      },
      { id: 'pf_pf1', type: 'textarea', label: 'Produsul finit al Rolului #1', placeholder: 'Ce livrează concret, în cifre?' },
      { id: 'pf_rol2', type: 'input', label: 'Rolul #2', placeholder: 'Titlul rolului' },
      { id: 'pf_pf2', type: 'textarea', label: 'Produsul finit al Rolului #2', placeholder: 'Ce livrează concret, în cifre?' },
      { id: 'pf_rol3', type: 'input', label: 'Rolul #3', placeholder: 'Titlul rolului' },
      { id: 'pf_pf3', type: 'textarea', label: 'Produsul finit al Rolului #3', placeholder: 'Ce livrează concret, în cifre?' },
      { id: 'pf_rol4', type: 'input', label: 'Rolul #4', placeholder: 'Titlul rolului' },
      { id: 'pf_pf4', type: 'textarea', label: 'Produsul finit al Rolului #4', placeholder: 'Ce livrează concret, în cifre?' },
      { id: 'pf_rol5', type: 'input', label: 'Rolul #5', placeholder: 'Titlul rolului' },
      { id: 'pf_pf5', type: 'textarea', label: 'Produsul finit al Rolului #5', placeholder: 'Ce livrează concret, în cifre?' },
    ],
  },

  // e-4-2: Cei 3–5 Indicatori per Rol → form-fields
  {
    exerciseId: 'e-4-2',
    type: 'form-fields',
    title: 'Cei 3–5 Indicatori per Rol',
    instructions:
      'Testul celor 3 condiții: e o cifră? e verificabilă? omul are control asupra ei? Dacă nu trece toate 3 — nu e indicator.',
    fields: [
      {
        id: 'ir_info',
        type: 'info',
        text: 'Dacă nu trece toate cele 3 condiții — nu e indicator, e iluzie de control.',
      },
      {
        id: 'ir_rol1',
        type: 'input',
        label: 'Rolul #1',
        placeholder: 'Titlul rolului',
      },
      { id: 'ir_kpi1', type: 'textarea', label: 'Indicatorii Rolului #1 (3–5)', placeholder: '1. ...\n2. ...\n3. ...' },
      { id: 'ir_rol2', type: 'input', label: 'Rolul #2', placeholder: 'Titlul rolului' },
      { id: 'ir_kpi2', type: 'textarea', label: 'Indicatorii Rolului #2 (3–5)', placeholder: '1. ...\n2. ...\n3. ...' },
      { id: 'ir_rol3', type: 'input', label: 'Rolul #3', placeholder: 'Titlul rolului' },
      { id: 'ir_kpi3', type: 'textarea', label: 'Indicatorii Rolului #3 (3–5)', placeholder: '1. ...\n2. ...\n3. ...' },
    ],
  },

  // e-4-3: Tabloul de Bord → dynamic-table
  {
    exerciseId: 'e-4-3',
    type: 'dynamic-table',
    title: 'Tabloul de Bord în Excel (1 pagină)',
    instructions:
      'Maxim 10 cifre pe care le deschizi luni dimineața. Test: în 5 minute știi cum a fost săptămâna trecută?',
    fields: [
      {
        id: 'tb_table',
        type: 'dynamic-table',
        columns: ['Rol/Zonă', 'Indicator', 'Valoare target', 'Valoare actuală'],
        addLabel: 'Adaugă indicator',
      },
    ],
  },

  // e-4-4: Testul de Absență → checklist + form-fields
  {
    exerciseId: 'e-4-4',
    type: 'checklist',
    title: 'Testul de Absență de 2 Zile',
    instructions:
      'Pleci de la birou 2 zile lucrătoare fără să suni pe nimeni. Te uiți DOAR la rapoarte și tabloul de bord la întoarcere.',
    items: [
      { id: 'ta1', label: 'Am comunicat echipei că sunt absent 2 zile' },
      { id: 'ta2', label: 'Nu am sunat pe nimeni din birou în cele 2 zile' },
      { id: 'ta3', label: 'La întoarcere am citit DOAR rapoartele și tabloul de bord' },
      { id: 'ta4', label: 'Am notat ce a lipsit din rapoarte (ce a trebuit să sun ca să aflu)' },
      { id: 'ta5', label: 'Am notat ce decizii s-au luat fără mine' },
      { id: 'ta6', label: 'Am actualizat sistemul de raportare pe baza observațiilor' },
    ],
  },

  // e-5-1: Lista de Eliberare → form-fields
  {
    exerciseId: 'e-5-1',
    type: 'form-fields',
    title: 'Lista de Eliberare',
    instructions:
      '20 de lucruri pe care le faci tu acum și pe care altcineva le-ar putea face. Scorezi pe 2 axe, alegi 1 zonă de delegat.',
    fields: [
      {
        id: 'le_info',
        type: 'info',
        text: 'Scorează fiecare activitate: cât de mult te doare să predai (1–5) și cât de greu e tehnic (1–5). Alege zona cu scorul cel mai mic.',
      },
      {
        id: 'le_lista',
        type: 'textarea',
        label: 'Lista activităților (minim 20)',
        placeholder:
          '1. Aprobarea facturilor — durere: 3, dificultate: 2\n2. Întâlnirile săptămânale cu echipa — durere: 4, dificultate: 3\n3. ...',
      },
      {
        id: 'le_zona',
        type: 'textarea',
        label: 'Zona completă aleasă pentru delegare în această etapă',
        placeholder: 'Zona: ...\nPersoana: ...\nTermenul de predare: ...',
      },
    ],
  },

  // e-5-2: Acordul de Responsabilitate → form-fields
  {
    exerciseId: 'e-5-2',
    type: 'form-fields',
    title: 'Acordul de Responsabilitate',
    instructions:
      'Ce rezultat aștepți, până când. Ce autoritate are persoana. Semnezi fizic cu omul respectiv — ambele părți.',
    fields: [
      { id: 'ar_persoana', type: 'input', label: 'Persoana', placeholder: 'Numele persoanei căreia delegi' },
      { id: 'ar_zona', type: 'input', label: 'Zona / Rolul', placeholder: 'Ce zonă preia complet' },
      { id: 'ar_rezultat', type: 'textarea', label: 'Rezultatul așteptat', placeholder: 'Ce trebuie să livreze și până când' },
      { id: 'ar_autoritate', type: 'textarea', label: 'Autoritatea de decizie', placeholder: 'Ce poate decide singur și până la ce nivel' },
      { id: 'ar_raportare', type: 'textarea', label: 'Cum și când raportează', placeholder: 'Frecvență, format, canal...' },
      { id: 'ar_semnat', type: 'input', label: 'Data semnării acordului', placeholder: 'DD.MM.YYYY' },
    ],
  },

  // e-5-3: Zona Greșelii Admise → form-fields
  {
    exerciseId: 'e-5-3',
    type: 'form-fields',
    title: 'Zona Greșelii Admise',
    instructions:
      'Ce greșeli sunt acceptabile (din care omul învață). Ce greșeli sunt linii roșii. Scris și comunicat explicit.',
    fields: [
      {
        id: 'zg_admise',
        type: 'textarea',
        label: 'Greșeli acceptabile (din care se învață)',
        placeholder:
          '1. Client nemulțumit dacă s-a respectat procesul\n2. Eroare de calcul corectată în aceeași zi\n3. ...',
      },
      {
        id: 'zg_rosii',
        type: 'textarea',
        label: 'Linii roșii (necesită intervenția mea imediată)',
        placeholder:
          '1. Discount peste 20% fără aprobare\n2. Angajarea / concedierea fără consultare\n3. ...',
      },
    ],
  },

  // e-5-4: Planul de Retragere → checklist
  {
    exerciseId: 'e-5-4',
    type: 'checklist',
    title: 'Planul de Retragere pe 30 de Zile',
    instructions:
      '4 săptămâni cu nivel de implicare descrescând. Urmărește și bifează fiecare etapă.',
    items: [
      { id: 'pr1', label: 'Săptămâna 1: Am monitorizat zilnic și am dat feedback imediat' },
      { id: 'pr2', label: 'Săptămâna 1: Am documentat toate intervențiile mele' },
      { id: 'pr3', label: 'Săptămâna 2: Feedback dat doar la cerere sau la raportul săptămânal' },
      { id: 'pr4', label: 'Săptămâna 2: Nu am intervenit fără să fiu solicitat' },
      { id: 'pr5', label: 'Săptămâna 3: Mă uit doar la rapoarte, nu intervin' },
      { id: 'pr6', label: 'Săptămâna 3: Zero apeluri inițiate de mine' },
      { id: 'pr7', label: 'Săptămâna 4: Invizibil — omul conduce zona complet singur' },
      { id: 'pr8', label: 'Săptămâna 4: Am verificat că tabloul de bord reflectă realitatea' },
    ],
  },

  // e-5-5: Analiza Primei Greșeli → form-fields
  {
    exerciseId: 'e-5-5',
    type: 'form-fields',
    title: 'Analiza Primei Greșeli',
    instructions:
      'Când apare prima greșeală — nu îl cerți pe om. Repari sistemul, nu omul.',
    fields: [
      { id: 'ag_greseala', type: 'textarea', label: 'Ce greșeală a apărut', placeholder: 'Descrie situația obiectiv...' },
      { id: 'ag_proces', type: 'textarea', label: 'Ce lipsea în proces?', placeholder: 'Pasul care lipsea sau era neclar...' },
      { id: 'ag_training', type: 'textarea', label: 'Ce lipsea în training?', placeholder: 'Ce nu știa sau nu a înțeles persoana...' },
      { id: 'ag_claritate', type: 'textarea', label: 'Ce nu era clar?', placeholder: 'Criteriu de succes lipsă, autoritate neclară...' },
      { id: 'ag_actiune', type: 'textarea', label: 'Acțiunea de remediere a sistemului', placeholder: 'Ce modifici în proces/instrucțiune...' },
    ],
  },

  // e-6-1: Fișa Noului Tău Rol → form-fields
  {
    exerciseId: 'e-6-1',
    type: 'form-fields',
    title: 'Fișa Noului Tău Rol',
    instructions:
      'Ce faci TU de luni încolo — maxim 5 zone de responsabilitate. Orice activitate din afara celor 5 zone — o delegi sau o tai.',
    fields: [
      {
        id: 'fnr_info',
        type: 'info',
        text: 'Maxim 5 zone: strategie, oameni cheie, decizii mari, parteneriate, viziune.',
      },
      { id: 'fnr_zona1', type: 'input', label: 'Zona #1', placeholder: 'Ex: Strategie și direcție' },
      { id: 'fnr_desc1', type: 'textarea', label: 'Ce faci în Zona #1', placeholder: 'Activități specifice, frecvență...' },
      { id: 'fnr_zona2', type: 'input', label: 'Zona #2', placeholder: 'Ex: Oameni cheie' },
      { id: 'fnr_desc2', type: 'textarea', label: 'Ce faci în Zona #2', placeholder: 'Activități specifice, frecvență...' },
      { id: 'fnr_zona3', type: 'input', label: 'Zona #3', placeholder: 'Ex: Decizii majore' },
      { id: 'fnr_desc3', type: 'textarea', label: 'Ce faci în Zona #3', placeholder: 'Activități specifice, frecvență...' },
      { id: 'fnr_zona4', type: 'input', label: 'Zona #4', placeholder: 'Ex: Parteneriate strategice' },
      { id: 'fnr_desc4', type: 'textarea', label: 'Ce faci în Zona #4', placeholder: 'Activități specifice, frecvență...' },
      { id: 'fnr_zona5', type: 'input', label: 'Zona #5', placeholder: 'Ex: Viziune și cultură' },
      { id: 'fnr_desc5', type: 'textarea', label: 'Ce faci în Zona #5', placeholder: 'Activități specifice, frecvență...' },
    ],
  },

  // e-6-2: Calendarul Săptămânii → form-fields
  {
    exerciseId: 'e-6-2',
    type: 'form-fields',
    title: 'Calendarul Săptămânii Tale de Proprietar',
    instructions:
      'Cum arată o săptămână normală a ta de acum încolo. Calendarul devine standardul.',
    fields: [
      { id: 'cs_luni', type: 'textarea', label: 'Luni', placeholder: 'Ex: 9:00–10:00 Review tablou de bord, 10:00–12:00 Strategie...' },
      { id: 'cs_marti', type: 'textarea', label: 'Marți', placeholder: 'Ex: 9:00–11:00 Întâlniri oameni cheie...' },
      { id: 'cs_miercuri', type: 'textarea', label: 'Miercuri', placeholder: '' },
      { id: 'cs_joi', type: 'textarea', label: 'Joi', placeholder: '' },
      { id: 'cs_vineri', type: 'textarea', label: 'Vineri', placeholder: 'Ex: 14:00–16:00 Review săptămânal, 16:00–17:00 Planificare...' },
      { id: 'cs_total', type: 'input', label: 'Total ore/săptămână în rol de proprietar (nu operator)', placeholder: 'Ex: 20 ore' },
    ],
  },

  // e-6-3: Calendarul Trimestrial → checklist
  {
    exerciseId: 'e-6-3',
    type: 'checklist',
    title: 'Calendarul Trimestrial de Revizuire',
    instructions:
      'Date fixe în calendar pentru revizuirea proceselor și indicatorilor. Fără dată fixă — nu se întâmplă niciodată.',
    items: [
      { id: 'ct1', label: 'Am setat data pentru revizuirea Q1 în calendar' },
      { id: 'ct2', label: 'Am setat data pentru revizuirea Q2 în calendar' },
      { id: 'ct3', label: 'Am setat data pentru revizuirea Q3 în calendar' },
      { id: 'ct4', label: 'Am setat data pentru revizuirea Q4 în calendar' },
      { id: 'ct5', label: 'Am stabilit cine convoacă și cine participă' },
      { id: 'ct6', label: 'Am creat formatul de colectare feedback echipă' },
      { id: 'ct7', label: 'Am stabilit cine decide modificările aprobate' },
    ],
  },

  // e-6-4: Planificarea Vacanței-Test → form-fields
  {
    exerciseId: 'e-6-4',
    type: 'form-fields',
    title: 'Planificarea Vacanței-Test',
    instructions:
      'Planifici o absență de 1–2 săptămâni în următoarele 60 de zile. Nu opțional — este testul final al sistemului.',
    fields: [
      { id: 'vt_data', type: 'input', label: 'Data planificată a vacanței-test', placeholder: 'Ex: 15.07.2025 – 29.07.2025' },
      { id: 'vt_pregatire', type: 'textarea', label: 'Ce pregătesc înainte de plecare', placeholder: '1. Tabloul de bord actualizat\n2. Rapoarte automate setate\n3. ...' },
      { id: 'vt_contact', type: 'textarea', label: 'Persoana de contact în absența mea (și pentru ce)', placeholder: 'Persoana: ...\nPentru situații de tip: ...' },
      { id: 'vt_rezultat', type: 'textarea', label: 'La întoarcere: ce s-a întâmplat (completezi după)', placeholder: 'Ce decizii s-au luat fără mine, ce a mers, ce a crăpat...' },
    ],
  },

  // ─── SĂPTĂMÂNA 2 — Etapa 1 · Fundația ────────────────────────────────────────

  // e-1-s2-1: Misiunea · Viziunea · Valorile → foundation-manifest
  {
    exerciseId: 'e-1-s2-1',
    type: 'foundation-manifest',
    title: 'Misiunea Viziunea Valorile',
    instructions:
      'Construiești cei 3 piloni ai Fundației afacerii tale. Răspunsuri concrete, nu generice. Scrie cum e acum sau cum vrei să fie cu adevărat — răspunsurile oneste sunt mai valoroase decât cele care sună bine.',
  },

  // e-1-s2-2: Checklist de Calitate → quality-checklist
  {
    exerciseId: 'e-1-s2-2',
    type: 'quality-checklist',
    title: 'Checklist de Calitate',
    instructions:
      'Parcurgi fiecare punct. Dacă nu poți bifa — revizuiești înainte să mergi mai departe.',
  },

  // e-1-s2-3: Feedback din Ședința cu Echipa → team-feedback-report
  {
    exerciseId: 'e-1-s2-3',
    type: 'team-feedback-report',
    title: 'Feedback-ul din Ședința cu Echipa',
    instructions:
      'Completezi după ședința cu echipa ta. Prezinți Manifestul element cu element și notezi imediat ce s-a întâmplat.',
  },

  // e-1-s2-liv: Manifestul Fundației · Livrabil → manifest-preview
  {
    exerciseId: 'e-1-s2-liv',
    type: 'manifest-preview',
    title: 'Manifestul Fundației · Livrabil Final',
    instructions:
      'Aceasta este pagina ta A4. Se populează automat din răspunsurile tale din Exercițiul 1. Tipărește-o. Pune-o pe peretele biroului tău. E fundația pe care construim tot ce urmează.',
  },

  // ─── SĂPTĂMÂNA 3 — Etapa 2 · Pereții Portanți ─────────────────────────────────

  // e-2-1: Funcția, Rolul și Produsul final → function-roles
  {
    exerciseId: 'e-2-1',
    type: 'function-roles',
    title: 'Funcția, Rolul și Produsul final',
    instructions:
      'Citește mai întâi explicația și exemplele. Apoi alege una din cele 7 funcții și completează rolurile, persoanele și produsele pentru firma ta.',
    functionOptions: [
      { value: '1', label: '1. Conducere / Strategie', sampleProduct: 'Direcție clară, decizii majore luate la timp, viziune comunicată echipei.' },
      { value: '2', label: '2. Marketing și Vânzări', sampleProduct: 'Clienți noi plătitori și venituri lunare conform targetului.' },
      { value: '3', label: '3. Financiar / Contabilitate', sampleProduct: 'Cash-flow pozitiv, plăți la termen, rapoarte financiare lunare exacte.' },
      { value: '4', label: '4. Producție / Serviciu', sampleProduct: 'Produs sau serviciu livrat la calitate, la termen și la costul planificat.' },
      { value: '5', label: '5. Calitate / Mulțumire Client', sampleProduct: 'Clienți mulțumiți care revin și recomandă — NPS ≥ țintă.' },
      { value: '6', label: '6. HR / Resurse Umane', sampleProduct: 'Echipă completă, motivată, cu fluctuație < țintă și roluri acoperite.' },
      { value: '7', label: '7. Dezvoltare / Extindere', sampleProduct: 'Produse, piețe sau canale noi lansate conform planului anual.' },
    ],
  },

  // e-2-2: Quiz Organigramă → quiz-mcq (5 situații, 4 opțiuni)
  {
    exerciseId: 'e-2-2',
    type: 'quiz-mcq',
    title: 'Quiz · Înțelegi organigrama?',
    instructions:
      'Citește fiecare situație și bifează răspunsul pe care îl crezi corect. La final vezi scorul și explicațiile.',
    scoringTiers: [
      { min: 5, max: 5, label: 'Excelent. Ai înțeles organigrama complet.', tone: 'good' },
      { min: 3, max: 4, label: 'Bine. Recitește secțiunile unde ai greșit din Lecția 6.', tone: 'ok' },
      { min: 0, max: 2, label: 'Revezi Lecția 6 înainte de a construi organigrama.', tone: 'bad' },
    ],
    situations: [
      {
        id: 's1',
        title: 'Situația 1 — Cum construiești organigrama',
        text: 'Ai o firmă de 5 oameni. Maria face vânzări și contabilitate. Ion face livrări și HR. Tu faci tot restul. Cum construiești organigrama?',
        options: [
          { label: 'Pui 5 blocuri — unul pentru fiecare om din firmă.', correct: false, explanation: 'Greșit — construiești în jurul oamenilor, nu al funcțiilor. Când pleacă unul, totul se prăbușește.' },
          { label: 'Pui cele 7 funcții de bază. Lângă fiecare funcție scrii cine o face acum — chiar dacă un om apare la mai multe funcții.', correct: true, explanation: 'Corect. Funcțiile sunt stabile, oamenii se schimbă. Vezi clar suprapunerile.' },
          { label: 'Pui doar funcțiile care sunt ocupate — cele goale nu au rost să apară.', correct: false, explanation: 'Greșit — funcțiile goale sunt exact lista ta de angajări viitoare.' },
          { label: 'Pui 3 blocuri: tu, Maria și Ion — că așa sunt oamenii.', correct: false, explanation: 'Greșit — asta nu e organigramă, e listă de oameni.' },
        ],
      },
      {
        id: 's2',
        title: 'Situația 2 — Funcția sau omul?',
        text: 'Angajatul tău cel mai bun, Ion, pleacă din firmă. Organigrama ta era construită în jurul lui — el era în 3 blocuri. Ce se întâmplă?',
        options: [
          { label: 'Nimic — organigrama rămâne valabilă. Pui alt nume în locul lui Ion.', correct: false, explanation: 'Doar dacă funcțiile erau definite. Dacă blocurile erau "Ion", nu funcții — nu ai cum să pui alt nume.' },
          { label: 'Organigrama se prăbușește — era construită în jurul lui Ion, nu al funcțiilor.', correct: true, explanation: 'Corect. De aceea organigrama trebuie pe funcții, nu pe persoane.' },
          { label: 'Ștergi cele 3 blocuri și refaci organigrama de la zero.', correct: false, explanation: 'Greșit — funcțiile nu dispar pentru că omul a plecat.' },
          { label: 'Organigrama nu contează — oamenii își știu treaba oricum.', correct: false, explanation: 'Greșit. Fără organigramă nu știi cine răspunde de ce când apare o problemă.' },
        ],
      },
      {
        id: 's3',
        title: 'Situația 3 — Actuală vs. vizată',
        text: 'Un antreprenor a făcut o singură organigramă — cea vizată, cum vrea să fie firma în 3 ani. Ce problemă are?',
        options: [
          { label: 'Nicio problemă — e mai bine să te concentrezi pe viitor.', correct: false, explanation: 'Greșit — fără punct de pornire nu poți măsura progresul.' },
          { label: 'Nu știe de unde pornește. Fără organigrama actuală nu poate măsura distanța și nu știe care e primul pas.', correct: true, explanation: 'Corect. Ai nevoie de ambele — actuală (de unde pornești) și vizată (unde mergi).' },
          { label: 'Trebuia să facă mai întâi organigrama vizată și după cea actuală.', correct: false, explanation: 'Ordinea nu e atât de importantă — important e să existe ambele.' },
          { label: 'Organigrama vizată nu e necesară — ajunge cea actuală.', correct: false, explanation: 'Greșit — fără cea vizată nu știi în ce direcție recrutezi.' },
        ],
      },
      {
        id: 's4',
        title: 'Situația 4 — Codul de culori',
        text: 'În organigrama ta actuală, blocul Marketing și Vânzări e marcat cu roșu. Ce înseamnă asta?',
        options: [
          { label: 'Roșu înseamnă că departamentul merge prost. Trebuie să îmbunătățești vânzările.', correct: false, explanation: 'Greșit — roșul nu e indicator de performanță în acest cod.' },
          { label: 'Roșu înseamnă că tu ocupi această funcție acum. Prioritatea ta e să găsești pe cineva care să o preia.', correct: true, explanation: 'Corect. Roșu = TU ești acolo. Prioritatea ta: înlocuitor.' },
          { label: 'Roșu înseamnă că funcția e goală — nu are nimeni asignat.', correct: false, explanation: 'Greșit — funcția goală e marcată cu gri punctat.' },
          { label: 'Roșu înseamnă că un om face mai multe funcții simultan.', correct: false, explanation: 'Asta e portocaliu — un om suprapus pe mai multe funcții.' },
        ],
      },
      {
        id: 's5',
        title: 'Situația 5 — Pozițiile goale',
        text: 'În organigrama vizată ai 4 blocuri marcate cu gri punctat. Cum interpretezi asta?',
        options: [
          { label: 'Organigrama e incompletă — trebuie să o refaci când ai toți oamenii.', correct: false, explanation: 'Greșit — organigrama vizată ARE pozițiile goale. Asta e scopul ei.' },
          { label: 'Cele 4 poziții goale sunt lista ta de angajări viitoare. Știi exact ce să recrutezi și în ce ordine.', correct: true, explanation: 'Corect. Pozițiile goale sunt planul tău de recrutare.' },
          { label: 'Gri înseamnă că acele funcții nu sunt necesare firmei tale.', correct: false, explanation: 'Greșit — dacă nu erau necesare, nu apăreau în organigrama vizată.' },
          { label: 'Trebuie să angajezi urgent toți 4 oamenii înainte să lansezi organigrama.', correct: false, explanation: 'Greșit — angajezi în ordinea priorității, nu toți deodată.' },
        ],
      },
    ],
  },

  // e-2-3: Organigrama în Miro → miro-org
  {
    exerciseId: 'e-2-3',
    type: 'miro-org',
    title: 'Construiește organigrama firmei tale în Miro',
    instructions:
      'Deschizi template-ul Miro de mai jos, îl copiezi în contul tău și construiești 2 organigrame — actuală și vizată. Codul de culori este obligatoriu. Fiecare bloc conține: Rolul + Persoana + Produsul final.',
    miroTemplateUrl: 'https://miro.com/app/board/uXjVHMYB6CI=/?share_link_id=356253360599',
    colorLegend: [
      { color: '#1F6B3A', name: 'Verde închis', meaning: 'Conducere — tu', action: 'Ești CEO. Apari doar aici.' },
      { color: 'var(--ok)', name: 'Verde', meaning: 'Funcție ocupată OK', action: 'Un om dedicat, cu produs final clar.' },
      { color: '#EF4444', name: 'Roșu', meaning: 'Tu ești acolo acum', action: 'Prioritatea ta: găsești un înlocuitor.' },
      { color: '#F59E0B', name: 'Portocaliu', meaning: 'Un om, mai multe funcții', action: 'Supraîncărcat — clarifici sau angajezi.' },
      { color: '#9CA3AF', name: 'Gri punctat', meaning: 'Funcție lipsă', action: 'Lista ta de angajări viitoare.' },
    ],
  },

  // e-2-4: Quiz Linii → quiz-mcq (6 situații, 2 opțiuni — binar)
  {
    exerciseId: 'e-2-4',
    type: 'quiz-mcq',
    title: 'Quiz · Linii de conducere sau comunicare directă?',
    instructions:
      'Linie de CONDUCERE: între CEO/manager și echipă (obiective, instrucțiuni, raportări). Linie de COMUNICARE DIRECTĂ: între două funcții, fără să treacă prin șefi (probleme zilnice). Decide pentru fiecare situație.',
    scoringTiers: [
      { min: 6, max: 6, label: 'Perfect. Știi exact cum circulă informația în firmă.', tone: 'good' },
      { min: 4, max: 5, label: 'Bine. Revezi definițiile de mai sus.', tone: 'ok' },
      { min: 0, max: 3, label: 'Recitește secțiunea despre linii din Lecția 6.', tone: 'bad' },
    ],
    situations: [
      {
        id: 'l1',
        title: 'Situația 1',
        text: 'Directorul de vânzări îi spune agentului: "Obiectivul tău pe luna aceasta este 15 contracte noi."',
        options: [
          { label: 'Linie de CONDUCERE', correct: true, explanation: 'Director → Agent, obiectiv setat de sus în jos.' },
          { label: 'Linie de COMUNICARE DIRECTĂ', correct: false },
        ],
      },
      {
        id: 'l2',
        title: 'Situația 2',
        text: 'Agentul de vânzări îi scrie contabilului: "Am nevoie de extrasul de cont al clientului X pentru întâlnirea de mâine."',
        options: [
          { label: 'Linie de CONDUCERE', correct: false },
          { label: 'Linie de COMUNICARE DIRECTĂ', correct: true, explanation: 'Două funcții la același nivel rezolvă o problemă zilnică, fără șefi.' },
        ],
      },
      {
        id: 'l3',
        title: 'Situația 3',
        text: 'Agentul de vânzări îi raportează managerului: "Am încheiat 12 contracte luna aceasta, mai am 3 în negociere."',
        options: [
          { label: 'Linie de CONDUCERE', correct: true, explanation: 'Raportare de jos în sus pe linia ierarhică.' },
          { label: 'Linie de COMUNICARE DIRECTĂ', correct: false },
        ],
      },
      {
        id: 'l4',
        title: 'Situația 4',
        text: 'Managerul de producție îi cere depozitarului: "Verifică stocul de materie primă și spune-mi câți avem."',
        options: [
          { label: 'Linie de CONDUCERE', correct: false },
          { label: 'Linie de COMUNICARE DIRECTĂ', correct: true, explanation: 'Operațional zilnic, între două funcții care colaborează.' },
        ],
      },
      {
        id: 'l5',
        title: 'Situația 5',
        text: 'Designerul îi trimite marketerului fișierele pentru campania de săptămâna viitoare.',
        options: [
          { label: 'Linie de CONDUCERE', correct: false },
          { label: 'Linie de COMUNICARE DIRECTĂ', correct: true, explanation: 'Predare de livrabil între două funcții la același nivel.' },
        ],
      },
      {
        id: 'l6',
        title: 'Situația 6',
        text: 'CEO-ul anunță echipa: "De luna viitoare schimbăm strategia de preț — reducerile maxime sunt de 10%."',
        options: [
          { label: 'Linie de CONDUCERE', correct: true, explanation: 'Decizie strategică transmisă de CEO către întreaga echipă.' },
          { label: 'Linie de COMUNICARE DIRECTĂ', correct: false },
        ],
      },
    ],
  },

  // e-2-5: Matricea decizională → decision-matrix
  {
    exerciseId: 'e-2-5',
    type: 'decision-matrix',
    title: 'Matricea decizională — cine decide ce în firma ta',
    instructions:
      'Studiază exemplul complet. Apoi completează matricea pentru 2 roluri din firma ta. Pentru fiecare rol scrii ce decizii ia singur, ce trec prin manager, ce ajung la CEO.',
    dmRolesCount: 2,
    dmExample: [
      {
        role: 'Agent vânzări',
        alone: ['Reducere până la 5%', 'Reprogramează o întâlnire', 'Trimite oferta standard'],
        manager: ['Reducere 5–15%', 'Condiții speciale client', 'Prelungește termen plată'],
        ceo: ['Reducere peste 15%', 'Refuză un client', 'Contract nou strategic'],
      },
      {
        role: 'Designer',
        alone: ['Alege fontul și culorile', 'Cere feedback intern', 'Revizuiește un design'],
        manager: ['Livrează design spre client', 'Schimbă direcția vizuală', 'Refuză o revizie client'],
        ceo: ['Schimbă brandul vizual', 'Cumpără soft nou (>500€)', 'Externalizează design'],
      },
      {
        role: 'SMM Manager',
        alone: ['Postează conform calendarului', 'Răspunde la comentarii', 'Alege ora de postare'],
        manager: ['Schimbă formatul conținutului', 'Răspunde la criză de imagine', 'Activează reclame plătite'],
        ceo: ['Schimbă strategia de brand', 'Buget reclame >1.000€', 'Colaborare influenceri'],
      },
    ],
    dmReflection: [
      { id: 'r1', label: 'Cum a reacționat echipa când ai prezentat matricea?', placeholder: 'Reacția lor inițială, întrebări, rezistențe...' },
      { id: 'r2', label: 'Ce decizii au continuat să vină la tine deși erau în coloana 1?', placeholder: 'Listează deciziile care încă urcă la tine...' },
      { id: 'r3', label: 'Câte întrebări pe zi ai eliminat după prima săptămână?', placeholder: 'Estimare: ___ întrebări/zi mai puțin' },
    ],
  },

  // ─── SĂPTĂMÂNA 4 — Etapa 2 + Etapa 3 ──────────────────────────────────────
  // (mod-2: e-2-6 · mod-3: e-3-6 / e-3-7 / e-3-8)

  // e-2-6: Profilul primei angajări → form-fields
  {
    exerciseId: 'e-2-6',
    type: 'form-fields',
    title: 'Profilul primei angajări',
    instructions:
      'Pornind de la organigrama vizată construită în Săptămâna 3, definești complet prima poziție pe care trebuie să o ocupi: profil, anunț de angajare și plan de integrare.',
    fields: [
      {
        id: 'pa_info',
        type: 'info',
        text: 'Pasul 1 — Identifică poziția prioritară din organigrama vizată (cea marcată cu gri pe care trebuie să o ocupi cel mai urgent).',
      },
      { id: 'pa_functie', type: 'input', label: 'Funcția de angajat', placeholder: 'Ex: Specialist marketing / Coordonator producție' },
      { id: 'pa_dece', type: 'textarea', label: 'De ce această funcție și nu alta?', placeholder: 'Justificarea ta — de ce e prioritară acum.' },
      { id: 'pa_cand', type: 'input', label: 'Până când ai nevoie de ea?', placeholder: 'Ex: 30.07.2026' },

      {
        id: 'pa_info2',
        type: 'info',
        text: 'Pasul 2 — Construiește profilul complet al funcției.',
      },
      { id: 'pa_produs', type: 'textarea', label: 'Produsul final al funcției (ce măsurabil produce lunar)', placeholder: 'Ex: 20 de articole publicate / lună cu engagement > 3%.' },
      { id: 'pa_criteriu', type: 'textarea', label: 'Criteriul de evaluare (după ce îl măsori)', placeholder: 'Ce cifră / rezultat verifică performanța.' },
      { id: 'pa_context', type: 'textarea', label: 'Cum lucrează (context real, ce primește, cu cine)', placeholder: 'Cine îi dă input, cine primește output, ce tooluri folosește.' },
      { id: 'pa_salariu', type: 'textarea', label: 'Salariul (fix + bonus + condiția de bonus)', placeholder: 'Ex: 5000 RON fix + 1000 RON bonus dacă target atins.' },
      { id: 'pa_calitati', type: 'textarea', label: 'Calități necesare (potrivite cu funcția)', placeholder: 'Listează calitățile-cheie — nu generice ("muncitor"), ci specifice.' },
      { id: 'pa_kpi', type: 'textarea', label: 'KPI-ul principal (1–2 indicatori clari)', placeholder: 'Ex: număr leaduri calificate / lună; rata de conversie.' },

      {
        id: 'pa_info3',
        type: 'info',
        text: 'Pasul 3 — Construiește anunțul de angajare pe baza celor 4 componente din Lecția 8.',
      },
      { id: 'pa_an_produc', type: 'textarea', label: '1. CE PRODUCI (rezultatul concret al jobului)', placeholder: 'Cum se va vedea succesul în această poziție.' },
      { id: 'pa_an_lucru', type: 'textarea', label: '2. CUM LUCREZI (mediu, echipă, instrumente)', placeholder: 'Cu cine, în ce ritm, în ce sistem.' },
      { id: 'pa_an_evalu', type: 'textarea', label: '3. CUM EȘTI EVALUAT (criterii clare)', placeholder: 'Cifrele după care e judecat.' },
      { id: 'pa_an_salar', type: 'textarea', label: '4. SALARIUL (transparent, complet)', placeholder: 'Pachet financiar complet — fără surprize.' },

      {
        id: 'pa_info4',
        type: 'info',
        text: 'Pasul 4 — Planul de integrare. Ce pregătești cu o săptămână înainte să vină omul.',
      },
      { id: 'pa_pregatire', type: 'textarea', label: 'Pregătirea înainte de prima zi', placeholder: '1. Acces sisteme și tooluri: ...\n2. Echipament necesar: ...\n3. Cont email, badge, etc.: ...' },
      { id: 'pa_sarcini', type: 'textarea', label: 'Primele 5 sarcini concrete + deadline pentru prima săptămână', placeholder: '1. ... — deadline: ...\n2. ... — deadline: ...\n3. ...' },
      { id: 'pa_intalniri', type: 'textarea', label: 'Întâlniri programate cu echipa în prima săptămână', placeholder: 'Ex: Luni 10:00 cu CEO, Marți 14:00 cu echipa de marketing...' },
    ],
  },

  // e-3-6: Primul tău SOP documentat → form-fields
  {
    exerciseId: 'e-3-6',
    type: 'form-fields',
    title: 'Primul tău SOP documentat',
    instructions:
      'Documentezi UN proces de bază din firma ta complet și corect — cu toate cele 5 componente ale SOP-ului. La final ai un document pe care îl poți preda echipei.',
    fields: [
      {
        id: 'sop_info1',
        type: 'info',
        text: 'Pasul 1 — Alege procesul potrivit. Răspunde la 3 întrebări și ia procesul care apare la toate 3. Apoi deschide Template-ul SOP din pagina Documente pentru forma finală tipăribilă.',
      },
      { id: 'sop_i1', type: 'textarea', label: '1. Care e procesul pe care îl faci cel mai des + implică mai mult de o persoană?', placeholder: 'Răspuns scurt și concret.' },
      { id: 'sop_i2', type: 'textarea', label: '2. Care e procesul care, dacă e greșit, afectează cel mai mult calitatea sau clientul?', placeholder: 'Răspuns scurt și concret.' },
      { id: 'sop_i3', type: 'textarea', label: '3. Care e procesul pe care îl explici cel mai des echipei de la zero?', placeholder: 'Răspuns scurt și concret.' },
      { id: 'sop_ales', type: 'input', label: 'Procesul ales (concluzia)', placeholder: 'Numele clar al procesului.' },
      { id: 'sop_tip', type: 'input', label: 'Tipul SOP (Liniar sau Decizional)', placeholder: 'Liniar / Decizional' },

      {
        id: 'sop_info2',
        type: 'info',
        text: 'Pasul 2 — Completează cele 5 componente ale SOP-ului. Pentru exportul final tipăribil, intră în Documente → "SOP — Procedură Standard".',
      },
      { id: 'sop_titlu', type: 'input', label: '1. Titlu + responsabil + versiune', placeholder: 'Ex: SOP-001 · Producerea unei lecții · Resp: Victor · v1.0' },
      { id: 'sop_scop', type: 'textarea', label: '2. Scopul (1–2 fraze)', placeholder: 'De ce există procesul. Ce rezultat asigură.' },
      { id: 'sop_roluri', type: 'textarea', label: '3. Rolurile implicate (NU numele — rolurile)', placeholder: 'Ex: Coordonator producție, Editor video, Designer...' },
      { id: 'sop_pasi', type: 'textarea', label: '4. Pașii (Nr / Responsabil / Acțiunea / Output)', placeholder: '1. Resp: ... — Acțiunea: ... — Output: ...\n2. Resp: ... — Acțiunea: ... — Output: ...\n3. ...' },
      { id: 'sop_calitate', type: 'textarea', label: '5. Criteriul de calitate (2–3 condiții care confirmă că procesul a mers bine)', placeholder: 'Ex: deadline respectat, output validat de coordonator, fără greșeli majore.' },

      {
        id: 'sop_info3',
        type: 'info',
        text: 'Pasul 3 — Prezintă SOP-ul echipei. Răspunde la cele 2 întrebări după prezentare.',
      },
      { id: 'sop_reactie', type: 'textarea', label: 'Cum a reacționat echipa când a văzut procesul documentat? Ce întrebări au avut?', placeholder: 'Scrie reacțiile și întrebările.' },
      { id: 'sop_descoperire', type: 'textarea', label: 'Ce ai descoperit documentând procesul pe care nu îl știai înainte?', placeholder: 'Aspecte invizibile, ineficiențe, suprapuneri.' },
    ],
  },

  // e-3-7: Harta proceselor → dynamic-table
  {
    exerciseId: 'e-3-7',
    type: 'dynamic-table',
    title: 'Harta completă a proceselor firmei tale',
    instructions:
      'Treci prin fiecare din cele 7 funcții și notează procesele repetabile și importante. Pentru fiecare proces alege Tip SOP (Liniar/Decizional) și Prioritate (Critică/Înaltă/Medie). Adaugă rânduri pentru câte procese ai nevoie.',
    fields: [
      {
        id: 'hp_info',
        type: 'info',
        text: 'Folosește structura celor 7 funcții: 1) Construcția echipei, 2) Marketing și Vânzări, 3) Finanțe, 4) Producție / Serviciu, 5) Calitate, 6) PR și Imagine, 7) Conducere. Prioritizează: Critică = Impact mare + Efort mic/mediu · Înaltă = Impact mare + Efort mare · Medie = Impact mic.',
      },
      {
        id: 'hp_table',
        type: 'dynamic-table',
        columns: ['Funcția', 'Procesul', 'Tip SOP (Liniar/Decizional)', 'Prioritate (Critică/Înaltă/Medie)'],
        addLabel: 'Adaugă proces',
      },
    ],
  },

  // e-3-8: Primul flux vizual în Miro → form-fields
  {
    exerciseId: 'e-3-8',
    type: 'form-fields',
    title: 'Primul tău flux vizual în Miro',
    instructions:
      'Vizualizezi SOP-ul din Exercițiul 2 ca flux pe coloane per rol în Miro. Folosește ghidul "Ghid Miro · Fluxuri Vizuale" din Bibliotecă pentru pașii detaliați.',
    fields: [
      {
        id: 'mf_info1',
        type: 'info',
        text: 'Pasul 1 — Pregătire înainte de Miro. Completează tabelul înainte să deschizi board-ul.',
      },
      { id: 'mf_proces', type: 'input', label: 'Procesul din SOP (din Exercițiul 2)', placeholder: 'Numele procesului ales.' },
      { id: 'mf_tip', type: 'input', label: 'Tipul fluxului (Liniar sau Decizional)', placeholder: 'Liniar / Decizional' },
      { id: 'mf_roluri', type: 'textarea', label: 'Rolurile implicate = coloanele fluxului', placeholder: '1. ...\n2. ...\n3. ...\n4. ...' },
      { id: 'mf_paralel', type: 'textarea', label: 'Există acțiuni care merg în paralel? Care?', placeholder: 'Ex: Editor montează video în paralel cu Designerul care face grafica.' },
      { id: 'mf_decizie', type: 'textarea', label: 'Punct de decizie (doar pentru flux decizional)', placeholder: 'Întrebarea din romb: ...\nDA → ...\nNU → ...' },

      {
        id: 'mf_info2',
        type: 'info',
        text: 'Pasul 2 — Construiește fluxul în Miro urmând Ghidul Miro din Bibliotecă. La final, lipește link-ul board-ului mai jos.',
      },
      { id: 'mf_url', type: 'input', label: 'Link-ul către board-ul Miro construit', placeholder: 'https://miro.com/app/board/...' },
      { id: 'mf_descoperire', type: 'textarea', label: 'Ce ai descoperit construind fluxul vizual pe care nu ai văzut în SOP?', placeholder: 'Suprapuneri, pași inutili, decizii ascunse...' },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════
  // SĂPTĂMÂNA 6 · CONTOARELE — L15/L16/L17 (KPI, KPI Viu, Tabloul de bord)
  // ═══════════════════════════════════════════════════════════════════

  // ex-6-1-kpi-fisa — L15 „Contoarele" · Cele 6 elemente + testul final
  {
    exerciseId: 'ex-6-1-kpi-fisa',
    type: 'form-fields',
    title: 'Fișa KPI · Cele 6 elemente',
    instructions:
      'Un KPI măsoară produsul funcției, nu o activitate la întâmplare. Pornește de la produsul rolului și verifică lanțul: produsul funcției → strategia → guideline → KPI.',
    fields: [
      { id: 'kpi_info', type: 'info', text: 'Înainte să completezi: alege UN rol din firma ta și produsul lui finit. Vei construi un singur KPI de la zero. Poți relua fișa pentru fiecare rol cheie.' },
      { id: 'kpi_rol', type: 'input', label: 'Rolul', placeholder: 'ex: Director de Vânzări' },
      { id: 'kpi_functia', type: 'input', label: 'Funcția', placeholder: 'ex: Vânzări' },
      { id: 'kpi_produs', type: 'textarea', label: 'Produsul rolului', placeholder: 'Ce livrează concret rolul, în cifre. Ex: „Contracte semnate luna asta".' },

      { id: 'kpi_e1_info', type: 'info', text: 'ELEMENTUL 1 · Numele indicatorului — ce măsori exact. Un nume clar pe care oricine îl citește îl înțelege la fel.' },
      { id: 'kpi_e1', type: 'textarea', label: '1 · Numele indicatorului', placeholder: 'Control: dacă dau acest nume la doi oameni diferiți, vor număra același lucru?' },

      { id: 'kpi_e2_info', type: 'info', text: 'ELEMENTUL 2 · Legătura cu produsul funcției — veriga care ține lanțul întreg. NU sări acest element.' },
      { id: 'kpi_e2', type: 'textarea', label: '2 · Legătura cu produsul funcției', placeholder: 'Control: dacă KPI-ul e atins, apare garantat produsul funcției? Sau poate fi atins pe lângă el?' },

      { id: 'kpi_e3_info', type: 'info', text: 'ELEMENTUL 3 · Unitatea de măsură — număr, procent, lei, ore, zile.' },
      { id: 'kpi_e3', type: 'input', label: '3 · Unitatea de măsură', placeholder: 'Control: e clar în ce unitate măsor, ca să nu numere doi oameni diferit?' },

      { id: 'kpi_e4_info', type: 'info', text: 'ELEMENTUL 4 · Ținta — cât trebuie să fie cifra ca să spunem că e bine. Fără țintă, o cifră nu înseamnă nimic.' },
      { id: 'kpi_e4', type: 'input', label: '4 · Ținta', placeholder: 'Control: am decis concret cât înseamnă „bine"? E realistă pentru acest rol?' },

      { id: 'kpi_e5_info', type: 'info', text: 'ELEMENTUL 5 · Frecvența — cât de des măsori. Depinde de cât de repede vrei să reacționezi.' },
      { id: 'kpi_e5', type: 'input', label: '5 · Frecvența', placeholder: 'ex: săptămânal / lunar. Control: frecvența îmi dă timp să intervin dacă merge prost?' },

      { id: 'kpi_e6_info', type: 'info', text: 'ELEMENTUL 6 · Cine răspunde — un singur om responsabil să îl urmărească și să îl raporteze. Și cine verifică.' },
      { id: 'kpi_e6', type: 'input', label: '6 · Cine răspunde / cine verifică', placeholder: 'Control: omul care răspunde poate, prin munca lui, să miște direct această cifră?' },

      { id: 'kpi_test_info', type: 'info', text: 'TESTUL FINAL — răspunde cinstit: „Dacă omul atinge perfect acest KPI, dar firma nu câștigă nimic din asta — e posibil?" Dacă răspunsul e DA, KPI-ul e dezlegat de strategie: reia Elementul 2 înainte să continui.' },
      { id: 'kpi_test', type: 'textarea', label: 'Testul final — răspunsul tău', placeholder: 'NU, e imposibil / DA, e posibil — și ce corectezi.' },

      { id: 'kpi_verif_info', type: 'info', text: 'VERIFICARE FINALĂ — cele 4 criterii: (1) Măsurabil — e o cifră clară, nu o dorință. (2) În puterea omului — el o poate mișca direct prin munca lui. (3) Legat de strategie — măsoară produsul funcției. (4) Cu prag de calitate — numără lucrurile bune, nu doar lucrurile.' },
    ],
  },

  // ex-6-2-kpi-viu — L16 „Cum construiești un KPI viu"
  {
    exerciseId: 'ex-6-2-kpi-viu',
    type: 'form-fields',
    title: 'KPI Viu · De la o cifră la un sistem care mișcă oameni',
    instructions:
      'Un KPI viu are 4 părți: cele 6 elemente + poarta de calitate + cele 3 praguri (roșu/galben/verde față de țintă) + legătura cu salariul. Reia KPI-ul din Fișa KPI (L15) sau construiește unul nou.',
    fields: [
      { id: 'viu_rol', type: 'input', label: 'Rolul', placeholder: 'ex: Director de Vânzări' },
      { id: 'viu_functia', type: 'input', label: 'Funcția', placeholder: 'ex: Vânzări' },
      { id: 'viu_produs', type: 'textarea', label: 'Produsul rolului', placeholder: 'Ce livrează rolul, în cifre.' },

      // Partea 1 — cele 6 elemente (concis)
      { id: 'viu_p1_info', type: 'info', text: 'PARTEA 1 · Cele 6 elemente — reia pe scurt (dacă vii din Fișa KPI, le poți copia).' },
      { id: 'viu_e1', type: 'input', label: '1 · Numele indicatorului', placeholder: 'ex: Contracte semnate luna asta' },
      { id: 'viu_e2', type: 'textarea', label: '2 · Legătura cu produsul funcției', placeholder: 'De ce contribuie direct la produsul rolului?' },
      { id: 'viu_e3', type: 'input', label: '3 · Unitatea de măsură', placeholder: 'nr / procent / lei / ore' },
      { id: 'viu_e4', type: 'input', label: '4 · Ținta', placeholder: 'ex: 20 contracte / lună' },
      { id: 'viu_e5', type: 'input', label: '5 · Frecvența', placeholder: 'ex: săptămânal' },
      { id: 'viu_e6', type: 'input', label: '6 · Cine răspunde / cine verifică', placeholder: 'Un singur responsabil + verificator.' },

      // Partea 2 — poarta de calitate
      { id: 'viu_p2_info', type: 'info', text: 'PARTEA 2 · Poarta de calitate — ce condiție trebuie să îndeplinească un rezultat ca să se NUMERE la KPI. Se numără doar ce respectă standardul, nu orice.' },
      { id: 'viu_poarta', type: 'textarea', label: 'Se numără doar rezultatele care îndeplinesc:', placeholder: 'ex: vânzări peste 200 lei / proiecte acceptate fără refacere / clienți care au plătit avansul.' },

      // Partea 3 — cele 3 praguri
      { id: 'viu_p3_info', type: 'info', text: 'PARTEA 3 · Cele 3 praguri — regula universală: sub țintă = ROȘU, la țintă = GALBEN, peste țintă = VERDE. Definește nivelul cifrei și ce se întâmplă la fiecare prag.' },
      { id: 'viu_rosu_nivel', type: 'input', label: '🔴 ROȘU · nivelul cifrei', placeholder: 'ex: sub 15 contracte / lună' },
      { id: 'viu_rosu_actiune', type: 'textarea', label: '🔴 ROȘU · ce se întâmplă', placeholder: 'ex: doar fixul, fără bonus + plan de recuperare săptămâna următoare.' },
      { id: 'viu_galben_nivel', type: 'input', label: '🟡 GALBEN · nivelul cifrei', placeholder: 'ex: 15–20 contracte / lună' },
      { id: 'viu_galben_actiune', type: 'textarea', label: '🟡 GALBEN · ce se întâmplă', placeholder: 'ex: fix + bonus întreg.' },
      { id: 'viu_verde_nivel', type: 'input', label: '🟢 VERDE · nivelul cifrei', placeholder: 'ex: peste 20 contracte / lună' },
      { id: 'viu_verde_actiune', type: 'textarea', label: '🟢 VERDE · ce se întâmplă', placeholder: 'ex: fix + bonus + stimulent depășire (X lei per contract în plus).' },

      // Partea 4 — legătura cu salariul
      { id: 'viu_p4_info', type: 'info', text: 'PARTEA 4 · Legătura cu salariul — legi de bani DOAR un KPI complet în puterea omului. Proporții orientative: vânzător variabilă 30–50%, roluri de mijloc ~20%, roluri de suport (contabil) variabilă ~10%.' },
      { id: 'viu_fix', type: 'input', label: 'Componenta fixă (lunar)', placeholder: 'ex: 800 EUR echivalent' },
      { id: 'viu_var', type: 'input', label: 'Componenta variabilă maximă', placeholder: 'ex: 400 EUR (~33% din total)' },
      { id: 'viu_rosu_pay', type: 'input', label: '🔴 ROȘU → primește', placeholder: 'ex: doar fixul (800 EUR)' },
      { id: 'viu_galben_pay', type: 'input', label: '🟡 GALBEN → primește', placeholder: 'ex: fix + bonus întreg (1200 EUR)' },
      { id: 'viu_verde_pay', type: 'input', label: '🟢 VERDE → primește', placeholder: 'ex: fix + bonus + 15 EUR/contract peste țintă' },

      { id: 'viu_verif_info', type: 'info', text: 'VERIFICARE FINALĂ · bifează în minte: (1) numele e măsurabil, (2) are poartă de calitate, (3) are cele 3 praguri față de țintă, (4) KPI-ul de care leg banii e complet în puterea omului, (5) nu plătesc bonus sub țintă — doar fixul la roșu, (6) omul poate calcula singur, din pragul lui, cât va primi.' },
    ],
  },

  // ex-6-3-tablou-bord — L17 „Tabloul de bord"
  {
    exerciseId: 'ex-6-3-tablou-bord',
    type: 'form-fields',
    title: 'Tabloul de bord · Cele 7 funcții',
    instructions:
      'Un singur indicator de rezultat pe fiecare din cele 7 funcții ale firmei. Țintă + Realizat + Responsabil pentru fiecare. Când o cifră devine roșie, o desfaci — dar nu monitorizezi zilnic sub-indicatorii.',
    fields: [
      { id: 'tb_firma', type: 'input', label: 'Numele firmei', placeholder: 'ex: Firma SRL' },
      { id: 'tb_saptamana', type: 'input', label: 'Săptămâna', placeholder: 'ex: 20–26 iulie 2026' },

      { id: 'tb_exemplu_info', type: 'info', text: 'EXEMPLU (o firmă cu toate funcțiile active): 1·Echipă — Retenție 90% țintă / 93% realizat 🟢 · 2·Vânzări — Venit 400k țintă / 356k 🔴 · 3·Finanțe — Cash >200k / 245k 🟢 · 4·Producție — Livrări la timp 95% / 91% 🟡 · 5·Calitate — Reclamații <5 / 3 🟢 · 6·PR — Creștere +800 / +610 🟡 · 7·Conducere — Profit net 80k / 61k 🔴. Ochiul merge direct la cele două roșii. Nu citești numere, vezi unde arde.' },

      { id: 'tb_f1_info', type: 'info', text: '1 · CONSTRUCȚIA ECHIPEI — indicator de rezultat pentru cum ține echipa (ex: rata de retenție).' },
      { id: 'tb_f1_ind', type: 'input', label: '1 · Indicatorul', placeholder: 'ex: Rata de retenție a angajaților' },
      { id: 'tb_f1_tinta', type: 'input', label: '1 · Ținta', placeholder: 'ex: 90%' },
      { id: 'tb_f1_real', type: 'input', label: '1 · Realizat', placeholder: 'ex: 93%' },
      { id: 'tb_f1_resp', type: 'input', label: '1 · Responsabil', placeholder: 'Cine completează această cifră.' },

      { id: 'tb_f2_info', type: 'info', text: '2 · MARKETING ȘI VÂNZĂRI — un singur indicator (venit din vânzări). Când e roșu, îl desfaci: lead-uri calificate + conversie.' },
      { id: 'tb_f2_ind', type: 'input', label: '2 · Indicatorul', placeholder: 'ex: Venit din vânzări pe lună' },
      { id: 'tb_f2_tinta', type: 'input', label: '2 · Ținta', placeholder: 'ex: 400.000' },
      { id: 'tb_f2_real', type: 'input', label: '2 · Realizat', placeholder: 'ex: 356.000' },
      { id: 'tb_f2_resp', type: 'input', label: '2 · Responsabil', placeholder: '' },

      { id: 'tb_f3_info', type: 'info', text: '3 · FINANȚE — indicator de sănătate financiară (ex: cash flow disponibil).' },
      { id: 'tb_f3_ind', type: 'input', label: '3 · Indicatorul', placeholder: 'ex: Cash flow disponibil' },
      { id: 'tb_f3_tinta', type: 'input', label: '3 · Ținta', placeholder: 'ex: > 200.000' },
      { id: 'tb_f3_real', type: 'input', label: '3 · Realizat', placeholder: 'ex: 245.000' },
      { id: 'tb_f3_resp', type: 'input', label: '3 · Responsabil', placeholder: '' },

      { id: 'tb_f4_info', type: 'info', text: '4 · PRODUCȚIE / SERVICIU — livrări la timp și la calitate.' },
      { id: 'tb_f4_ind', type: 'input', label: '4 · Indicatorul', placeholder: 'ex: % livrări la timp și la calitate' },
      { id: 'tb_f4_tinta', type: 'input', label: '4 · Ținta', placeholder: 'ex: 95%' },
      { id: 'tb_f4_real', type: 'input', label: '4 · Realizat', placeholder: 'ex: 91%' },
      { id: 'tb_f4_resp', type: 'input', label: '4 · Responsabil', placeholder: '' },

      { id: 'tb_f5_info', type: 'info', text: '5 · CALITATEA — reclamații / retururi / refaceri.' },
      { id: 'tb_f5_ind', type: 'input', label: '5 · Indicatorul', placeholder: 'ex: Reclamații pe lună' },
      { id: 'tb_f5_tinta', type: 'input', label: '5 · Ținta', placeholder: 'ex: < 5' },
      { id: 'tb_f5_real', type: 'input', label: '5 · Realizat', placeholder: 'ex: 3' },
      { id: 'tb_f5_resp', type: 'input', label: '5 · Responsabil', placeholder: '' },

      { id: 'tb_f6_info', type: 'info', text: '6 · PR ȘI IMAGINEA — creștere audiență relevantă / mențiuni / reach.' },
      { id: 'tb_f6_ind', type: 'input', label: '6 · Indicatorul', placeholder: 'ex: Creștere audiență relevantă' },
      { id: 'tb_f6_tinta', type: 'input', label: '6 · Ținta', placeholder: 'ex: +800' },
      { id: 'tb_f6_real', type: 'input', label: '6 · Realizat', placeholder: 'ex: +610' },
      { id: 'tb_f6_resp', type: 'input', label: '6 · Responsabil', placeholder: '' },

      { id: 'tb_f7_info', type: 'info', text: '7 · CONDUCEREA — profit net / marjă / obiectiv strategic.' },
      { id: 'tb_f7_ind', type: 'input', label: '7 · Indicatorul', placeholder: 'ex: Profit net lunar' },
      { id: 'tb_f7_tinta', type: 'input', label: '7 · Ținta', placeholder: 'ex: 80.000' },
      { id: 'tb_f7_real', type: 'input', label: '7 · Realizat', placeholder: 'ex: 61.000' },
      { id: 'tb_f7_resp', type: 'input', label: '7 · Responsabil', placeholder: '' },

      { id: 'tb_desfacere_info', type: 'info', text: 'REGULA DESFACERII — când un indicator e roșu, îl desfaci ca să vezi unde s-a rupt lanțul. Ex: Vânzări roșu → puține lead-uri = problemă la marketing; multe lead-uri + conversie mică = problemă la vânzare. Desfaci doar ca să diagnostichezi, NU ca să monitorizezi zilnic.' },
      { id: 'tb_desfacere', type: 'textarea', label: 'Aplică regula pentru firma ta: ce indicator e roșu acum și cum îl desfaci?', placeholder: 'Indicator roșu: ...\nCum îl desfac (2–3 sub-indicatori): ...' },

      { id: 'tb_raport_info', type: 'info', text: 'SISTEMUL DE RAPORTARE — fiecare responsabil își pune propria cifră (nu proprietarul), până la un moment fix înainte de ședința săptămânală. Lângă cifră, 3 întrebări: ce s-a făcut, ce rezultat, ce blocaje.' },
      { id: 'tb_cine', type: 'input', label: 'Cine completează', placeholder: 'ex: Fiecare responsabil își pune propria cifră' },
      { id: 'tb_cand', type: 'input', label: 'Când (termen limită)', placeholder: 'ex: Vineri, 18:00' },
      { id: 'tb_intrebari', type: 'textarea', label: 'Cele 3 întrebări lângă cifră', placeholder: '1. Ce s-a făcut?\n2. Ce rezultat?\n3. Ce blocaje?' },
    ],
  },

  // ex-7-1 — L18 „Ce e delegarea reală" · Testul celor 3 ingrediente
  {
    exerciseId: 'ex-7-1-trei-ingrediente',
    type: 'form-fields',
    title: 'Testul celor trei ingrediente',
    instructions:
      'Delegarea reală are 3 ingrediente: responsabilitate pentru un REZULTAT, AUTORITATE de decizie și un PROCES SCRIS. Treci fiecare rol prin test — aici te păcălești cel mai ușor.',
    fields: [
      { id: 'ti_info', type: 'info', text: 'DE CE FACI ASTA: Descoperi, rol cu rol, unde ai delegat cu adevărat și unde doar ai mutat munca lângă tine. Nu poți preda cheile până nu vezi care uși le ții încă în mână.' },
      {
        id: 'ti_tabel',
        type: 'dynamic-table',
        label: 'Rolurile / oamenii cărora crezi că le-ai delegat ceva',
        columns: ['Rol / Om', 'Răspunde de un rezultat? (DA/NU)', 'Are autoritate să decidă? (DA/NU)', 'Are proces scris? (DA/NU)'],
        addLabel: 'Adaugă rol',
      },
      { id: 'ti_test_info', type: 'info', text: '⚑ TESTUL CINSTIT: pentru fiecare rol, imaginează-ți că pleci două săptămâni complet. Ce s-ar rupe la acel rol? Dacă ceva s-ar bloca așteptând decizia ta — acolo nu ai delegat, lipsește autoritatea.' },
      { id: 'ti_test', type: 'textarea', label: 'Ce s-ar rupe dacă ai pleca 2 săptămâni?', placeholder: 'Rol cu rol: ce se blochează și de ce.' },
      { id: 'ti_a', type: 'textarea', label: 'a. La care roluri lipsește cel puțin un ingredient?', placeholder: 'Acolo nu ai delegat — ai mutat sarcina lângă tine.' },
      { id: 'ti_b', type: 'textarea', label: 'b. Care ingredient lipsește cel mai des la tine?', placeholder: 'Autoritatea / rezultatul clar / procesul scris — acela e tiparul tău de corectat.' },
      { id: 'ti_final', type: 'info', text: '✓ CE AI LA FINAL: O hartă clară a rolurilor unde delegarea ta e reală și unde e falsă — și tiparul pe care îl repeți.' },
    ],
  },

  // ex-7-2 — L19 „Cum ieși treptat din operațional" · Planul primei retrageri
  {
    exerciseId: 'ex-7-2-plan-retragere',
    type: 'form-fields',
    title: 'Planul primei tale retrageri',
    instructions:
      'Construiește planul de retragere pentru UN singur proces — primul. Pas cu pas, în ordinea din lecție: alegi procesul, transferi complet, confirmi în rodaj, faci pasul înapoi.',
    fields: [
      { id: 'pr_info', type: 'info', text: 'DE CE FACI ASTA: Ieși cu un plan concret, nu cu o intenție. După acest exercițiu știi exact ce proces predai primul, cui, ce transferi și când faci pasul înapoi — gata de pornit săptămâna asta.' },

      { id: 'pr_a_info', type: 'info', text: 'PASUL A · ALEGEREA PROCESULUI — trece cele 3 criterii. Dacă vreunul nu e bifat, alege alt proces pentru început.' },
      {
        id: 'pr_criterii',
        type: 'checkboxes',
        label: 'Cele 3 criterii',
        options: [
          'Risc controlat — dacă omul greșește la început, firma nu se scufundă',
          'Om aproape gata — am deja pe cineva care îl poate prelua, nu angajez de la zero',
          'Ușor de scris — procesul se poate pune pe hârtie, nu depinde de mii de nuanțe din capul meu',
        ],
      },
      { id: 'pr_proces', type: 'input', label: 'Procesul ales', placeholder: 'ex: Gestiunea stocurilor' },
      { id: 'pr_responsabil', type: 'input', label: 'Responsabilul căruia îi predau', placeholder: 'ex: Șeful de depozit — Andrei' },
      { id: 'pr_data', type: 'input', label: 'Data începerii predării', placeholder: 'ex: 03.08.2026' },

      { id: 'pr_b_info', type: 'info', text: 'PASUL B · TRANSFERUL COMPLET — un transfer incomplet e cauza numărul unu a eșecului. Bifează ce ai deja și notează concret ce mai lipsește.' },
      {
        id: 'pr_transfer',
        type: 'checkboxes',
        label: 'Cele 4 lucruri de transferat',
        options: [
          'Cunoștințele — procesul e scris (SOP), îl poate reciti fără mine',
          'Accesul — are instrumentele, conturile, datele din prima zi',
          'KPI și raportare — știm amândoi ce cifră și când raportează',
          'Supravegherea — am stabilit cât de des verific la început',
        ],
      },
      { id: 'pr_transfer_detalii', type: 'textarea', label: 'Concret, la procesul meu: ce anume am / ce mai lipsește', placeholder: 'Cunoștințe: ...\nAcces: ...\nKPI și raportare: ...\nSupraveghere: ...' },

      { id: 'pr_c_info', type: 'info', text: 'PASUL C · CONFIRMAREA — perioada de rodaj. În primele săptămâni ești aproape, nu deasupra. Corectați împreună golurile rămase cât sunt mici.' },
      { id: 'pr_rodaj', type: 'input', label: 'Cât durează rodajul (câte săptămâni supraveghez mai atent)', placeholder: 'ex: 3 săptămâni' },
      { id: 'pr_goluri', type: 'textarea', label: 'Ce goluri din transfer au apărut și le-am astupat', placeholder: 'Ce a lipsit din SOP, acces sau înțelegere.' },
      { id: 'pr_intrebari', type: 'textarea', label: 'Ce întrebări a avut responsabilul cel mai des', placeholder: 'Astea arată exact unde procesul nu era clar.' },

      { id: 'pr_d_info', type: 'info', text: 'PASUL D · PASUL ÎNAPOI — nu te retragi când te simți gata; sentimentul te ține agățat. Te retragi când cifra e bună constant, fără tine.' },
      { id: 'pr_cifra', type: 'input', label: 'Cifra din tablou care îmi spune că procesul merge fără mine', placeholder: 'ex: zero rupturi de stoc pe produsele cheie' },
      { id: 'pr_cicluri', type: 'input', label: 'Câte cicluri bune la rând aștept înainte să mă retrag complet', placeholder: 'ex: 4 săptămâni consecutive (nu unul — câteva)' },
      {
        id: 'pr_verificare',
        type: 'checkboxes',
        label: 'Verificarea finală înainte de pasul înapoi',
        options: [
          'Cifra a fost bună mai multe cicluri la rând, fără intervenția mea',
          'Responsabilul a rezolvat singur situațiile care au apărut',
          'Nu am mai fost întrebat despre decizii care sunt acum ale lui',
        ],
      },
      { id: 'pr_test_info', type: 'info', text: '⚑ TESTUL PLANULUI: citește planul și întreabă-te — aș putea să îl dau altcuiva să îl execute mâine, fără să mai explic nimic din gură? Dacă nu, mai e o gaură de astupat înainte să predai.' },
      { id: 'pr_final', type: 'info', text: '✓ CE AI LA FINAL: Planul concret al primei tale predări — proces, responsabil, transfer, cifră și momentul pasului înapoi. Companion tipăribil: Documentul 10 · Plan de predare a unui proces.' },
    ],
  },

  // ex-7-3 — L20 „Greșelile controlate" · Cei 5 de ce
  {
    exerciseId: 'ex-7-3-cinci-de-ce',
    type: 'form-fields',
    title: 'Cei 5 de ce pe o greșeală reală',
    instructions:
      'Ia o greșeală reală, recentă, din firma ta — una care te-a enervat sau te-a costat. Treci-o prin metoda completă: de la „cine e vinovat" la „ce reparăm în sistem".',
    fields: [
      { id: 'cd_info', type: 'info', text: 'DE CE FACI ASTA: Exersezi pe o greșeală adevărată trecerea de la vinovat la sistem. Când prinzi metoda o dată, o aplici la orice greșeală de acum înainte — și firma începe să se îmbunătățească singură.' },
      { id: 'cd_1', type: 'textarea', label: '1 · Ce s-a întâmplat, concret', placeholder: 'Două-trei propoziții. Fapte, nu interpretări.' },
      { id: 'cd_2', type: 'textarea', label: '2 · Care a fost primul tău reflex?', placeholder: 'Ai căutat vinovatul sau gaura din sistem? Fii cinstit.' },
      { id: 'cd_de_ce_info', type: 'info', text: '3 · APLICĂ CEI 5 DE CE — pornești de la greșeală și întrebi „de ce" până ajungi la cauza reală din sistem. Fiecare răspuns devine întrebarea următoare.' },
      { id: 'cd_dc1', type: 'input', label: 'De ce 1', placeholder: 'De ce s-a întâmplat?' },
      { id: 'cd_dc2', type: 'input', label: 'De ce 2', placeholder: 'Și de ce s-a întâmplat asta?' },
      { id: 'cd_dc3', type: 'input', label: 'De ce 3', placeholder: '' },
      { id: 'cd_dc4', type: 'input', label: 'De ce 4', placeholder: '' },
      { id: 'cd_dc5', type: 'input', label: 'De ce 5', placeholder: 'Aici ar trebui să apară cauza de sistem.' },
      { id: 'cd_4', type: 'textarea', label: '4 · Cauza reală pe care ai găsit-o. E în sistem sau în om?', placeholder: 'Aproape mereu e în sistem.' },
      { id: 'cd_5', type: 'textarea', label: '5 · Ce corectezi concret în sistem și în ce SOP actualizezi reparația?', placeholder: 'Reparația + SOP-ul actualizat, ca să rămână permanentă.' },
      { id: 'cd_test_info', type: 'info', text: '⚑ TESTUL REPARAȚIEI: după corectarea asta, greșeala se mai poate întâmpla cu următorul om care face procesul? Dacă da — nu ai reparat sistemul, doar ai cârpit omul. Sapă mai adânc.' },
      {
        id: 'cd_registru',
        type: 'dynamic-table',
        label: 'Registrul de greșeli — o linie pentru fiecare greșeală importantă',
        columns: ['Data', 'Ce s-a întâmplat', 'Cauza reală (5 de ce)', 'Ce am reparat în sistem', 'SOP actualizat'],
        addLabel: 'Adaugă linie',
      },
      { id: 'cd_final', type: 'info', text: '✓ Bucla completă: Apare → Sapi (5 de ce) → Repari sistemul și actualizezi SOP-ul → Notezi în registru → Nu se mai repetă. Companion tipăribil: Documentul 11 · Registrul de greșeli.' },
    ],
  },

  // ─── SĂPTĂMÂNA 8 — Etapa 6 · Recepția Finală ─────────────────────────────────

  // ex-8-1 — L21 „De la a construi la a conduce" · Recepția finală a firmei tale
  {
    exerciseId: 'ex-8-1-receptia-finala',
    type: 'form-fields',
    title: 'Recepția finală a firmei tale',
    instructions:
      'Nu mai construiești nimic nou astăzi. Verifici că piesele construite în cele 5 etape lucrează împreună, ca un singur organism. La final ai o radiografie clară: ce merge, ce mai ai de întărit și cine devii de acum.',
    fields: [
      { id: 'rf_info', type: 'info', text: 'DE CE FACI ASTA: Până acum ai verificat fiecare piesă separat — fișa de post, SOP-ul, KPI-ul. Recepția verifică altceva: că fluxul curge de la un capăt la altul fără să te oprească pe tine la mijloc.' },

      { id: 'rf_a_info', type: 'info', text: 'PASUL A · TESTUL DE FLUX — alege un flux real (de la lead la încasare) și urmărește-l pas cu pas. La fiecare pas notează cine îl face și dacă se oprește în tine.' },
      { id: 'rf_flux', type: 'input', label: 'Fluxul pe care îl verific', placeholder: 'ex: de la lead la încasare' },
      {
        id: 'rf_flux_tabel',
        type: 'dynamic-table',
        label: 'Pașii fluxului',
        columns: ['Pasul', 'Cine îl face', 'Se blochează în mine? (DA/NU)', 'Ce lipsește ca să nu se mai blocheze'],
        addLabel: 'Adaugă pas',
      },
      { id: 'rf_blocaje', type: 'textarea', label: 'Unde s-a oprit fluxul în tine', placeholder: 'Scrie punctele concrete în care tu ai fost liantul.' },

      { id: 'rf_b_info', type: 'info', text: 'PASUL B · CELE 6 SEMNE — bifează doar ce e adevărat astăzi, nu ce ți-ai dori. Un semn nebifat nu e un eșec, e o hartă.' },
      {
        id: 'rf_semne',
        type: 'checkboxes',
        label: 'Semnele recepției reușite',
        options: [
          'Deciziile zilnice se iau fără mine — oamenii au autoritate și o folosesc',
          'Cifrele vin la mine singure, în tablou — nu le mai adun eu întrebând',
          'Când apare o problemă, responsabilul funcției o rezolvă, nu eu',
          'Pot lipsi câteva zile și firma merge — am făcut sau aș putea face testul',
          'Ziua mea nu mai e plină de operațional — am timp să gândesc direcția',
          'Nu mai sunt singura sursă de adevăr despre cum merge firma',
        ],
      },

      { id: 'rf_c_info', type: 'info', text: 'PASUL C · HARTA DE ÎNTĂRIRE — pentru fiecare semn nebifat, te întorci punctual la etapa lui. Deciziile tot vin la tine → Delegarea (S7, lipsește autoritatea). Nu vezi cum merge firma fără să întrebi → Contoarele (S6, tabloul e incomplet). Oamenii nu știu cum se face o treabă → Instalațiile (S4, lipsește un SOP). Nu e clar cine răspunde de ce → Pereții (S3, rol neclar). Aluneci mereu înapoi în operațional → Fundația (S1, rolul tău nu e scris clar).' },
      {
        id: 'rf_intarire',
        type: 'dynamic-table',
        label: 'Planul de întărire',
        columns: ['Semnul nebifat', 'Etapa la care mă întorc', 'Ce fac concret', 'Până când'],
        addLabel: 'Adaugă semn',
      },

      { id: 'rf_d_info', type: 'info', text: 'PASUL D · NOUL TĂU ROL — nu ești inutil când firma merge fără tine. Ești liber. Scrie cu ce îți umpli ziua de acum: maxim 5 zone.' },
      { id: 'rf_rol', type: 'textarea', label: 'Cum arată noul meu rol de proprietar', placeholder: 'Câteva rânduri: ce fac, ce nu mai fac, cu ce îmi umplu ziua.' },
      { id: 'rf_zone', type: 'dynamic-table', label: 'Cele maxim 5 zone care rămân ale mele', columns: ['Zona', 'Ce fac concret acolo', 'Cât timp pe săptămână'], addLabel: 'Adaugă zonă' },
      { id: 'rf_test_info', type: 'info', text: '⚑ TESTUL ADEVĂRAT: dacă ai pleca două săptămâni, complet deconectat — ce s-ar rupe? Dacă răspunsul e „nimic esențial", ai reușit ce încearcă majoritatea antreprenorilor toată viața.' },
      { id: 'rf_absenta', type: 'textarea', label: 'Ce s-ar rupe dacă aș pleca 2 săptămâni, azi', placeholder: 'Fii cinstit. Ce mai scârțâie și la ce etapă e legat.' },
      { id: 'rf_final', type: 'info', text: '✓ CE AI LA FINAL: Radiografia firmei tale — fluxul verificat, semnele bifate, planul de întărire și noul tău rol. Companion tipăribil: Documentul 12 · Fișa de recepție finală.' },
    ],
  },

  // ex-8-2 — L22 „Ritmul de conducere" · Ritmul meu de conducere
  {
    exerciseId: 'ex-8-2-ritmul-de-conducere',
    type: 'form-fields',
    title: 'Ritmul meu de conducere',
    instructions:
      'Un rol nou fără un ritm nou se pierde. Golul lăsat de operațional se umple cu operațional dacă nu îl umpli tu cu conducere. Pune ritmul în calendar chiar azi.',
    fields: [
      { id: 'rc_info', type: 'info', text: 'DE CE FACI ASTA: Mulți antreprenori ies din operațional și se întorc în trei luni — nu pentru că sistemul cedează, ci pentru că nu au avut cu ce umple locul rămas gol. Ritmul e ce te ține deasupra sistemului.' },

      { id: 'rc_a_info', type: 'info', text: 'PASUL A · ȘEDINȚA SĂPTĂMÂNALĂ — inima ritmului. 30–60 de minute, la aceeași oră, cu aceeași agendă fixă în 4 pași: (1) deschizi tabloul, (2) treci doar pe rândurile roșii — pentru fiecare, cele 3 întrebări: ce s-a făcut, ce rezultat a ieșit, ce te-a blocat, (3) deciziile care se cer de la tine, (4) cine ce face până săptămâna viitoare.' },
      { id: 'rc_sed_zi', type: 'input', label: 'Ziua și ora ședinței', placeholder: 'ex: Luni, 09:00' },
      { id: 'rc_sed_durata', type: 'input', label: 'Durata (max. 60 min)', placeholder: 'ex: 45 minute' },
      { id: 'rc_sed_cine', type: 'textarea', label: 'Cine participă', placeholder: 'Responsabilii de funcții, nu toată echipa.' },
      {
        id: 'rc_sed_agenda',
        type: 'checkboxes',
        label: 'Agenda fixă — confirm că o țin în această ordine',
        options: [
          '1 · Deschid tabloul — 5 minute, toți văd aceleași cifre, fără comentarii',
          '2 · Trec doar pe rândurile roșii — cele 3 întrebări pentru fiecare responsabil',
          '3 · Deciziile care se cer de la mine — doar cele care nu sunt ale lor',
          '4 · Cine ce face până săptămâna viitoare — acțiune + responsabil, notate',
        ],
      },
      { id: 'rc_sed_nu', type: 'info', text: 'CE NU SE FACE ÎN ȘEDINȚĂ: nu le rezolvi tu problemele, nu cobori în detalii operaționale, nu vânezi vinovați la roșu — cauți ce a lipsit din sistem.' },

      { id: 'rc_b_info', type: 'info', text: 'PASUL B · ANALIZA LUNARĂ — 1–2 ore, o dată pe lună. Săptămânal repari ce arde; lunar repari ce face lucrurile să ardă.' },
      { id: 'rc_luna_zi', type: 'input', label: 'Ce zi din lună fac analiza', placeholder: 'ex: prima zi de vineri a lunii' },
      { id: 'rc_luna_q1', type: 'textarea', label: '1 · Ce a fost roșu repetat?', placeholder: 'Un roșu într-o săptămână e incident. Același roșu 3 săptămâni e problemă de sistem sau de om.' },
      { id: 'rc_luna_q2', type: 'textarea', label: '2 · Ce arată registrul de greșeli?', placeholder: 'Ce s-a repetat, ce SOP-uri au fost actualizate. Firma s-a îmbunătățit sau doar a mers?' },
      { id: 'rc_luna_q3', type: 'textarea', label: '3 · Țintele mai sunt corecte?', placeholder: 'Toți verzi de 3 luni = ținte prea mici. Roșu constant cu efort real = țintă nerealistă sau KPI prost.' },
      { id: 'rc_luna_q4', type: 'textarea', label: '4 · Unde mă trage înapoi firma?', placeholder: 'În ce zonă am fost cel mai des chemat luna asta. Acolo e etapa de întărit.' },

      { id: 'rc_c_info', type: 'info', text: 'PASUL C · CALENDARUL DE CONDUCERE — dacă nu e în calendar, nu există. Blocul pe care îl sare toată lumea e cel mai valoros: 2 ore de gândire, singur, fără telefon.' },
      {
        id: 'rc_blocuri',
        type: 'dynamic-table',
        label: 'Blocurile mele din calendar',
        columns: ['Blocul', 'Când (zi și oră)', 'Cât durează', 'Pus în calendar? (DA/NU)'],
        addLabel: 'Adaugă bloc',
      },
      { id: 'rc_blocuri_info', type: 'info', text: 'Blocurile de referință: privirea la tablou (zilnic, 5 min) · ședința de conducere (săptămânal, 30–60 min) · unu la unu cu responsabilii (lunar, 30 min fiecare) · analiza lunară (lunar, 1–2 ore) · timp de gândire (săptămânal, 2 ore, singur, fără telefon).' },
      { id: 'rc_gandire', type: 'textarea', label: 'Cum îmi apăr blocul de gândire', placeholder: 'Ce reguli îmi pun ca să nu îl mut și să nu îl anulez.' },

      { id: 'rc_d_info', type: 'info', text: 'PASUL D · DISCIPLINA — alunecarea e ușor de oprit la început și grea după trei luni.' },
      {
        id: 'rc_semnale',
        type: 'checkboxes',
        label: 'Semnalele că alunec înapoi în operațional (bifez ce recunosc deja la mine)',
        options: [
          'Răspund la întrebări care nu sunt ale mele — și mi se pare normal',
          'Iau decizii peste responsabili, „ca să meargă mai repede"',
          'Ședința săptămânală se amână sau se anulează pentru că „e aglomerat"',
          'Nu mai am timp de blocul de gândire, săptămână după săptămână',
          'Mă uit la tablou mai rar, pentru că oricum știu eu ce se întâmplă',
          'Oamenii au început iar să vină la mine, nu la responsabilul lor',
        ],
      },
      { id: 'rc_regula', type: 'textarea', label: 'Regula mea de disciplină, scrisă la vedere', placeholder: 'ex: Când vine o decizie care nu e a mea, nu o iau. „Asta o decide [rolul], vorbește cu el." De fiecare dată.' },
      { id: 'rc_test_info', type: 'info', text: '⚑ TESTUL RITMULUI: deschide calendarul de săptămâna viitoare. Dacă ședința, privirea la tablou și cele 2 ore de gândire nu sunt deja acolo, ritmul nu există încă — există doar intenția.' },
      { id: 'rc_final', type: 'info', text: '✓ CE AI LA FINAL: Un calendar de proprietar, nu de executant. Companion tipăribil: Documentul 13 · Ritmul de conducere.' },
    ],
  },

  // ex-8-3 — L23 „Scalarea și închiderea" · Unde ai ajuns și ce crești primul
  {
    exerciseId: 'ex-8-3-scalarea-si-inchiderea',
    type: 'form-fields',
    title: 'Unde ai ajuns și ce crești primul',
    instructions:
      'Ultimul exercițiu al practicumului. Două lucruri: decizi ce crești primul, citind din tablou, și te uiți înapoi la tot ce ai construit în opt săptămâni.',
    fields: [
      { id: 'sc_info', type: 'info', text: 'DE CE FACI ASTA: Creșterea nu creează haosul — îl scoate la suprafață și îl amplifică. Ce scârțâie la douăzeci de clienți se rupe la patruzeci. Peste un sistem ca al tău, un client în plus adaugă doar volum.' },

      { id: 'sc_a_info', type: 'info', text: 'PASUL A · GÂTUL DE STICLĂ — viteza întregului lanț e dată de veriga cea mai slabă. Înainte să crești, lărgește strâmtoarea; nu împinge și mai tare partea care merge deja bine.' },
      { id: 'sc_veriga', type: 'input', label: 'Veriga cea mai slabă, citită din tablou', placeholder: 'ex: producția — 60 comenzi/lună față de 100 vândute' },
      { id: 'sc_dovada', type: 'textarea', label: 'Ce cifră din tablou îmi arată asta', placeholder: 'KPI-ul concret și valoarea lui.' },
      { id: 'sc_largire', type: 'textarea', label: 'Cum lărgesc strâmtoarea', placeholder: 'Ce fac concret: om în plus, proces schimbat, utilaj, SOP nou.' },

      { id: 'sc_b_info', type: 'info', text: 'PASUL B · CE FEL DE CREȘTERE ALEG — mai mult volum (aceiași oameni, mai mulți clienți; cere procese care nu depind de tine și contoare) · oameni în plus (dublezi roluri; cere fișe de post și SOP-uri bune) · replicare (a doua locație/linie; cere tot sistemul scris + oameni care conduc în locul tău). Sfat: nu sări la replicare.' },
      {
        id: 'sc_fel',
        type: 'checkboxes',
        label: 'Felul de creștere pe care îl aleg pentru următoarele luni',
        options: [
          'Mai mult volum — aceiași oameni, aceleași procese, mai mulți clienți',
          'Oameni în plus — dublez roluri existente',
          'Replicare — a doua locație / altă linie de business',
        ],
      },
      { id: 'sc_cere', type: 'textarea', label: 'Ce îmi cere asta de la sistem și ce am deja pregătit', placeholder: 'Ce e gata și ce mai trebuie întărit înainte să pornesc.' },
      { id: 'sc_prim_pas', type: 'input', label: 'Primul pas concret, în următoarele 30 de zile', placeholder: 'ex: angajez al doilea om în producție până pe 30.09' },

      { id: 'sc_c_info', type: 'info', text: 'PASUL C · PRIVIREA ÎNAPOI — pentru fiecare etapă, scrie ce ai construit efectiv. Uită-te la ce ai făcut, nu la ce nu ai făcut.' },
      { id: 'sc_e1', type: 'textarea', label: 'Fundația (S1–2) — ce am construit', placeholder: 'Ce am clarificat despre ce fac eu și ce nu mai fac.' },
      { id: 'sc_e2', type: 'textarea', label: 'Pereții portanți (S3) — ce am construit', placeholder: 'Organigrama, fișele de post.' },
      { id: 'sc_e3', type: 'textarea', label: 'Instalațiile (S4–5) — ce am construit', placeholder: 'Procesele scrise, SOP-urile, instrucțiunile.' },
      { id: 'sc_e4', type: 'textarea', label: 'Contoarele (S6) — ce am construit', placeholder: 'KPI-urile vii și tabloul de bord.' },
      { id: 'sc_e5', type: 'textarea', label: 'Predarea cheilor (S7) — ce am construit', placeholder: 'Ce am delegat cu adevărat, registrul de greșeli.' },
      { id: 'sc_e6', type: 'textarea', label: 'Recepția finală (S8) — ce am construit', placeholder: 'Recepția, noul rol, ritmul de conducere.' },

      { id: 'sc_d_info', type: 'info', text: 'PASUL D · CINE AI DEVENIT — casa se poate schimba. Competența rămâne. Acum, când vezi o problemă, nu te mai întrebi cine o rezolvă repede, ci ce lipsește din sistem.' },
      { id: 'sc_inainte', type: 'textarea', label: 'Cum arăta ziua mea acum 8 săptămâni', placeholder: 'Sincer, cum era.' },
      { id: 'sc_acum', type: 'textarea', label: 'Cum arată ziua mea acum', placeholder: 'Ce s-a schimbat concret.' },
      { id: 'sc_urmator', type: 'textarea', label: 'Ce implementez în următoarele 30 de zile', placeholder: 'Dacă nu ai implementat tot — alege un singur lucru și pornește de acolo.' },
      { id: 'sc_final', type: 'info', text: '✓ Ai construit un sistem. Dar mai important: ai devenit omul care știe să construiască sisteme. Materialele, lecțiile și templateurile rămân la tine — te poți întoarce oricând, din „Materialele mele" și din Bibliotecă.' },
    ],
  },
];

export function getExerciseTemplate(exerciseId: string): ExerciseTemplate | undefined {
  return EXERCISE_TEMPLATES.find((t) => t.exerciseId === exerciseId);
}

// Registrul complet, pe cursuri. Id-urile sunt unice global (vezi REGULA ID-URILOR),
// deci o singură listă e suficientă pentru căutarea după id.
export const EXERCISE_TEMPLATES: ExerciseTemplate[] = [
  ...BUSINESS_EXERCISE_TEMPLATES,
  ...START_EXERCISE_TEMPLATES,
];
