
import React, { useMemo } from 'react';
import { 
  Users, 
  TrendingUp, 
  MessageSquare, 
  AlertTriangle,
  Upload,
  Sparkles,
  Lightbulb,
  BookOpen,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { Student, Record, RecordType } from '../types';

interface DashboardProps {
  students: Student[];
  records: Record[];
  onNavigate: (tab: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ students, records, onNavigate }) => {
  // 1. 计算平均成绩（基于最近一次考试）
  const averageScoreStats = useMemo(() => {
    const scoreRecords = records.filter(r => r.type === RecordType.SCORE);
    if (scoreRecords.length === 0) return { value: '--', label: '暂无考试数据' };

    // 找到最近的一次考试日期
    const sortedRecords = [...scoreRecords].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const latestDate = sortedRecords[0].date;
    const latestContent = sortedRecords[0].content;

    // 筛选出该次考试的所有成绩
    const latestExamRecords = scoreRecords.filter(r => r.date === latestDate && r.content === latestContent);
    
    if (latestExamRecords.length === 0) return { value: '--', label: '暂无数据' };

    const total = latestExamRecords.reduce((sum, r) => sum + r.value, 0);
    const avg = (total / latestExamRecords.length).toFixed(1);
    
    return { value: avg, label: `基于 ${latestContent}` };
  }, [records]);

  // 2. 动态生成需关注学生列表
  const studentsToWatch = useMemo(() => {
    return students
      .filter(s => s.attentionNeeded)
      .map(s => {
        // 获取该学生的成绩记录并按时间排序
        const sRecords = records
          .filter(r => r.studentId === s.id && r.type === RecordType.SCORE)
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        // 计算下降幅度作为理由
        let reason = '近期表现需关注';
        if (sRecords.length >= 2) {
          const current = sRecords[sRecords.length - 1].value;
          const previous = sRecords[sRecords.length - 2].value;
          const drop = previous - current;
          const dropPercent = Math.round((drop / previous) * 100);
          reason = `近期成绩下降 ${dropPercent}% (${previous}分 → ${current}分)`;
        }

        return {
          id: s.id,
          name: s.name,
          reason,
          status: 'critical'
        };
      })
      .slice(0, 5); // 最多显示5个
  }, [students, records]);

  const stats = useMemo(() => [
    { 
      label: '学生总数', 
      value: students.length, 
      trend: '当前班级人数', 
      icon: <Users className="w-5 h-5 text-orange-600" />, 
      color: 'bg-orange-50' 
    },
    { 
      label: '最近平均分', 
      value: averageScoreStats.value, 
      trend: averageScoreStats.label, 
      icon: <TrendingUp className="w-5 h-5 text-orange-600" />, 
      color: 'bg-orange-50' 
    },
    { 
      label: '本周反馈', 
      value: 0, 
      trend: '本周暂未生成', 
      icon: <MessageSquare className="w-5 h-5 text-orange-600" />, 
      color: 'bg-orange-50' 
    },
    { 
      label: '待关注学生', 
      value: studentsToWatch.length, 
      trend: studentsToWatch.length > 0 ? '需及时干预' : '状态良好', 
      icon: <AlertTriangle className="w-5 h-5 text-orange-600" />, 
      color: 'bg-orange-50' 
    },
  ], [students.length, averageScoreStats, studentsToWatch.length]);

  const quickActions = [
    { id: 'students', title: '导入学生数据', sub: '上传 Excel 文件更新学生信息', icon: <Upload className="w-5 h-5" /> },
    { id: 'feedback', title: '生成家长反馈', sub: 'AI 智能生成个性化反馈话术', icon: <Sparkles className="w-5 h-5" /> },
    { id: 'suggestions', title: '查看教学建议', sub: '基于数据的教学优化建议', icon: <Lightbulb className="w-5 h-5" /> },
    { id: 'docs', title: '使用文档', sub: '了解如何部署和使用系统', icon: <BookOpen className="w-5 h-5" /> },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-1">欢迎使用松果记</h1>
        <p className="text-gray-500">智能教培管理平台，让教学更高效</p>
      </div>

      {/* Row 1: Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.color} group-hover:scale-110 transition-transform`}>
                {stat.icon}
              </div>
            </div>
            <p className="text-xs font-medium text-gray-400">
              {stat.trend}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Quick Actions + AI Assistant Banner */}
        <div className="lg:col-span-8 space-y-8">
          <section>
            <h3 className="text-lg font-bold text-gray-800 mb-6">快捷操作</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {quickActions.map(action => (
                <button
                  key={action.title}
                  onClick={() => onNavigate(action.id)}
                  className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-gray-100 hover:border-orange-200 hover:shadow-lg transition-all text-left group"
                >
                  <div className="p-3 bg-gray-50 rounded-xl text-orange-600 group-hover:bg-orange-50 transition-colors">
                    {action.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900">{action.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{action.sub}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-300 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </button>
              ))}
            </div>
          </section>

          {/* AI Banner */}
          <section className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#C27828] rounded-xl text-white">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">AI 智能助手</h3>
                  <p className="text-sm text-gray-500">随时对话，获取数据分析和建议</p>
                </div>
              </div>
              <button 
                onClick={() => onNavigate('chat')}
                className="px-6 py-2.5 bg-[#C27828] text-white rounded-xl font-bold text-sm shadow-lg shadow-orange-200 hover:bg-[#A56621] transition-all"
              >
                开始对话
              </button>
            </div>
            
            <div className="bg-gray-50/80 p-5 rounded-2xl border border-gray-100">
              <p className="text-xs text-gray-400 mb-2">示例问题：</p>
              <p className="text-sm text-gray-600 italic">“帮我分析本周学生的整体表现情况...”</p>
            </div>
          </section>
        </div>

        {/* Right Column: Students to watch + Tips */}
        <div className="lg:col-span-4 space-y-8">
          <section className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800">需关注学生</h3>
            </div>
            
            <div className="space-y-4 flex-1">
              {studentsToWatch.length > 0 ? (
                studentsToWatch.map((s) => (
                  <div key={s.id} className="group p-4 bg-gray-50/50 rounded-2xl border border-transparent hover:border-orange-100 hover:bg-white transition-all">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 mt-2 rounded-full bg-red-500" />
                      <div>
                        <p className="font-bold text-gray-900">{s.name}</p>
                        <p className="text-xs text-gray-400 mt-1">{s.reason}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                  <CheckCircle2 className="w-10 h-10 mb-2 text-green-500 opacity-50" />
                  <p className="text-sm font-bold">所有学生状态平稳</p>
                </div>
              )}
            </div>
            
            <button 
              onClick={() => onNavigate('students')}
              className="mt-6 flex items-center justify-center gap-2 text-[#C27828] font-bold text-sm hover:underline"
            >
              查看全部 <ArrowRight className="w-4 h-4" />
            </button>

            {/* Little Tips Card */}
            <div className="mt-8 p-6 bg-green-50/50 rounded-2xl border border-green-100">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-green-600" />
                <h4 className="text-sm font-bold text-green-800">小贴士</h4>
              </div>
              <p className="text-xs text-green-700 leading-relaxed">
                定期导入最新数据，AI 可以为您提供更准确的分析和个性化建议。
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
