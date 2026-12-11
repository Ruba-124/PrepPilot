export interface AreaToImprove {
  text: string;
  count: number;
  category?: string;
}

export interface TopStrength {
  text: string;
  count: number;
}

export interface CategoryScore {
  name: string;
  score: number;
  questionCount: number;
}

export interface RadarMetric {
  axis: string;
  score: number;
  sampleCount: number;
}

export interface ScoreProgressionPoint {
  sessionId: string;
  date: string;
  dateLabel: string;
  role: string;
  domain: string;
  score: number;
  questionsCount: number;
}

export interface ActivityDay {
  date: string;
  label: string;
  count: number;
}

export interface ResumeAnalysisSnapshot {
  id: string;
  fileName: string;
  targetRole: string;
  atsScore: number;
  scoreBreakdown: Record<string, unknown>;
  createdAt: string;
}

export interface LearningProgressSnapshot {
  totalModules: number;
  completedModules: number;
  inProgressModules: number;
  completionPercentage: number;
  source: "supabase" | "local" | "none";
}

export interface QuestionAnswerDetail {
  id: string;
  answerText: string;
  score: number | null;
  strengths: string[];
  weaknesses: string[];
  feedback: string;
  modelAnswer: string;
  followUpTip: string;
}

export interface SessionQuestionDetail {
  id: string;
  orderIndex: number;
  prompt: string;
  category: string;
  answer: QuestionAnswerDetail | null;
}

export interface InterviewHistoryItem {
  id: string;
  role: string;
  domain: string;
  status: string;
  createdAt: string;
  completedAt?: string | null;
  questionsAnswered: number;
  totalQuestions?: number;
  highScoreQuestions: number;
  overallScore: number | null;
  questions?: SessionQuestionDetail[];
}

export interface DashboardData {
  user: {
    id: string;
    fullName: string;
    targetRole: string;
    role: string;
    createdAt: string;
  };
  stats: {
    interviewsGiven: number;
    avgScore: number;
    peakScore: number;
    questionsDone: number;
    questionsHighScored: number;
    certificates: number;
    totalSessions: number;
    scoreDelta?: number | null;
    interviewsThisWeek?: number;
    currentStreak?: number;
    activeDaysLast56?: number;
  };
  areasToImprove: AreaToImprove[];
  topStrengths: TopStrength[];
  scoreByCategory: CategoryScore[];
  radarMetrics?: RadarMetric[];
  scoreProgression?: ScoreProgressionPoint[];
  activityHeatmap?: ActivityDay[];
  latestResumeAnalysis?: ResumeAnalysisSnapshot | null;
  learningProgress?: LearningProgressSnapshot;
  kpiSparklines?: {
    scoresTrend: number[];
    questionsTrend: number[];
  };
  interviewHistory: InterviewHistoryItem[];
  inProgressSession: {
    id: string;
    role: string;
    domain?: string;
    created_at: string;
  } | null;
}
