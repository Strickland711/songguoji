
import { Student, Record, RecordType, User, UserRole, TagCategory } from './types';

export const INITIAL_TAG_CATEGORIES: TagCategory[] = [
  { id: 'cat_basic', name: '基础标签' },
  { id: 'cat_skill', name: '学科特长' },
  { id: 'cat_behavior', name: '日常表现' },
  { id: 'cat_family', name: '家庭情况' },
];

export const INITIAL_STUDENTS: Student[] = [
  { 
    id: '1', 
    name: '张小明', 
    grade: '三年级二班', 
    parentContact: '138-0000-1111', 
    tags: {
      'cat_skill': ['数学爱好者'],
      'cat_behavior': ['积极发言']
    } 
  },
  { 
    id: '2', 
    name: '李华', 
    grade: '三年级二班', 
    parentContact: '139-1111-2222', 
    tags: {
      'cat_basic': ['文静'],
      'cat_skill': ['英语达人', '创意绘画']
    } 
  },
  { 
    id: '3', 
    name: '王浩然', 
    grade: '三年级二班', 
    parentContact: '137-3333-4444', 
    tags: {
      'cat_skill': ['体育特长'],
      'cat_behavior': ['活泼好动', '偶尔走神']
    } 
  },
  { 
    id: '4', 
    name: '陈思远', 
    grade: '三年级二班', 
    parentContact: '136-5555-6666', 
    tags: {
      'cat_basic': ['班干部'],
      'cat_skill': ['逻辑思维强'],
      'cat_behavior': ['认真负责']
    } 
  },
  { 
    id: '5', 
    name: '林雨桐', 
    grade: '三年级二班', 
    parentContact: '135-7777-8888', 
    tags: {
      'cat_skill': ['写作能手'],
      'cat_family': ['二胎家庭']
    } 
  },
  { 
    id: '6', 
    name: '杨欣怡', 
    grade: '三年级二班', 
    parentContact: '134-9999-0000', 
    tags: {
      'cat_behavior': ['乐于助人'],
      'cat_skill': ['书法']
    } 
  },
  { 
    id: '7', 
    name: '赵梓萱', 
    grade: '三年级二班', 
    parentContact: '133-1111-3333', 
    tags: {
      'cat_basic': ['内向'],
      'cat_family': ['需要关注']
    } 
  },
  { 
    id: '8', 
    name: '周子墨', 
    grade: '三年级二班', 
    parentContact: '132-2222-4444', 
    tags: {
      'cat_skill': ['编程兴趣'],
      'cat_behavior': ['思维活跃']
    } 
  },
  { 
    id: '9', 
    name: '吴雨欣', 
    grade: '三年级二班', 
    parentContact: '131-5555-7777', 
    tags: {
      'cat_skill': ['舞蹈'],
      'cat_behavior': ['礼貌']
    } 
  },
  { 
    id: '10', 
    name: '郑浩宇', 
    grade: '三年级二班', 
    parentContact: '130-6666-8888', 
    tags: {
      'cat_behavior': ['调皮'],
      'cat_skill': ['动手能力强']
    } 
  }
];

