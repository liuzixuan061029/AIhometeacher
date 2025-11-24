// 用户相关类型
export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  profile: UserProfile;
  learningPreferences: LearningPreferences;
  aiCharacter: AICharacter;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  age?: number;
  grade?: string;
  school?: string;
  interests: string[];
  goals: string[];
}

export interface LearningPreferences {
  preferredSubjects: string[];
  learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'reading';
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced';
  studyTimePreference: 'morning' | 'afternoon' | 'evening' | 'night';
  sessionDuration: number; // 分钟
  breakInterval: number; // 分钟
}

export interface AICharacter {
  name: string;
  personality: 'friendly' | 'strict' | 'encouraging' | 'humorous' | 'professional';
  appearance: {
    avatar: string;
    theme: 'light' | 'dark' | 'colorful';
  };
  voiceSettings?: {
    enabled: boolean;
    voice: string;
    speed: number;
    pitch: number;
  };
}

// 学习记录相关类型
export interface LearningRecord {
  id: string;
  userId: string;
  subject: string;
  topic: string;
  questionType: 'text' | 'image' | 'voice';
  question: string;
  answer: string;
  responseTime: number; // 毫秒
  satisfaction: number; // 1-5 评分
  knowledgeGaps: string[];
  timestamp: Date;
  aiCharacter?: string;
}

export interface StudySession {
  id: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  duration?: number; // 分钟
  subject: string;
  topics: string[];
  activities: SessionActivity[];
  notes?: string;
  completed: boolean;
}

export interface SessionActivity {
  type: 'qa' | 'practice' | 'review' | 'break';
  startTime: Date;
  endTime?: Date;
  duration?: number;
  content?: string;
  result?: any;
}

// 学习计划相关类型
export interface StudyPlan {
  id: string;
  userId: string;
  title: string;
  description: string;
  subjects: Subject[];
  schedule: ScheduleItem[];
  goals: LearningGoal[];
  progress: number; // 0-100
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  icon: string;
  topics: Topic[];
  priority: 'high' | 'medium' | 'low';
}

export interface Topic {
  id: string;
  name: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: number; // 分钟
  prerequisites: string[];
  resources: Resource[];
  completed: boolean;
}

export interface Resource {
  id: string;
  type: 'video' | 'article' | 'practice' | 'quiz' | 'animation';
  title: string;
  url?: string;
  content?: string;
  duration?: number; // 分钟
  completed: boolean;
}

export interface ScheduleItem {
  id: string;
  subjectId: string;
  topicId?: string;
  date: Date;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  type: 'study' | 'review' | 'practice' | 'test' | 'break';
  completed: boolean;
  notes?: string;
}

export interface LearningGoal {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  progress: number; // 0-100
  milestones: Milestone[];
  achieved: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  completed: boolean;
  completedAt?: Date;
}

// 问答相关类型
export interface Question {
  id: string;
  userId: string;
  content: string;
  type: 'text' | 'image' | 'voice';
  subject?: string;
  topic?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  attachments?: Attachment[];
  timestamp: Date;
}

export interface Answer {
  id: string;
  questionId: string;
  content: string;
  explanation: string;
  steps?: AnswerStep[];
  relatedTopics: string[];
  knowledgeGaps: string[];
  followUpQuestions?: string[];
  confidence: number; // 0-1
  timestamp: Date;
  metadata?: {
    searchMode?: 'online' | 'offline';
    thinkingMode?: 'single' | 'deep';
    verified?: boolean;
  };
}

export interface AnswerStep {
  step: number;
  title: string;
  content: string;
  explanation?: string;
  formula?: string;
  diagram?: string;
}

export interface Attachment {
  id: string;
  type: 'image' | 'document' | 'audio' | 'video';
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

// 分析和推荐相关类型
export interface LearningAnalytics {
  userId: string;
  period: 'week' | 'month' | 'quarter' | 'year';
  studyTime: {
    total: number; // 总分钟数
    bySubject: Record<string, number>;
    byDay: Record<string, number>;
  };
  progress: {
    subjectsCompleted: number;
    topicsCompleted: number;
    goalsAchieved: number;
  };
  performance: {
    averageSatisfaction: number;
    averageResponseTime: number;
    strengthAreas: string[];
    improvementAreas: string[];
  };
  trends: {
    studyTimeTrend: number[]; // 每日学习时间
    performanceTrend: number[]; // 每日表现评分
    subjectProgress: Record<string, number>;
  };
}

export interface Recommendation {
  id: string;
  userId: string;
  type: 'subject' | 'career' | 'study_method' | 'resource';
  title: string;
  description: string;
  reasoning: string;
  confidence: number; // 0-1
  priority: 'high' | 'medium' | 'low';
  actionItems: string[];
  resources?: Resource[];
  timestamp: Date;
  viewed: boolean;
  acted: boolean;
}

export interface CareerAdvice {
  id: string;
  userId: string;
  careerPaths: CareerPath[];
  skills: SkillAnalysis;
  education: EducationRecommendation;
  timestamp: Date;
}

export interface CareerPath {
  name: string;
  description: string;
  matchScore: number; // 0-100
  requiredSkills: string[];
  averageSalary?: string;
  jobOutlook: 'excellent' | 'good' | 'average' | 'poor';
  educationRequirements: string[];
  relatedSubjects: string[];
}

export interface SkillAnalysis {
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  developmentPlan: SkillDevelopmentItem[];
}

export interface SkillDevelopmentItem {
  skill: string;
  currentLevel: number; // 1-10
  targetLevel: number; // 1-10
  resources: Resource[];
  estimatedTime: number; // 月
}

export interface EducationRecommendation {
  recommendedSubjects: string[];
  studyFocus: string[];
  extracurricular: string[];
  institutions: Institution[];
}

export interface Institution {
  name: string;
  type: 'university' | 'college' | 'vocational' | 'online';
  programs: string[];
  requirements: string[];
  ranking?: number;
  location: string;
}

// 情绪和心理相关类型
export interface EmotionAnalysis {
  id: string;
  userId: string;
  timestamp: Date;
  emotions: EmotionScore[];
  stress: number; // 0-100
  engagement: number; // 0-100
  confidence: number; // 0-100
  frustration: number; // 0-100
  context: string;
  recommendations: WellnessRecommendation[];
}

export interface EmotionScore {
  emotion: 'happy' | 'sad' | 'angry' | 'fearful' | 'surprised' | 'neutral';
  score: number; // 0-1
}

export interface WellnessRecommendation {
  type: 'break' | 'exercise' | 'meditation' | 'resource' | 'adjustment';
  title: string;
  description: string;
  action: string;
  resources?: Resource[];
  priority: 'immediate' | 'soon' | 'later';
}

// API 响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 认证相关类型
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  profile: UserProfile;
}

// WebSocket 消息类型
export interface WebSocketMessage {
  type: string;
  payload: any;
  timestamp: Date;
}

export interface ChatMessage {
  id: string;
  userId: string;
  content: string;
  type: 'user' | 'ai';
  timestamp: Date;
  metadata?: any;
}

// 配置类型
export interface SystemConfig {
  ai: {
    model: string;
    temperature: number;
    maxTokens: number;
  };
  features: {
    imageRecognition: boolean;
    voiceRecognition: boolean;
    emotionDetection: boolean;
    careerAdvice: boolean;
  };
  limits: {
    dailyQuestions: number;
    uploadSize: number; // MB
    sessionDuration: number; // 分钟
  };
}