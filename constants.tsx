
import { Student, Record, RecordType, User, UserRole, TagCategory } from './types';

export const INITIAL_TAG_CATEGORIES: TagCategory[] = [
  { id: 'cat_basic', name: '基础标签' },
  { id: 'cat_skill', name: '学科特长' },
  { id: 'cat_behavior', name: '日常表现' },
];

export const INITIAL_STUDENTS: Student[] = [
  { 
    id: '1', 
    name: '张小明', 
    grade: 'Grade 3', 
    parentContact: '138-0000-1111', 
    tags: {
      'cat_skill': ['数学爱好者'],
      'cat_behavior': ['积极发言']
    } 
  },
  { 
    id: '2', 
    name: '李华', 
    grade: 'Grade 3', 
    parentContact: '139-1111-2222', 
    tags: {
      'cat_basic': ['文静'],
      'cat_skill': ['创意绘画']
    } 
  }
];

export const INITIAL_RECORDS: Record[] = [
  { id: 'r1', studentId: '1', type: RecordType.SCORE, content: 'Unit 1 Math Test', value: 95, date: '2023-10-01', teacherId: 't1' },
  { id: 'r2', studentId: '1', type: RecordType.SCORE, content: 'Unit 2 Math Test', value: 98, date: '2023-10-15', teacherId: 't1' },
  { id: 'r3', studentId: '2', type: RecordType.SCORE, content: 'Unit 1 Math Test', value: 85, date: '2023-10-01', teacherId: 't1' },
  { id: 'r4', studentId: '2', type: RecordType.SCORE, content: 'Unit 2 Math Test', value: 65, date: '2023-10-15', teacherId: 't1' },
];

export const MOCK_USERS: User[] = [
  { id: 't1', name: 'Ms. Smith', role: UserRole.TEACHER, assignedGrade: 'Grade 3' },
  { id: 'p1', name: 'Principal Johnson', role: UserRole.PRINCIPAL },
];

export const GEMINI_MODEL = 'gemini-3-pro-preview';
