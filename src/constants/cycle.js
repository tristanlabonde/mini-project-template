// ============================================================
// Constantes métier de l'application MyCycle
// Toutes les valeurs stockées en localStorage utilisent les `id`
// en minuscules (ex: 'medium', 'mild').
// ============================================================

export const CYCLE_PHASES = {
  MENSTRUATION: 'menstruation',
  FOLLICULAR: 'folliculaire',
  OVULATION: 'ovulation',
  LUTEAL: 'lutéale',
  PREMENSTRUAL: 'prémenstruelle',
};

// ============================================================
// Sources médicales fiables — URLs publiques vérifiées (HTTP 200).
// Réutilisées par PHASE_INFO (champ `sources`), HEALTH_SOURCES
// et PREDICTION_NOTE afin que chaque information affichée soit sourcée.
// ============================================================
export const SOURCES = {
  nhsPeriods: {
    name: 'NHS — Periods (règles)',
    url: 'https://www.nhs.uk/conditions/periods/',
  },
  nhsCycle: {
    name: 'NHS — Periods and fertility in the menstrual cycle',
    url: 'https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/',
  },
  nhsFertile: {
    name: 'NHS — Quand suis-je la plus fertile pendant mon cycle ?',
    url: 'https://www.nhs.uk/common-health-questions/pregnancy/when-am-i-most-fertile-during-my-cycle',
  },
  nhsPms: {
    name: 'NHS — Pre-menstrual syndrome (syndrome prémenstruel)',
    url: 'https://www.nhs.uk/conditions/pre-menstrual-syndrome/',
  },
  ameliRegles: {
    name: 'Ameli.fr — Informations et conseils sur les règles',
    url: 'https://www.ameli.fr/assure/sante/themes/puberte/informations-conseils-regles',
  },
  ameliDouleurs: {
    name: 'Ameli.fr — Douleurs pendant les règles (dysménorrhée)',
    url: 'https://www.ameli.fr/assure/sante/themes/regles-douloureuses/douleurs-regles',
  },
  ameliFertilite: {
    name: 'Ameli.fr — Méthodes naturelles de contraception (fenêtre fertile)',
    url: 'https://www.ameli.fr/assure/sante/themes/contraception/methodes-naturelles-contraception',
  },
  onsexprime: {
    name: 'Onsexprime.fr (édité par Santé publique France) — Règles et pertes blanches',
    url: 'https://www.onsexprime.fr/extension/onsexprime/tools/app-regles/index.html',
  },
  onsexprimeGalere: {
    name: 'Onsexprime.fr — « Les règles c\u2019est galère » (SPM, signaux avant les règles)',
    url: 'https://www.onsexprime.fr/les-corps-et-leurs-changements/c-est-quoi-les-regles/les-regles-c-est-galere-je-fais-comment',
  },
  ppMenstruation: {
    name: 'Planned Parenthood — What is menstruation? (ovulation ~14 jours avant les règles)',
    url: 'https://www.plannedparenthood.org/learn/health-and-wellness/menstruation',
  },
  womenshealth: {
    name: 'Office on Women\u2019s Health (USA, .gov) — Your menstrual cycle & ovulation',
    url: 'https://www.womenshealth.gov/menstrual-cycle/your-menstrual-cycle',
  },
};

// ============================================================
// Domaines d'organismes à scandales documentés — INTERDITS comme source.
// Règle « sources éthiques » : on privilégie les institutions publiques
// indépendantes (NHS, Assurance Maladie/Ameli, Santé publique France,
// INSERM…) et on exclut les acteurs privés condamnés pour tromperie sanitaire.
// Ex. Merck & Co. (éditeur du Manuel MSD) : affaire Vioxx, retrait mondial en
// 2004 et condamnation à ~4,85 milliards $ en 2007 → msdmanuals.com blacklisté.
// Le hook .vibe/hooks/source_check_hook.py lit cette liste et bloque tout ajout.
// ============================================================
export const BLOCKED_SOURCE_DOMAINS = [
  'msdmanuals.com', // Merck & Co. — affaire Vioxx
  'merck.com',
  'purduepharma.com', // affaire des opioïdes
];

