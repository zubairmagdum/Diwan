// Diwan Advisory Brand Tokens
// From Brand Guidelines v1.0 · 2025

export const colors = {
  forest: "#1A3A2E",
  forestMid: "#2B5C47",
  cream: "#F5F0E8",
  creamDark: "#EDE7D9",
  gold: "#9C7A3C",
  goldLight: "#C4A265",
  nearBlack: "#0E1A13",
  inkSoft: "#4A4740",
  mist: "#7A9E90",
  white: "#FFFFFF",
} as const;

export const fonts = {
  display: "'Cormorant Garamond', Georgia, serif",
  body: "'Jost', 'Gill Sans', Futura, system-ui, sans-serif",
} as const;

// Lecture structure sections (default methodology)
export const defaultLectureStructure = [
  { type: "opening_hook", label: "Opening Hook", required: true },
  { type: "main_theme", label: "Main Theme", required: true },
  { type: "concept_a", label: "Section A", required: true },
  { type: "concept_b", label: "Section B", required: true },
  { type: "concept_c", label: "Section C", required: true },
  { type: "concept_d", label: "Section D", required: true },
  { type: "quranic_insight", label: "Qur'anic Insight", required: true },
  { type: "hadith_reflection", label: "Hadith Reflection", required: true },
  { type: "questions", label: "Questions", required: true },
  { type: "punchlines", label: "Punchlines", required: true },
  { type: "takeaways", label: "Takeaways", required: true },
  { type: "closing", label: "Closing", required: true },
] as const;

export const preferredScholars = [
  "al-Razi", "Ibn Hajar", "Mulla Ali al-Qari", "al-Ghazali",
  "Shah Waliullah", "Thanwi", "Mufti Shafi", "al-Qurtubi",
  "Ibn Ashur", "al-Alusi", "al-Nasafi",
] as const;

export const audiences = [
  "General",
  "Youth (Teens)",
  "High School",
  "College / University",
  "Young Professionals",
  "Sisters Only",
  "New Muslims / Converts",
  "Students of Knowledge",
  "Scholars / Advanced",
  "Ramadan Night Talk",
  "Friday Khutbah",
  "Community Fundraiser",
  "Interfaith / Non-Muslim Audience",
] as const;

export const durations = [
  "5–10 minutes",
  "10–15 minutes",
  "15–20 minutes",
  "20–30 minutes",
  "30–45 minutes",
  "45–60 minutes",
  "Khutbah (~15 min)",
] as const;
