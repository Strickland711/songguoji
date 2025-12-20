
export enum RecordType {
  SCORE = 'Score',
  BEHAVIOR = 'Behavior',
  ATTENDANCE = 'Attendance'
}

export interface TagCategory {
  id: string;
  name: string;
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  parentContact: string;
  tags: { [key: string]: string[] }; 
  attentionNeeded?: boolean;
}

export interface Record {
  id: string;
  studentId: string;
  type: RecordType;
  content: string;
  value: number;
  maxScore?: number;
  date: string;
  teacherId: string;
}

export enum UserRole {
  PRINCIPAL = 'Principal',
  TEACHER = 'Teacher'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  assignedGrade?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  chartData?: any;
  chartType?: 'bar' | 'line' | 'pie';
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}

export interface FeedbackRecord {
  id: string;
  studentId: string;
  studentName: string;
  lengthOption: 'short' | 'medium' | 'long';
  toneOption: 'praise' | 'balanced' | 'serious';
  selectedTags: { categoryName: string; tags: string[] }[];
  selectedRecords: Record[];
  extraContext: string;
  generatedFeedbacks: string[];
  createdAt: string;
}