// Métadonnées d'affichage d'une phase (nom, couleur, icône, description,
// citation `quote` tirée verbatim de `citedSource`, `quoteOriginal` quand la
// source est en anglais et que `quote` est une traduction fidèle).
//
// RÈGLE DE CROISEMENT (obligatoire) : `verifiedBy` liste les sources — au
// moins 2, de domaines différents — ayant confirmé le même fait. On ne cite
// (`citedSource`) qu'un fait présent dans `verifiedBy`.
export const PHASE_INFO = {
  [CYCLE_PHASES.MENSTRUATION]: {
    name: 'Menstruation',
    description: 'Jours de règles',
    // Citation verbatim — Ameli.fr ; fait confirmé aussi par NHS (period =
    // blood + womb lining, 2-7 days, every 21-35 days) et Onsexprime.
    quote:
      '« Phénomène naturel, les règles correspondent à un écoulement sanguin venant de l\u2019utérus. Leur durée, leur abondance et leur fréquence peuvent être très variables d\u2019une personne à l\u2019autre. »',
    citedSource: SOURCES.ameliRegles,
    verifiedBy: [SOURCES.ameliRegles, SOURCES.nhsPeriods, SOURCES.onsexprime],
    color: '#c75a46',
    icon: 'droplet',
    sources: [SOURCES.ameliRegles, SOURCES.nhsPeriods, SOURCES.onsexprime],
  },
  [CYCLE_PHASES.FOLLICULAR]: {
    name: 'Phase folliculaire',
    description: "Préparation à l'ovulation",
    // Traduction fidèle — NHS ; fait confirmé aussi par Ameli (phase
    // folliculaire : FSH, follicules, œstrogènes, épaississement de la muqueuse).
    quote:
      '« À chaque cycle, la hausse du taux d\u2019œstrogènes fait que l\u2019ovaire développe et libère un ovule (ovulation). La paroi de l\u2019utérus commence aussi à s\u2019épaissir. »',
    quoteOriginal:
      'In each cycle, rising levels of the hormone oestrogen cause the ovary to develop and release an egg (ovulation). The womb lining also starts to thicken.',
    citedSource: SOURCES.nhsCycle,
    verifiedBy: [SOURCES.nhsCycle, SOURCES.ameliRegles],
    color: '#e8985e',
    icon: 'sprout',
    sources: [SOURCES.nhsCycle, SOURCES.ameliRegles],
  },
  [CYCLE_PHASES.OVULATION]: {
    name: 'Ovulation',
    description: 'Période fertile',
    // Traduction fidèle — NHS ; le « ~14 jours avant les règles » est confirmé
    // aussi par Planned Parenthood ("about 14 days before your period starts")
    // et ACOG ("about 12 to 14 days before").
    quote:
      '« On est plus susceptible de tomber enceinte autour de l\u2019ovulation (libération d\u2019un ovule). Celle-ci a généralement lieu environ 14 jours avant le début des règles suivantes, mais cela dépend de la durée du cycle menstruel. »',
    quoteOriginal:
      "You're more likely to get pregnant around the time you ovulate (release an egg). This is usually about 14 days before the start of your next period but depends on how long your menstrual cycle is.",
    citedSource: SOURCES.nhsFertile,
    verifiedBy: [SOURCES.nhsFertile, SOURCES.ppMenstruation, SOURCES.womenshealth],
    color: '#c86b85',
    icon: 'sparkles',
    sources: [SOURCES.nhsFertile, SOURCES.nhsCycle, SOURCES.ppMenstruation, SOURCES.womenshealth, SOURCES.ameliFertilite],
  },
  [CYCLE_PHASES.LUTEAL]: {
    name: 'Phase lutéale',
    description: "Après l'ovulation",
    // Citation verbatim — Ameli.fr (12-16 jours) ; NHS confirme aussi
    // ("around 10 to 16 days" entre ovulation et règles).
    quote:
      '« La durée de la phase lutéale, plus constante, est généralement comprise entre 12 et 16 jours. »',
    citedSource: SOURCES.ameliRegles,
    verifiedBy: [SOURCES.ameliRegles, SOURCES.nhsCycle],
    color: '#c99a5b',
    icon: 'moon',
    sources: [SOURCES.ameliRegles, SOURCES.nhsCycle],
  },
  [CYCLE_PHASES.PREMENSTRUAL]: {
    name: 'Phase prémenstruelle',
    description: 'Avant les règles',
    // Traduction fidèle — NHS PMS ; Onsexprime confirme aussi (« le syndrome
    // prémenstruel se manifeste la semaine avant les règles »).
    quote:
      '« Le SPM (syndrome prémenstruel) désigne les symptômes que certaines femmes peuvent ressentir dans les semaines précédant leurs règles. Il peut toucher toute personne ayant ses règles. Les symptômes de chaque femme sont différents et peuvent varier d\u2019un mois à l\u2019autre, mais la plupart des femmes connaissent le SPM à un moment ou à un autre. »',
    quoteOriginal:
      "PMS (premenstrual syndrome) is the name for the symptoms women can experience in the weeks before their period. It can affect anyone who has periods. Each woman's symptoms are different and can vary from month to month, but most women have PMS at some point.",
    citedSource: SOURCES.nhsPms,
    verifiedBy: [SOURCES.nhsPms, SOURCES.onsexprimeGalere],
    color: '#a9746e',
    icon: 'cloud-rain',
    sources: [SOURCES.nhsPms, SOURCES.onsexprimeGalere, SOURCES.ameliDouleurs],
  },
};