export const INITIAL_RECORDS: Record[] = [
  // ---------------------------------------------------------
  // 2024-03-01 开学摸底考 (Baseline)
  // ---------------------------------------------------------
  { id: 'r1_1', studentId: '1', type: RecordType.SCORE, content: '开学摸底考', value: 92, maxScore: 100, date: '2024-03-01', teacherId: 't1' },
  { id: 'r1_2', studentId: '2', type: RecordType.SCORE, content: '开学摸底考', value: 88, maxScore: 100, date: '2024-03-01', teacherId: 't1' },
  { id: 'r1_3', studentId: '3', type: RecordType.SCORE, content: '开学摸底考', value: 75, maxScore: 100, date: '2024-03-01', teacherId: 't1' },
  { id: 'r1_4', studentId: '4', type: RecordType.SCORE, content: '开学摸底考', value: 96, maxScore: 100, date: '2024-03-01', teacherId: 't1' },
  { id: 'r1_5', studentId: '5', type: RecordType.SCORE, content: '开学摸底考', value: 90, maxScore: 100, date: '2024-03-01', teacherId: 't1' },
  { id: 'r1_6', studentId: '6', type: RecordType.SCORE, content: '开学摸底考', value: 85, maxScore: 100, date: '2024-03-01', teacherId: 't1' },
  { id: 'r1_7', studentId: '7', type: RecordType.SCORE, content: '开学摸底考', value: 82, maxScore: 100, date: '2024-03-01', teacherId: 't1' },
  { id: 'r1_8', studentId: '8', type: RecordType.SCORE, content: '开学摸底考', value: 89, maxScore: 100, date: '2024-03-01', teacherId: 't1' },
  { id: 'r1_9', studentId: '9', type: RecordType.SCORE, content: '开学摸底考', value: 84, maxScore: 100, date: '2024-03-01', teacherId: 't1' },
  { id: 'r1_10', studentId: '10', type: RecordType.SCORE, content: '开学摸底考', value: 78, maxScore: 100, date: '2024-03-01', teacherId: 't1' },

  // ---------------------------------------------------------
  // 2024-03-15 第一单元测验 (Some fluctuations)
  // ---------------------------------------------------------
  { id: 'r2_1', studentId: '1', type: RecordType.SCORE, content: '第一单元测验', value: 95, maxScore: 100, date: '2024-03-15', teacherId: 't1' },
  { id: 'r2_2', studentId: '2', type: RecordType.SCORE, content: '第一单元测验', value: 85, maxScore: 100, date: '2024-03-15', teacherId: 't1' },
  { id: 'r2_3', studentId: '3', type: RecordType.SCORE, content: '第一单元测验', value: 78, maxScore: 100, date: '2024-03-15', teacherId: 't1' },
  { id: 'r2_4', studentId: '4', type: RecordType.SCORE, content: '第一单元测验', value: 94, maxScore: 100, date: '2024-03-15', teacherId: 't1' }, // High -> High
  { id: 'r2_5', studentId: '5', type: RecordType.SCORE, content: '第一单元测验', value: 92, maxScore: 100, date: '2024-03-15', teacherId: 't1' },
  { id: 'r2_6', studentId: '6', type: RecordType.SCORE, content: '第一单元测验', value: 88, maxScore: 100, date: '2024-03-15', teacherId: 't1' },
  { id: 'r2_7', studentId: '7', type: RecordType.SCORE, content: '第一单元测验', value: 80, maxScore: 100, date: '2024-03-15', teacherId: 't1' }, // 82 -> 80
  { id: 'r2_8', studentId: '8', type: RecordType.SCORE, content: '第一单元测验', value: 91, maxScore: 100, date: '2024-03-15', teacherId: 't1' },
  { id: 'r2_9', studentId: '9', type: RecordType.SCORE, content: '第一单元测验', value: 86, maxScore: 100, date: '2024-03-15', teacherId: 't1' },
  { id: 'r2_10', studentId: '10', type: RecordType.SCORE, content: '第一单元测验', value: 70, maxScore: 100, date: '2024-03-15', teacherId: 't1' },

  // ---------------------------------------------------------
  // 2024-03-29 第二单元测验 (Significant drops for #4 and #7)
  // ---------------------------------------------------------
  { id: 'r3_1', studentId: '1', type: RecordType.SCORE, content: '第二单元测验', value: 96, maxScore: 100, date: '2024-03-29', teacherId: 't1' },
  { id: 'r3_2', studentId: '2', type: RecordType.SCORE, content: '第二单元测验', value: 90, maxScore: 100, date: '2024-03-29', teacherId: 't1' },
  { id: 'r3_3', studentId: '3', type: RecordType.SCORE, content: '第二单元测验', value: 82, maxScore: 100, date: '2024-03-29', teacherId: 't1' },
  
  // Student 4: 94 -> 72 (Drop > 15%, Attention Needed)
  { id: 'r3_4', studentId: '4', type: RecordType.SCORE, content: '第二单元测验', value: 72, maxScore: 100, date: '2024-03-29', teacherId: 't1' },
  
  { id: 'r3_5', studentId: '5', type: RecordType.SCORE, content: '第二单元测验', value: 93, maxScore: 100, date: '2024-03-29', teacherId: 't1' },
  { id: 'r3_6', studentId: '6', type: RecordType.SCORE, content: '第二单元测验', value: 90, maxScore: 100, date: '2024-03-29', teacherId: 't1' },
  
  // Student 7: 80 -> 60 (Drop > 15%, Attention Needed)
  { id: 'r3_7', studentId: '7', type: RecordType.SCORE, content: '第二单元测验', value: 60, maxScore: 100, date: '2024-03-29', teacherId: 't1' },
  
  { id: 'r3_8', studentId: '8', type: RecordType.SCORE, content: '第二单元测验', value: 92, maxScore: 100, date: '2024-03-29', teacherId: 't1' },
  { id: 'r3_9', studentId: '9', type: RecordType.SCORE, content: '第二单元测验', value: 88, maxScore: 100, date: '2024-03-29', teacherId: 't1' },
  { id: 'r3_10', studentId: '10', type: RecordType.SCORE, content: '第二单元测验', value: 75, maxScore: 100, date: '2024-03-29', teacherId: 't1' },
];

export const MOCK_USERS: User[] = [
  { id: 't1', name: '王老师', role: UserRole.TEACHER, assignedGrade: '三年级二班' },
  { id: 'p1', name: '李校长', role: UserRole.PRINCIPAL },
];

export const GEMINI_MODEL = 'gemini-3-pro-preview';
