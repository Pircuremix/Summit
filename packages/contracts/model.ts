import { z } from 'zod';
export const question = z.object({
  id: z.string(),
  day: z.number(),
  domain: z.number(),
  stem: z.string(),
  answer: z.string(),
  kind: z.string(),
  labels: z.record(z.string(), z.string()).optional(),
  choices: z.record(z.string(), z.string()),
  why: z.string(),
});
export type Question = z.infer<typeof question>;
export type Answer = { id: string; key: string; value: string; at: number };
export type Node = {
  term: string;
  day: number;
  domain: number;
  rank: string;
  misses: number;
  confused: number;
  keys: string[];
};
export type Model = {
  items: Question[];
  bank: Record<string, Question>;
  answers: Answer[];
  days: { obj: string; reading: string; title: string;
    coach?: {examples:Record<string,string>; prompt:string; action:string; evidence:string}
  }[];
  domains: string[];
  activity: Record<string, number>;
  ratings: Record<string, { confidence: string; ms: number; session: string }>;
  catalogue: Record<string, { revision: string; status: string; flags:string[];
    difficulty?:string;
    distractors?:Record<string,{category:string;expected:string;chosen:string;cue:string}> }>;
};
