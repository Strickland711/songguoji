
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
  // Fix: Use index signature instead of Record utility type to avoid shadowing conflict with local Record interface
  tags: { [key: string]: string[] }; 
  attentionNeeded?: boolean;
}

export interface Record {
  id: string;
  studentId: string;
  type: RecordType;
  content: string;
  value: number;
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