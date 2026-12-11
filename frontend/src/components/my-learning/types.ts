import type { ExternalCourseResource } from "@/lib/external-courses";

export interface LearningModuleItem {
  id: string;
  learningPathId: string;
  title: string;
  description: string;
  content?: string | null;
  learningObjectives: string[];
  resourceUrl?: string | null;
  estimatedDuration: string;
  displayOrder: number;
  isCompleted: boolean;
  completionDate?: string | null;
}

export interface LearningPathItem {
  id: string;
  programId: string;
  programTitle: string;
  title: string;
  description: string;
  domain: string;
  difficultyLevel: string;
  duration: string;
  modulesCount: number;
  completedCount: number;
  progress: number;
  modules: LearningModuleItem[];
}

export interface CuratedProgram {
  id: string;
  title: string;
  description: string;
  domain: string;
  category: string;
  difficultyLevel: string;
  duration: string;
  thumbnailUrl?: string | null;
  status: string;
  isEnrolled: boolean;
  enrollmentId?: string | null;
  enrollmentStatus?: string | null;
  progress: number;
  totalModulesCount: number;
  completedModulesCount: number;
  learningPathsCount: number;
  learningPaths: LearningPathItem[];
  skillTags: string[];
  isRecommended: boolean;
  relevanceScore: number;
  matchedGaps: string[];
  matchedSkills: string[];
  recommendationReason: string;
}

export interface ResumeContextInfo {
  hasResume: boolean;
  targetRole: string;
  atsScore: number | null;
  fileName: string | null;
  lastAnalyzedAt: string | null;
  skillGaps: string[];
  detectedSkills: string[];
}

export interface NextPendingModuleInfo {
  id: string;
  title: string;
  description: string;
  duration: string;
  displayOrder: number;
  pathId: string;
  pathTitle: string;
  programId: string;
  programTitle: string;
  learningObjectives: string[];
  resourceUrl?: string | null;
}

export interface ProgrammesResponse {
  success: boolean;
  user: {
    id: string;
    fullName: string;
    targetRole: string;
  };
  resumeContext: ResumeContextInfo;
  availablePrograms: CuratedProgram[];
  enrolledPrograms: CuratedProgram[];
  nextPendingModule: NextPendingModuleInfo | null;
  externalCourses?: ExternalCourseResource[];
  stats: {
    totalPrograms: number;
    enrolledCount: number;
    totalPaths: number;
    totalModules: number;
    completedModules: number;
    enrolledTotalModules: number;
    enrolledCompletedModules: number;
    overallProgress: number;
  };
}

export function parseDurationToMinutes(raw?: string | null): number {
  if (!raw) return 45;
  const text = raw.toLowerCase().trim();
  const hrMatch = text.match(/([\d.]+)\s*(h|hr|hrs|hour|hours)/);
  const minMatch = text.match(/([\d.]+)\s*(m|min|mins|minute|minutes)/);
  let total = 0;
  if (hrMatch) total += Math.round(parseFloat(hrMatch[1]) * 60);
  if (minMatch) total += Math.round(parseFloat(minMatch[1]));
  if (total > 0) return total;
  const numOnly = parseFloat(text);
  return Number.isFinite(numOnly) && numOnly > 0 ? Math.round(numOnly) : 45;
}

export function computeRemainingMinutes(program: CuratedProgram): number {
  let mins = 0;
  for (const lp of program.learningPaths) {
    for (const mod of lp.modules) {
      if (!mod.isCompleted) {
        mins += parseDurationToMinutes(mod.estimatedDuration);
      }
    }
  }
  return mins;
}

export function formatRemainingTimeLabel(minutes: number, totalModules: number): string {
  if (totalModules === 0) return "~45 mins left";
  if (minutes <= 0) return "Completed!";
  if (minutes < 60) return `~${minutes} mins left`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem > 0 ? `~${hrs}h ${rem}m left` : `~${hrs} hr${hrs > 1 ? "s" : ""} left`;
}

