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
  msdCycle: {
    name: 'Manuel MSD (grand public) — Le cycle menstruel',
    url: 'https://www.msdmanuals.com/fr/accueil/les-faits-en-bref-probl%C3%A8mes-de-sant%C3%A9-de-la-femme/biologie-de-l-appareil-g%C3%A9nital-f%C3%A9minin/le-cycle-menstruel',
  },
  msdPms: {
    name: 'Manuel MSD (grand public) — Syndrome prémenstruel (SPM)',
    url: 'https://www.msdmanuals.com/fr/accueil/probl%C3%A8mes-de-sant%C3%A9-de-la-femme/troubles-menstruels-et-saignements-ut%C3%A9rins-anormaux/syndrome-pr%C3%A9menstruel-spm',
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
};

// Métadonnées d'affichage d'une phase (nom, couleur, icône, description, sources)
export const PHASE_INFO = {
  [CYCLE_PHASES.MENSTRUATION]: {
    name: 'Menstruation',
    description: 'Jours de règles',
    longDescription:
      "C'est le premier jour de votre cycle. Votre utérus élimine la muqueuse utérine.",
    info: "Avoir ses règles est normal et sain : c'est le signe que votre cycle fonctionne. La durée et l'abondance varient beaucoup d'une personne à l'autre (2 à 7 jours en général) — ce qui compte, c'est votre propre normalité.",
    color: '#e74c3c',
    icon: '🩸',
    sources: [SOURCES.nhsPeriods, SOURCES.ameliRegles, SOURCES.onsexprime],
  },
  [CYCLE_PHASES.FOLLICULAR]: {
    name: 'Phase folliculaire',
    description: "Préparation à l'ovulation",
    longDescription:
      "Votre corps se prépare à l'ovulation. Les follicules dans vos ovaires commencent à mûrir.",
    info: "Après les règles, les œstrogènes remontent et l'énergie revient souvent. Cette phase dure en moyenne une dizaine de jours, mais sa durée varie naturellement d'un cycle à l'autre.",
    color: '#3498db',
    icon: '🌱',
    sources: [SOURCES.nhsCycle, SOURCES.msdCycle],
  },
  [CYCLE_PHASES.OVULATION]: {
    name: 'Ovulation',
    description: 'Période fertile',
    longDescription:
      "C'est votre période la plus fertile ! Un ovule est libéré et peut être fécondé pendant 12-24 heures.",
    info: "L'ovulation a lieu une seule fois par cycle, environ 14 jours avant les prochaines règles. La fenêtre fertile s'étend sur plusieurs jours (environ 5 jours avant l'ovulation jusqu'à 1 jour après) car les spermatozoïdes survivent plusieurs jours.",
    color: '#9b59b6',
    icon: '✨',
    sources: [SOURCES.nhsFertile, SOURCES.nhsCycle, SOURCES.ameliFertilite],
  },
  [CYCLE_PHASES.LUTEAL]: {
    name: 'Phase lutéale',
    description: "Après l'ovulation",
    longDescription:
      "Le follicule vide devient le corps jaune et produit de la progestérone pour préparer l'utérus.",
    info: "La phase lutéale dure en général 12 à 14 jours. Des sautes d'humeur ou une fatigue légère peuvent apparaître — c'est hormonal et temporaire.",
    color: '#f39c12',
    icon: '🌙',
    sources: [SOURCES.msdCycle, SOURCES.nhsCycle],
  },
  [CYCLE_PHASES.PREMENSTRUAL]: {
    name: 'Phase prémenstruelle',
    description: 'Avant les règles',
    longDescription:
      "Si la grossesse ne se produit pas, les niveaux d'hormones chutent, menant à vos règles.",
    info: "Le syndrome prémenstruel (SPM) est fréquent : irritabilité, fatigue, rétention d'eau… Des règles très douloureuses ou un cycle très irrégulier méritent d'en parler à un professionnel de santé.",
    color: '#e67e22',
    icon: '🌧️',
    sources: [SOURCES.nhsPms, SOURCES.msdPms, SOURCES.ameliDouleurs],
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
    ...SOURCES.msdCycle,
    desc: 'Manuel médical de référence (version grand public) : le cycle menstruel expliqué en détail.',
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
export const PRIMARY_COLORS = [
  { id: 'pink', label: 'Rose', value: '#ff6b9d' },
  { id: 'purple', label: 'Violet', value: '#9b59b6' },
  { id: 'blue', label: 'Bleu', value: '#3498db' },
  { id: 'green', label: 'Vert', value: '#2ecc71' },
  { id: 'orange', label: 'Orange', value: '#e67e22' },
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
