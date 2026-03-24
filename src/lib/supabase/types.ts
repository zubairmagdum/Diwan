export interface Lecture {
  id: string;
  title: string;
  topic: string;
  audience: string;
  duration: string;
  location: string | null;
  tags: string[];
  lecture_date: string;
  research_output: string | null;
  notes_output: string | null;
  status: "draft" | "generating" | "complete" | "archived";
  prompt_tokens: number | null;
  completion_tokens: number | null;
  created_at: string;
  updated_at: string;
}
