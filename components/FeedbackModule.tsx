
import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  Sparkles, 
  ChevronRight, 
  BookOpen, 
  History, 
  MessageCircle, 
  Copy, 
  RefreshCw,
  Info,
  Sliders,
  AlignLeft,
  MessageSquare,
  Clock,
  X
} from 'lucide-react';
import { Student, Record, TagCategory, FeedbackRecord } from '../types';
import { generateProfessionalFeedback } from '../services/gemini';

interface FeedbackModuleProps {
  students: Student[];
  records: Record[];
  categories: TagCategory[];
}

const FeedbackModule: React.FC<FeedbackModuleProps> = ({ students, records, categories }) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<FeedbackRecord[]>([]);
  
  // 反馈配置状态
  const [selectedCatIds, setSelectedCatIds] = useState<string[]>([]);
  const [selectedRecordIds, setSelectedRecordIds] = useState<string[]>([]);
  const [styleReference, setStyleReference] = useState('');
  const [extraContext, setExtraContext] = useState('');
  const [lengthOption, setLengthOption] = useState<'short' | 'medium' | 'long'>('medium');
  const [toneOption, setToneOption] = useState<'praise' | 'balanced' | 'serious'>('balanced');
  
  // 生成结果
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVersions, setGeneratedVersions] = useState<string[] | null>(null);

  const selectedStudent = useMemo(() => 
    students.find(s => s.id === selectedStudentId), [students, selectedStudentId]);

  const studentRecords = useMemo(() => 
    records.filter(r => r.studentId === selectedStudentId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), 
    [records, selectedStudentId]);

  const filteredStudents = useMemo(() => 
    students.filter(s => s.name.includes(searchTerm) || s.id.includes(searchTerm)), 
    [students, searchTerm]);

  const handleGenerate = async () => {
    if (!selectedStudent) return;
    setIsGenerating(true);
    
    const tagsToPass = selectedCatIds.map(catId => ({
      categoryName: categories.find(c => c.id === catId)?.name || '标签',
      tags: selectedStudent.tags[catId] || []
    })).filter(t => t.tags.length > 0);

    const recordsToPass = studentRecords.filter(r => selectedRecordIds.includes(r.id));

    try {
      const versions = await generateProfessionalFeedback(
        selectedStudent,
        tagsToPass,
        recordsToPass,
        styleReference,
        extraContext,
        lengthOption,
        toneOption
      );
      setGeneratedVersions(versions);

      // Save to history
      const newRecord: FeedbackRecord = {
        id: `fb_${Date.now()}`,
        studentId: selectedStudent.id,
        studentName: selectedStudent.name,
        lengthOption,
        toneOption,
        selectedTags: tagsToPass,
        selectedRecords: recordsToPass,
        extraContext,
        generatedFeedbacks: versions,
        createdAt: new Date().toISOString()
      };
      setHistory(prev => [newRecord, ...prev]);

    } catch (err) {
      alert("生成失败，请稍后重试。");
    } finally {
      setIsGenerating(false);
    }
  };

  const loadFromHistory = (record: FeedbackRecord) => {
    setSelectedStudentId(record.studentId);
    setLengthOption(record.lengthOption);
    setToneOption(record.toneOption);
    setExtraContext(record.extraContext);
    setGeneratedVersions(record.generatedFeedbacks);
    setShowHistory(false);
    // Note: restoring exact tag/record selection state is complex if underlying data changed, 
    // so we just restore the text results and basic config.
  };

  const resetSelection = () => {
    setGeneratedVersions(null);
  };

  if (generatedVersions) {
    return (
      <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-2xl overflow-hidden">
          <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-orange-50/30">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#C27828] text-white flex items-center justify-center shadow-lg shadow-orange-100">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">AI 已为您生成个性化话术</h3>
                <p className="text-sm text-gray-500">已根据 {selectedStudent?.name} 的表现完成定制</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setGeneratedVersions(null)} 
                className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:bg-white px-4 py-2 rounded-xl transition-all"
              >
                <RefreshCw className="w-4 h-4" /> 重新配置
              </button>
            </div>
          </div>
          
          <div className="p-8 bg-gray-50/30">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {generatedVersions.map((version, idx) => (
                <div key={idx} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col h-full">
                  <div className="flex items-center justify-between mb-4">
                     <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-lg text-xs font-bold uppercase">版本 {idx + 1}</span>
                  </div>
                  <div className="flex-1 prose prose-orange max-w-none text-gray-700 leading-loose whitespace-pre-wrap font-medium text-sm">
                    {version}
                  </div>
                  <div className="mt-6 pt-6 border-t border-gray-50">
                     <button 
                      onClick={() => {
                        navigator.clipboard.writeText(version);
                        alert('话术已成功复制到剪贴板！');
                      }}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-[#C27828] hover:text-white transition-all active:scale-95"
                    >
                      <Copy className="w-4 h-4" /> 复制此版本
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8 flex justify-center">
              <button 
                onClick={resetSelection}
                className="px-12 py-3 text-gray-400 font-bold hover:bg-gray-100 rounded-2xl transition-all"
              >
                返回列表
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[75vh]">
        {/* Left Column: Student Selection */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-gray-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="搜索学生姓名..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-orange-500/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredStudents.map(student => (
              <button
                key={student.id}
                onClick={() => {
                  setSelectedStudentId(student.id);
                  setGeneratedVersions(null);
                }}
                className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${
                  selectedStudentId === student.id 
                    ? 'bg-orange-50 text-[#C27828] shadow-sm' 
                    : 'hover:bg-gray-50 text-gray-600'
                }`}
              >
                <div className="flex items-center gap-3 text-left">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                    selectedStudentId === student.id ? 'bg-[#C27828] text-white' : 'bg-orange-100 text-[#C27828]'
                  }`}>
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-sm">{student.name}</p>
                    <p className="text-[10px] opacity-60 uppercase">{student.grade}</p>
                  </div>
                </div>
                {selectedStudentId === student.id && <ChevronRight className="w-4 h-4" />}
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Configuration */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-y-auto scrollbar-hide relative">
           <div className="absolute top-6 right-6 z-10">
              <button 
                onClick={() => setShowHistory(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-xl text-sm font-bold hover:bg-orange-50 hover:text-[#C27828] transition-all"
              >
                <History className="w-4 h-4" /> 历史记录
              </button>
           </div>

          {!selectedStudent ? (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center text-gray-300">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <Users className="w-10 h-10 opacity-20" />
              </div>
              <h3 className="text-xl font-bold text-gray-400">请选择一位学生</h3>
              <p className="text-sm max-w-xs mt-2 font-medium">我们将基于该学生的个性化数据，为您生成最真诚的家校沟通反馈。</p>
            </div>
          ) : (
            <div className="p-10 space-y-10 animate-in fade-in duration-300">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="text-2xl font-bold text-gray-900">配置给 {selectedStudent.name} 的反馈</h3>
                  <span className="px-3 py-1 bg-orange-100 text-[#C27828] rounded-lg text-xs font-bold">{selectedStudent.grade}</span>
                </div>
              </div>

              {/* Data Source Selection */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
                  <BookOpen className="w-4 h-4 text-orange-500" />
                  选择 AI 读取的数据维度
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3 p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">档案标签</h4>
                    <div className="flex flex-wrap gap-2">
                      {categories.map(cat => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCatIds(prev => prev.includes(cat.id) ? prev.filter(id => id !== cat.id) : [...prev, cat.id])}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                            selectedCatIds.includes(cat.id) 
                              ? 'bg-orange-600 border-orange-600 text-white shadow-md' 
                              : 'bg-white border-gray-200 text-gray-400 hover:border-orange-200'
                          }`}
                        >
                          {cat.name} ({selectedStudent.tags[cat.id]?.length || 0})
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">近期评价记录</h4>
                    <div className="max-h-32 overflow-y-auto space-y-2 pr-2">
                      {studentRecords.map(record => (
                        <button
                          key={record.id}
                          onClick={() => setSelectedRecordIds(prev => prev.includes(record.id) ? prev.filter(id => id !== record.id) : [...prev, record.id])}
                          className={`w-full flex items-center justify-between p-2 rounded-lg text-[10px] font-bold border transition-all ${
                            selectedRecordIds.includes(record.id) 
                              ? 'bg-white border-orange-400 text-orange-600 shadow-sm' 
                              : 'bg-white/50 border-gray-100 text-gray-400'
                          }`}
                        >
                          <span className="truncate max-w-[120px]">{record.content}</span>
                          <span className="flex-shrink-0">{record.value}分</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Style & Length */}
              <div className="space-y-6">
                 <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
                  <Sliders className="w-4 h-4 text-orange-500" />
                  生成参数设置
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="flex items-center gap-2 text-[11px] font-bold text-gray-400 mb-3 uppercase tracking-wider">
                      <AlignLeft className="w-3.5 h-3.5" /> 篇幅长度
                    </label>
                    <div className="flex bg-gray-50 p-1 rounded-2xl border border-gray-100">
                      {[
                        { id: 'short', label: '短 (150字)' },
                        { id: 'medium', label: '中 (300字)' },
                        { id: 'long', label: '长 (500字)' }
                      ].map(opt => (
                        <button
                          key={opt.id}
                          onClick={() => setLengthOption(opt.id as any)}
                          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                            lengthOption === opt.id 
                              ? 'bg-[#C27828] text-white shadow-md' 
                              : 'text-gray-500 hover:text-gray-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-[11px] font-bold text-gray-400 mb-3 uppercase tracking-wider">
                      <MessageSquare className="w-3.5 h-3.5" /> 语气基调
                    </label>
                    <div className="flex bg-gray-50 p-1 rounded-2xl border border-gray-100">
                      {[
                        { id: 'praise', label: '夸夸模式' },
                        { id: 'balanced', label: '均衡模式' },
                        { id: 'serious', label: '严肃模式' }
                      ].map(opt => (
                        <button
                          key={opt.id}
                          onClick={() => setToneOption(opt.id as any)}
                          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                            toneOption === opt.id 
                              ? 'bg-[#C27828] text-white shadow-md' 
                              : 'text-gray-500 hover:text-gray-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Teaching Context / Learning */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
                  <Sparkles className="w-4 h-4 text-orange-500" />
                  补充语境
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="flex items-center gap-2 text-[11px] font-bold text-gray-400 mb-2 uppercase tracking-wider">
                      <History className="w-3.5 h-3.5" /> 语气参考/范本案例 (可选)
                    </label>
                    <textarea 
                      placeholder="粘贴您过往满意的反馈话术，AI 将学习其中的语气和逻辑结构..."
                      className="w-full h-20 p-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-orange-500/20 outline-none transition-all placeholder:text-gray-300"
                      value={styleReference}
                      onChange={(e) => setStyleReference(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-[11px] font-bold text-gray-400 mb-2 uppercase tracking-wider">
                      <MessageCircle className="w-3.5 h-3.5" /> 针对本次反馈的额外备注 (可选)
                    </label>
                    <textarea 
                      placeholder="例如：本次重点强调数学计算能力的提升，或者说明其近期情绪波动的具体原因..."
                      className="w-full h-20 p-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-orange-500/20 outline-none transition-all placeholder:text-gray-300"
                      value={extraContext}
                      onChange={(e) => setExtraContext(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="pt-4 pb-8">
                <button 
                  disabled={isGenerating || !selectedStudentId}
                  onClick={handleGenerate}
                  className="w-full flex items-center justify-center gap-3 py-5 bg-gray-900 text-white rounded-2xl font-bold shadow-2xl hover:bg-black transition-all disabled:opacity-30 disabled:cursor-not-allowed group"
                >
                  {isGenerating ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-orange-400 group-hover:scale-125 transition-transform" />
                  )}
                  {isGenerating ? 'AI 正在深度思考并构思话术...' : '一键生成真诚深度反馈'}
                </button>
                <p className="text-center text-[10px] text-gray-400 mt-4 flex items-center justify-center gap-1.5 font-medium">
                  <Info className="w-3 h-3" /> 提示：基于 AI 生成，建议在发送前根据具体情况做微调
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History Drawer Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setShowHistory(false)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-right duration-300">
             <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-gray-900">生成历史</h3>
                <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
             </div>
             
             <div className="space-y-4">
                {history.length === 0 ? (
                  <div className="text-center py-20 text-gray-400 text-sm">暂无历史记录</div>
                ) : (
                  history.map(record => (
                    <div key={record.id} className="p-4 rounded-2xl border border-gray-100 bg-gray-50 hover:border-orange-200 transition-all cursor-pointer" onClick={() => loadFromHistory(record)}>
                       <div className="flex justify-between items-start mb-2">
                          <span className="font-bold text-gray-800">{record.studentName}</span>
                          <span className="text-[10px] text-gray-400 flex items-center gap-1">
                             <Clock className="w-3 h-3" />
                             {new Date(record.createdAt).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                          </span>
                       </div>
                       <div className="flex gap-2">
                          <span className="px-2 py-0.5 bg-white border border-gray-200 rounded text-[10px] text-gray-500">
                            {record.lengthOption === 'short' ? '短' : record.lengthOption === 'medium' ? '中' : '长'}
                          </span>
                          <span className="px-2 py-0.5 bg-white border border-gray-200 rounded text-[10px] text-gray-500">
                            {record.toneOption === 'praise' ? '夸夸' : record.toneOption === 'balanced' ? '均衡' : '严肃'}
                          </span>
                       </div>
                       <p className="mt-3 text-xs text-gray-400 line-clamp-2 italic">
                         {record.generatedFeedbacks[0]}
                       </p>
                    </div>
                  ))
                )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackModule;
