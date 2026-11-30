// Diagnosticul cursului START.
//
// Audiență complet diferită de Business: oameni care nu au încă o afacere funcțională.
// Întrebările nu măsoară maturitatea unei firme, ci trei lucruri: în care dintre cele
// 3 segmente din metodologie se încadrează omul, cât de departe e de o validare reală,
// și dacă e de fapt eligibil pentru START sau ar trebui să meargă direct în BUSINESS.
//
// Câteva întrebări au răspuns liber intenționat. Ele nu se scorează — sunt materialul
// cu care mentorul intră în primul apel fără să mai sape prin platformă.
import type { QuizDefinition, QuizQuestion } from './types';
import { generateStartProfile } from '../startQuizProfile';

const RESTART_OPTION = 'Am pornit ceva înainte, n-a mers, vreau s-o iau corect de la capăt';

const START_QUESTIONS: QuizQuestion[] = [
  // ── Bloc 1 · Unde ești acum ────────────────────────────────────────────────
  {
    id: 's1', block: 'Unde ești acum', blockNum: 1,
    question: 'Care descrie cel mai bine situația ta acum?',
    type: 'radio',
    options: [
      'Pornesc de la zero, fără o idee clară încă',
      'Am o idee, dar n-am executat încă nimic concret',
      'Am un skill sau o meserie și lucrez pe cont propriu cu clienți',
      'Construiesc un produs digital: aplicație, platformă, tool',
      RESTART_OPTION,
      'Am deja o afacere cu venituri recurente și clienți stabili',
    ],
  },
  {
    id: 's2', block: 'Unde ești acum', blockNum: 1,
    question: 'În ultimele 30 de zile, câți clienți ți-au plătit?',
    type: 'radio',
    options: ['Niciunul, n-am vândut încă nimic', 'Niciunul acum, dar am vândut în trecut', '1–3', '4–10', 'Peste 10'],
  },
  {
    id: 's3', block: 'Unde ești acum', blockNum: 1,
    question: 'Cât îți aduce acum, pe lună, afacerea sau ideea ta? (aproximativ)',
    hint: 'Dacă lucrezi în altă monedă, alege echivalentul.',
    type: 'radio',
    options: ['0, încă nu aduce bani', 'Sub 5.000 MDL', '5.000–20.000 MDL', '20.000–50.000 MDL', 'Peste 50.000 MDL', 'Prefer să nu spun'],
  },
  {
    id: 's4', block: 'Unde ești acum', blockNum: 1,
    question: 'Din ce trăiești acum?',
    type: 'select',
    options: ['Sunt angajat', 'Freelancing / proiecte', 'Sunt student', 'Am firma mea', 'Nu am venit stabil acum'],
    allowOther: true,
  },

  // ── Bloc 2 · Ideea și piața ────────────────────────────────────────────────
  {
    id: 's5', block: 'Ideea și piața', blockNum: 2,
    question: 'Descrie în 2–3 propoziții ce vinzi sau vrei să vinzi, cui și ce problemă rezolvi.',
    type: 'text',
  },
  {
    id: 's6', block: 'Ideea și piața', blockNum: 2,
    question: 'Cu câți oameni din publicul tău țintă ai vorbit efectiv despre problema pe care o rezolvi?',
    type: 'radio',
    options: ['Cu niciunul', 'Cu 1–3, mai mult prieteni și cunoscuți', 'Cu 4–9 persoane din afara cercului meu', 'Cu 10 sau mai mulți'],
  },
  {
    id: 's7', block: 'Ideea și piața', blockNum: 2,
    question: 'Ce dovezi ai, până acum, că piața asta există?',
    type: 'multi', maxSelect: 5, minSelect: 1,
    options: [
      'Există concurenți activi care vând deja',
      'Am găsit grupuri online unde oamenii discută problema',
      'Am citit recenzii negative la soluțiile existente',
      'Cineva mi-a spus direct că ar plăti',
      'Nu am încă nicio dovadă, merg pe intuiție',
    ],
  },
  {
    id: 's8', block: 'Ideea și piața', blockNum: 2,
    question: 'Cui i-ai vinde, cel mai concret cu putință?',
    type: 'radio',
    options: ['Oricui are nevoie de asta', 'Unui grup larg, dar știu aproximativ cine', 'Unui segment îngust, pe care îl pot descrie exact'],
  },

  // ── Bloc 3 · Ce te oprește ─────────────────────────────────────────────────
  {
    id: 's9', block: 'Ce te oprește', blockNum: 3,
    question: 'Care e frica ta principală legată de pornire?',
    type: 'radio',
    options: [
      'Să pornesc greșit și să pierd tot ce investesc: timp, bani, energie',
      'Că fără mine nu există venituri, oricât aș construi',
      'Că cineva îmi ia ideea înainte s-o lansez',
      'Că nu sunt suficient de bun ca să concurez cu cei mari',
      'Că o să muncesc mult și n-o să iasă nimic, ca data trecută',
    ],
  },
  {
    id: 's10', block: 'Ce te oprește', blockNum: 3,
    question: 'Ce te-a ținut pe loc până acum?',
    type: 'multi', maxSelect: 3, minSelect: 1, allowOther: true,
    options: [
      'Nu știu de unde să încep, ce fac primul și ce fac al doilea',
      'Nu am bani de investit',
      'Nu am timp, jobul îmi ia tot',
      'Simt că mai am de învățat înainte să încep',
      'Mi-e frică de eșec',
      'Am încercat și n-a mers, nu știu ce am greșit',
    ],
  },
  {
    id: 's11', block: 'Ce te oprește', blockNum: 3,
    question: 'Ce crezi acum că s-a întâmplat data trecută, când n-a mers?',
    type: 'text',
    showIf: a => a['s1'] === RESTART_OPTION,
  },

  // ── Bloc 4 · Cum lucrezi ───────────────────────────────────────────────────
  {
    id: 's12', block: 'Cum lucrezi', blockNum: 4,
    question: 'Ai scris vreodată, pe hârtie sau digital, cum funcționează ce faci, pas cu pas?',
    type: 'radio',
    options: ['Nu, totul e în capul meu', 'Am niște notițe răzlețe', 'Am scris unul-două procese', 'Da, am procesele documentate'],
  },
  {
    id: 's13', block: 'Cum lucrezi', blockNum: 4,
    question: 'Cum folosești AI-ul acum în munca ta?',
    type: 'radio',
    options: ['Deloc', 'Ocazional, când îmi amintesc', 'Zilnic, pentru task-uri simple', 'Am procese construite în jurul lui'],
  },
  {
    id: 's14', block: 'Cum lucrezi', blockNum: 4,
    question: 'Câte ore pe săptămână poți aloca real acestui program?',
    type: 'slider', min: 2, max: 25,
    labels: { 2: '2 = foarte puțin', 25: '25 = e prioritatea mea' },
  },

  // ── Bloc 5 · Obiectivul tău ────────────────────────────────────────────────
  {
    id: 's15', block: 'Obiectivul tău', blockNum: 5,
    question: 'Care e obiectivul tău principal pentru cele 12 săptămâni?',
    type: 'radio',
    options: [
      'Prima vânzare reală',
      'Un număr anume de clienți plătitori',
      'O ofertă clară, cu preț, testată pe clienți reali',
      'Să aflu sigur dacă ideea mea are piață',
      'Un venit lunar anume',
      'Procesele afacerii scrise, nu doar în cap',
      'Un plan de marketing pe care să-l pot executa singur',
      'Partea financiară pusă la punct',
    ],
  },
  {
    id: 's16', block: 'Obiectivul tău', blockNum: 5,
    question: 'Cum o să știi la final că a meritat? Scrie rezultatul concret, cu o cifră sau o dovadă.',
    type: 'text',
    examples: [
      '3 clienți plătitori',
      'oferta testată pe 10 oameni, dintre care 2 au cumpărat',
      '15.000 MDL vânzări într-o lună',
      'știu cu date dacă merg mai departe sau schimb ideea',
    ],
  },
  {
    id: 's17', block: 'Obiectivul tău', blockNum: 5,
    question: 'La finalul Modulului 2 afli, din conversații cu oameni reali, că ideea ta nu are piață. Ce faci?',
    type: 'radio',
    options: [
      'Schimb ideea, informația asta mă scutește de luni pierdute',
      'Mai insist puțin, poate n-am vorbit cu oamenii potriviți',
      'Nu știu, m-ar da peste cap',
      'Nu cred că se poate întâmpla asta',
    ],
  },
];

export const START_QUIZ: QuizDefinition = {
  courseId: 'start',
  introTitle: 'De unde pornești',
  introSubtitle:
    'Câteva întrebări despre unde te afli acum. Nu există răspunsuri greșite — există doar răspunsuri sincere, care fac programul să lucreze pentru tine.',
  questions: START_QUESTIONS,
  summaryFields: [
    { label: 'Situația ta', questionId: 's1' },
    { label: 'Clienți (30 zile)', questionId: 's2' },
    { label: 'Venit lunar', questionId: 's3' },
    { label: 'Conversații purtate', questionId: 's6' },
    { label: 'Frica principală', questionId: 's9' },
    { label: 'Ce te-a oprit', questionId: 's10' },
    { label: 'Obiectiv', questionId: 's15' },
    { label: 'Rezultat concret', questionId: 's16' },
  ],
  generateProfile: generateStartProfile,
};