// Sources fiables pour aller plus loin (affichées dans les statistiques)
// URLs vérifiées accessibles publiquement — voir SOURCES ci-dessus.
export const HEALTH_SOURCES = [
  {
    ...SOURCES.ameliRegles,
    desc: "Règles, cycle menstruel et conseils — informations officielles de l'Assurance Maladie.",
  },
  {
    ...SOURCES.onsexprime,
    desc: "Site de référence en éducation à la sexualité, édité par Santé publique France.",
  },
  {
    ...SOURCES.nhsCycle,
    desc: "Guide médical britannique : les phases du cycle, l'ovulation et la fertilité.",
  },
  {
    ...SOURCES.nhsPeriods,
    desc: 'Règles : durée, fréquence et signes normaux — service public de santé britannique.',
  },
];

export const MEDICAL_DISCLAIMER =
  "Ces informations sont données à titre éducatif et ne remplacent pas un avis médical. En cas de doute, de douleurs importantes ou de cycle très irrégulier, consultez un médecin, une sage-femme ou un gynécologue.";

// Note affichée sous les prédictions (prochaines règles, ovulation, fenêtre fertile)
export const PREDICTION_NOTE = {
  text: 'Estimations calculées à partir de la moyenne de vos cycles enregistrés — chaque cycle peut arriver plus tôt ou plus tard.',
  source: SOURCES.nhsCycle,
};

export const FLOW_LEVELS = [
  { id: 'spotting', label: 'Spotting' },
  { id: 'light', label: 'Léger' },
  { id: 'medium', label: 'Normal' },
  { id: 'heavy', label: 'Abondant' },
];

export const FLOW_LABELS = Object.fromEntries(
  FLOW_LEVELS.map((f) => [f.id, f.label])
);

export const SEVERITY_LEVELS = [
  { id: 'mild', label: 'Léger' },
  { id: 'medium', label: 'Modéré' },
  { id: 'severe', label: 'Sévère' },
];

