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

// Métadonnées d'affichage d'une phase (nom, couleur, icône, description)
export const PHASE_INFO = {
  [CYCLE_PHASES.MENSTRUATION]: {
    name: 'Menstruation',
    description: 'Jours de règles',
    longDescription:
      "C'est le premier jour de votre cycle. Votre utérus élimine la muqueuse utérine.",
    color: '#e74c3c',
    icon: '🩸',
  },
  [CYCLE_PHASES.FOLLICULAR]: {
    name: 'Phase folliculaire',
    description: "Préparation à l'ovulation",
    longDescription:
      "Votre corps se prépare à l'ovulation. Les follicules dans vos ovaires commencent à mûrir.",
    color: '#3498db',
    icon: '🌱',
  },
  [CYCLE_PHASES.OVULATION]: {
    name: 'Ovulation',
    description: 'Période fertile',
    longDescription:
      "C'est votre période la plus fertile ! Un ovule est libéré et peut être fécondé pendant 12-24 heures.",
    color: '#9b59b6',
    icon: '✨',
  },
  [CYCLE_PHASES.LUTEAL]: {
    name: 'Phase lutéale',
    description: "Après l'ovulation",
    longDescription:
      "Le follicule vide devient le corps jaune et produit de la progestérone pour préparer l'utérus.",
    color: '#f39c12',
    icon: '🌙',
  },
  [CYCLE_PHASES.PREMENSTRUAL]: {
    name: 'Phase prémenstruelle',
    description: 'Avant les règles',
    longDescription:
      "Si la grossesse ne se produit pas, les niveaux d'hormones chutent, menant à vos règles.",
    color: '#e67e22',
    icon: '🌧️',
  },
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
