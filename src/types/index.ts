export interface AnalysisResult {
  profile: {
    archetype_name: string;
    disc_type: string;
    summary: string;
    match_score: number;
  };
  playbook: {
    icebreakers?: string[]; // Optional
    warnings: string[];
  };
  // The Prep tab relies heavily on this:
  timeline: {
    label: string;
    description: string;
  }[];
  predictions: {
    question: string;
    hidden_meaning: string;
    winning_answer: string;
  }[];
}