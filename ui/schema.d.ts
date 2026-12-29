export type Term = [string, string];
export type BookSet = [number, number, number];
export interface BookPlan {
  worked?:{owner:string;decision:string;test:string};
  day:number; artifact?:string; heading:string; question:string; answer:string;
  review:BookSet[]; domainSet:BookSet; total:number;
}
export interface Knowledge {
  books?:BookPlan;
  terms:{term:string;alias:string;ids:string[];authority?:{url:string;section:string;point:string;checked:string};research?:{title:string;url:string}}[];
  theory:string; prompt:string; response:string; related:number;
  reference:{title:string;url:string}; section:string; chapter:number; page:number;
  accessed:string; contents:string; sample:string; practice:string;
}
export interface Day {
  knowledge?:Knowledge; final?:Question; finalCode?:string; legacyCode?:string; previousFinal?:string;
  coach?:{prompt:string;action:string;evidence:string;examples:Record<string,string>};
  rubrics?:Record<string,[string,string]>;
  tasks?:Record<string,[string,string,string]>;
  day: number; domain: number; obj: string; title: string; terms: Term[];
  why: string; case: string; workshop: Term[]; reading: string; contrast: string; parents: number[];
}
export interface Question {
  form?:string; labels?:Record<string,string>;
  id: string; day: number; domain: number; stem: string; answer: string;
  choices: Record<string,string>; kind: string; why: string;
}
export type Result = {key:string; value:string};
interface Timing { uid:string; opened:number; options:string[] }
export interface Exam extends Timing {
  adaptiveWeights?:number[]; type:'exam'; ids:string[]; results:Result[]; end:number;
}
export type Step = {key:string; phase:'mix'|'review'|'contrast'|'concept'|'retry'};
export type Tutor = {phase:Step['phase'];pending:Step[];previous?:string};
export interface Round {
  tutor?:Tutor;
  type:'study'; uid:string; advanced:boolean; queue:string[]|null; day:number;
  filter:number; mode:string; attempts:number; hits:number; recent:string[];
}
export type Study = Round & Timing & { key:string; selection:string|null };
export type Toggle = 'focus'|'alerts'|'summary'|'plan'|'weekly'|'hotkeys'|'widgets';
export type State = Partial<Record<Toggle,boolean>> & {
  theme:string; scale:number; target:number; stars:string[]; session:Study|Exam|null;
};
export type Rating = {answer:string; confidence:string; ms:number; session:string};
export type Edit = 'journal'|'note'|'highlight'|'exam';
export type Values = Record<Edit|'answer',string> & {rating:Rating; complete:true; lab:number};
export type Entry<K extends keyof Values = keyof Values> = {
  [P in K]: {id:string; at:number; v:1; kind:P; key:string; value:Values[P]}
}[K];
export type Answer = Entry<'answer'>;
interface Edition {date:string; weights:number[]; domains:string[]; size:number; minutes:number}
export interface Payload {
  studyProfile?:string; tutorStartup?:boolean;
  profile:{name:string; editions:Edition[]; reading:string; readingIndex:number; format:string;
    notice:string; history:[number[],string,string,string,string,string][]};
  domains:string[]; days:Day[]; labs:[number,string,string,number,string][];
  sources:[string,string,string][]; events:Entry[]; state:Partial<State>; revision:number;
  bank:Record<string,Question>; pending:boolean; shared:boolean; safe:boolean; encrypted:boolean;
  apiVersion:number; version:string; courseVersion:string; dbVersion:number; enhanced:boolean;
  catalogue:Record<string,{revision:string; status:string; flags:string[];
    difficulty?:string;
    distractors?:Record<string,{category:string;expected:string;chosen:string;cue:string}>}>;
}
export interface Model extends Payload {
  state:State; future:boolean; xp:number; exam:string; items:Question[]; domainItems:Question[][];
  notes:Record<number,string>; journal:Record<number,string>; highlights:Record<number,string>;
  history:Record<string,Answer[]>; ratings:Record<string,Rating>; activity:Record<string,number>;
  answers:Answer[]; completed:Entry<'complete'>[]; done:Set<number>; solved:Set<number>; won:Set<string>;
}
export interface Concept {
  id:string; term:string; meaning:string; day:number; domain:number; keys:string[];
  foundations:number[]; related:Set<string>; history:Answer[]; last?:number;
  rank:'Unseen'|'Revisit'|'Refresh'|'Building'|'Mastered'; misses:number; confused:number;
  lapsed:boolean; priority:number; prerequisites:string[];
}
export interface Pair {day:number; expected:Term; chosen:Term; count:number; high:number}
export interface Responses {
  data:Payload; commit:{revision:number; queued?:boolean; pending:boolean}; pending:{pending:boolean};
  snapshots:{name:string; at:number; size:number}[]; restore:unknown; snapshot:unknown; recover:unknown;
}
declare global {
  interface Window { releasePanel?:(()=>void)|null; saveJournal?:(()=>Promise<void>)|null }
}
