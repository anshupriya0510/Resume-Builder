// models/resume.model.ts
// Shared data interfaces for the entire Resume Builder app.

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  tagline: string;
}

export interface WorkEntry {
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationEntry {
  school: string;
  degree: string;
  field: string;
  graduationYear: string;
  gpa: string;
}

export interface SkillEntry {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface ProjectEntry {
  name: string;
  description: string;
  url: string;
  tech: string;
}

export interface ResumeData {
  personal: PersonalInfo;
  summary: string;
  experience: WorkEntry[];
  education: EducationEntry[];
  skills: SkillEntry[];
  projects: ProjectEntry[];
}

// ATS keyword bank used by the score engine
export const ACTION_VERBS = [
  'led','built','designed','developed','architected','optimized','increased',
  'reduced','managed','created','launched','delivered','improved','streamlined',
  'implemented','deployed','automated','collaborated','mentored','drove',
  'achieved','generated','established','transformed','accelerated','spearheaded',
  'orchestrated','negotiated','resolved','analyzed','researched','produced',
  'maintained','integrated','migrated','scaled','secured','coordinated',
];

export const POWER_KEYWORDS = [
  'cross-functional','stakeholder','roadmap','agile','kpi','revenue',
  'performance','scalable','infrastructure','pipeline','ownership','impact',
  'data-driven','full-stack','end-to-end','real-time','cloud','api',
  'microservices','ci/cd','machine learning','typescript','angular','react',
];