export const SEVERITY_LABELS = Object.fromEntries(
  SEVERITY_LEVELS.map((s) => [s.id, s.label])
);

export const SYMPTOM_CATEGORIES = [
  {
    id: 'physical',
    name: 'Physique',
    symptoms: [
      { id: 'cramps', name: 'Douleurs abdominales' },
      { id: 'backache', name: 'Douleurs dorsales' },
      { id: 'headache', name: 'Maux de tête' },
      { id: 'fatigue', name: 'Fatigue' },
      { id: 'bloating', name: 'Ballonnements' },
      { id: 'breast_tenderness', name: 'Seins sensibles' },
      { id: 'nausea', name: 'Nausées' },
      { id: 'acne', name: 'Acné' },
    ],
  },
  {
    id: 'emotional',
    name: 'Émotionnel',
    symptoms: [
      { id: 'mood_swings', name: "Sautes d'humeur" },
      { id: 'anxiety', name: 'Anxiété' },
      { id: 'irritability', name: 'Irritabilité' },
      { id: 'sadness', name: 'Tristesse' },
      { id: 'stress', name: 'Stress' },
      { id: 'happy', name: 'Heureuse' },
      { id: 'energetic', name: 'Énergique' },
      { id: 'calm', name: 'Calme' },
    ],
  },
  {
    id: 'other',
    name: 'Autre',
    symptoms: [
      { id: 'high_libido', name: 'Libido élevée' },
      { id: 'low_libido', name: 'Libido basse' },
      { id: 'food_cravings', name: 'Envies alimentaires' },
      { id: 'sleep_issues', name: 'Problèmes de sommeil' },
      { id: 'digestive_issues', name: 'Problèmes digestifs' },
      { id: 'other', name: 'Autre' },
    ],
  },
];

export const ALL_SYMPTOMS = SYMPTOM_CATEGORIES.flatMap((c) =>
  c.symptoms.map((s) => ({ ...s, category: c.id }))
);

export const SYMPTOM_BY_ID = Object.fromEntries(
  ALL_SYMPTOMS.map((s) => [s.id, s])
);

export const SYMPTOM_CATEGORY_BY_ID = Object.fromEntries(
  SYMPTOM_CATEGORIES.map((c) => [c.id, c])
);

// Paramètres par défaut de l'application
export const DEFAULT_SETTINGS = {
  averageCycleLength: 28,
  averagePeriodLength: 5,
  lastPeriodStart: null,
  notificationsEnabled: true,
  darkMode: false,
  // Détail des notifications (types actifs + heure d'envoi)
  notificationDetails: {
    periodReminder: true,
    ovulationReminder: true,
    cycleEndReminder: true,
    hour: '09:00',
  },
};

// Couleurs principales proposées (apparence)
// Palette « Warm Safe Place » (dérivée des palettes colordrop 55288/38297 et
// thebrandalchemists « soulful 2025 ») — tons chauds et accueillants.
export const PRIMARY_COLORS = [
  { id: 'terracotta', label: 'Terracotta', value: '#eb7a5a' },
  { id: 'prune', label: 'Prune', value: '#c86b85' },
  { id: 'miel', label: 'Miel', value: '#e0a458' },
  { id: 'sauge', label: 'Sauge', value: '#7f9a83' },
  { id: 'cacao', label: 'Cacao', value: '#a96243' },
];

// Tailles de police proposées (apparence)
export const FONT_SIZES = [
  { id: 'small', label: 'Petite' },
  { id: 'normal', label: 'Normale' },
  { id: 'large', label: 'Grande' },
];

// Apparence par défaut (gérée par ThemeContext, clé séparée du cycle)
export const DEFAULT_APPEARANCE = {
  theme: null, // null = préférence système
  primaryColor: PRIMARY_COLORS[0].value,
  fontSize: 'normal',
};

export const APPEARANCE_STORAGE_KEY = 'mycycle_appearance';

export const STORAGE_KEY = 'mycycle_data';
