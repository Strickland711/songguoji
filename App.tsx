
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  LayoutDashboard, 
  MessageSquare, 
  Sparkles, 
  Lightbulb, 
  Settings,
  ChevronLeft,
  GraduationCap,
  Upload,
  PenTool
} from 'lucide-react';
import { Student, Record, RecordType, User, TagCategory } from './types';
import { INITIAL_STUDENTS, INITIAL_RECORDS, MOCK_USERS, INITIAL_TAG_CATEGORIES } from './constants';
import StudentTable from './components/StudentTable';
import ChatInterface from './components/ChatInterface';
import Dashboard from './components/Dashboard';
import ImportModal from './components/ImportModal';
import ScoreInputModal from './components/ScoreInputModal';
import FeedbackModule from './components/FeedbackModule';

const App: React.FC = () => {
  const [user] = useState<User>(MOCK_USERS[1]); 
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [records, setRecords] = useState<Record[]>(INITIAL_RECORDS);
  const [categories, setCategories] = useState<TagCategory[]>(INITIAL_TAG_CATEGORIES);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showScoreInput, setShowScoreInput] = useState(false);

  useEffect(() => {
    const updatedStudents = students.map(s => {
      const studentRecords = records
        .filter(r => r.studentId === s.id && r.type === RecordType.SCORE)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      if (studentRecords.length < 2) return { ...s, attentionNeeded: false };

      const latest = studentRecords[studentRecords.length - 1].value;
      const previous = studentRecords[studentRecords.length - 2].value;
      const drop = (previous - latest) / (previous || 1);

      return { ...s, attentionNeeded: drop > 0.15 };
    });

    if (JSON.stringify(updatedStudents) !== JSON.stringify(students)) {
      setStudents(updatedStudents);
    }
  }, [records, students]);

  const sidebarItems = [
    { id: 'dashboard', label: '仪表板', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'students', label: '学生档案', icon: <Users className="w-5 h-5" /> },
    { id: 'chat', label: 'AI 助手', icon: <MessageSquare className="w-5 h-5" /> },
    { id: 'feedback', label: '家长反馈', icon: <Sparkles className="w-5 h-5" /> },
    { id: 'suggestions', label: '教学建议', icon: <Lightbulb className="w-5 h-5" /> },
    { id: 'settings', label: '系统设置', icon: <Settings className="w-5 h-5" /> },
  ];

  const handleImport = (newStudents: Student[], newCategories: TagCategory[]) => {
    // 合并分类
    setCategories(prev => {
      const existingNames = new Set(prev.map(c => c.name));
      const uniqueNew = newCategories.filter(nc => !existingNames.has(nc.name));
      return [...prev, ...uniqueNew];
    });

    // 合并学生
    setStudents(prev => {
      const existingIds = new Set(prev.map(s => s.id));
      const filteredNew = newStudents.filter(s => !existingIds.has(s.id));
      return [...prev, ...filteredNew];
    });
    
    setActiveTab('students');
  };

  const handleSaveScores = (examData: { name: string; maxScore: number; date: string }, scores: { [studentId: string]: number }) => {
    const newRecords: Record[] = Object.entries(scores).map(([studentId, score]) => ({
      id: `r_${Date.now()}_${studentId}`,
      studentId,
      type: RecordType.SCORE,
      content: examData.name,
      value: score,
      maxScore: examData.maxScore,
      date: examData.date,
      teacherId: user.id
    }));

    setRecords(prev => [...prev, ...newRecords]);
  };

  return (
    <div className="flex h-screen bg-[#F9F9F8]">
      {/* Sidebar */}
      <aside className={`${sidebarCollapsed ? 'w-20' : 'w-64'} bg-white border-r border-gray-100 flex flex-col transition-all duration-300 z-50 shadow-sm`}>
        <div className="p-6 flex items-center justify-between">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="bg-[#C27828] p-1.5 rounded-xl shadow-lg shadow-orange-100">
                <GraduationCap className="text-white w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold text-gray-800 tracking-tight">松果记</h1>
            </div>
          )}
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"
          >
            <ChevronLeft className={`w-5 h-5 transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>
        
        <nav className="flex-1 px-3 space-y-1 mt-4 overflow-y-auto">
          {sidebarItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all ${
                activeTab === item.id 
                  ? 'bg-[#C27828] text-white shadow-xl shadow-orange-100' 
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {!sidebarCollapsed && <span className="font-bold text-sm">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100 bg-gray-50/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 flex items-center justify-center text-[#C27828] font-bold border border-orange-200 shadow-sm">
              {user.name.charAt(0)}
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-bold truncate text-gray-800">{user.name}</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{user.role}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto scroll-smooth">
        <div className="max-w-7xl mx-auto p-8 lg:p-12">
          {activeTab === 'dashboard' && (
            <Dashboard 
              students={students} 
              records={records} 
              onNavigate={(tab) => tab === 'import' ? setShowImport(true) : setActiveTab(tab)}
            />
          )}
          {activeTab === 'students' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-700">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 tracking-tight">学生档案库</h2>
                  <p className="text-sm text-gray-500 mt-1 font-medium">深度定制的学生成长标签与多维档案</p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowScoreInput(true)}
                    className="flex items-center gap-2 px-6 py-3.5 bg-white text-gray-700 border border-gray-200 rounded-2xl font-bold hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm active:scale-95"
                  >
                    <PenTool className="w-4 h-4 text-orange-600" />
                    录入成绩
                  </button>
                  <button 
                    onClick={() => setShowImport(true)}
                    className="flex items-center gap-2 px-8 py-3.5 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all shadow-2xl hover:scale-[1.02] active:scale-95"
                  >
                    <Upload className="w-4 h-4 text-orange-400" />
                    智能导入 Excel
                  </button>
                </div>
              </div>
              <StudentTable 
                students={students} 
                records={records}
                categories={categories}
                onUpdateRecords={setRecords}
                onDeleteStudent={(id) => setStudents(s => s.filter(st => st.id !== id))}
              />
            </div>
          )}
          {activeTab === 'chat' && (
            <div className="h-full flex flex-col space-y-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">AI 智能教学助手</h2>
                <p className="text-sm text-gray-500 mt-1 font-medium">跨档案数据分析，助你发现每一个学生的闪光点</p>
              </div>
              <ChatInterface students={students} records={records} />
            </div>
          )}
          {activeTab === 'feedback' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
               <div>
                <h2 className="text-3xl font-bold text-gray-900 tracking-tight">家长反馈大师</h2>
                <p className="text-sm text-gray-500 mt-1 font-medium">数据驱动，真诚沟通。为每一位学生定制专属的成长反馈话术。</p>
              </div>
              <FeedbackModule 
                students={students} 
                records={records} 
                categories={categories} 
              />
            </div>
          )}
          {['suggestions', 'settings'].includes(activeTab) && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-gray-300">
              <div className="p-8 bg-white rounded-[3rem] shadow-sm border border-gray-100 flex flex-col items-center">
                <Sparkles className="w-16 h-16 mb-6 text-orange-200" />
                <p className="text-xl font-bold text-gray-400 uppercase tracking-[0.3em] mb-2">{activeTab} 开发中</p>
                <p className="text-sm font-medium text-gray-300">正在接入更强大的 Gemini 智能分析引擎</p>
              </div>
            </div>
          )}
        </div>
      </main>

      {showImport && (
        <ImportModal 
          categories={categories} 
          onClose={() => setShowImport(false)} 
          onImport={handleImport} 
        />
      )}

      {showScoreInput && (
        <ScoreInputModal
          students={students}
          onClose={() => setShowScoreInput(false)}
          onSave={handleSaveScores}
        />
      )}
    </div>
  );
};

export default App;
