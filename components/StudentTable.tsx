
import React, { useState, useMemo } from 'react';
import { 
  AlertCircle, 
  FileText, 
  Trash2, 
  Filter, 
  Search, 
  Sparkles, 
  Settings2, 
  Check,
  ChevronDown,
  XCircle
} from 'lucide-react';
import { Student, Record, TagCategory } from '../types';
import { generateWeeklyReport } from '../services/gemini';

interface StudentTableProps {
  students: Student[];
  records: Record[];
  categories: TagCategory[];
  onUpdateRecords: (records: Record[]) => void;
  onDeleteStudent: (id: string) => void;
}

const StudentTable: React.FC<StudentTableProps> = ({ 
  students, 
  records, 
  categories,
  onUpdateRecords, 
  onDeleteStudent 
}) => {
  const [loadingReport, setLoadingReport] = useState<string | null>(null);
  const [reportResult, setReportResult] = useState<{name: string, content: string} | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // 视图控制：哪些分类需要作为列显示
  const [visibleCatIds, setVisibleCatIds] = useState<string[]>([]);
  const [showConfig, setShowConfig] = useState(false);

  // 筛选控制：每个分类选中的标签
  // Fix: Use index signature for local state
  const [activeFilters, setActiveFilters] = useState<{ [key: string]: string[] }>({});

  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           student.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Fix: Use Object.keys to avoid 'unknown' type inference from Object.entries on indexed types
      const matchesFilters = Object.keys(activeFilters).every(catId => {
        const selectedTags = activeFilters[catId];
        if (!selectedTags || selectedTags.length === 0) return true;
        const studentTags = student.tags[catId] || [];
        return selectedTags.some(tag => studentTags.includes(tag));
      });

      return matchesSearch && matchesFilters;
    });
  }, [students, searchQuery, activeFilters]);

  const allTagsByCategory = useMemo(() => {
    // Fix: Correctly aggregate tags by category using explicit types and keys to avoid 'unknown' type errors
    const map: { [key: string]: Set<string> } = {};
    students.forEach(s => {
      Object.keys(s.tags).forEach(catId => {
        const tags = s.tags[catId];
        if (!map[catId]) map[catId] = new Set<string>();
        tags.forEach(t => map[catId].add(t));
      });
    });
    return map;
  }, [students]);

  const handleGenerateReport = async (student: Student) => {
    setLoadingReport(student.id);
    const studentRecords = records.filter(r => r.studentId === student.id);
    const result = await generateWeeklyReport(student, studentRecords);
    setReportResult({ name: student.name, content: result });
    setLoadingReport(null);
  };

  const toggleFilter = (catId: string, tag: string) => {
    setActiveFilters(prev => {
      const current = prev[catId] || [];
      const next = current.includes(tag) ? current.filter(t => t !== tag) : [...current, tag];
      return { ...prev, [catId]: next };
    });
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Bar */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text"
              placeholder="搜索姓名或 ID..."
              className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button 
              onClick={() => setShowConfig(!showConfig)}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-bold transition-all border ${showConfig ? 'bg-orange-600 text-white border-orange-600 shadow-lg shadow-orange-200' : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'}`}
            >
              <Settings2 className="w-4 h-4" />
              视图配置
            </button>
            {Object.keys(activeFilters).some(k => activeFilters[k].length > 0) && (
              <button 
                onClick={() => setActiveFilters({})}
                className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all"
              >
                <XCircle className="w-4 h-4" /> 清除筛选
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Filters Area */}
        <div className="flex flex-wrap gap-4 pt-2 border-t border-gray-50">
          {categories.map(cat => {
            // Fix: Access tagSet through catId to ensure strings are passed to Array.from and subsequent components
            const tagSet = allTagsByCategory[cat.id];
            const tags = tagSet ? Array.from(tagSet) : [];
            if (tags.length === 0) return null;
            return (
              <div key={cat.id} className="group relative">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl text-xs font-bold text-gray-500 cursor-default">
                  <Filter className="w-3 h-3" />
                  {cat.name}
                  <ChevronDown className="w-3 h-3 group-hover:rotate-180 transition-transform" />
                </div>
                <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-100 rounded-2xl shadow-xl p-2 z-50 hidden group-hover:block animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="max-h-48 overflow-y-auto space-y-1">
                    {tags.map(tag => (
                      <button 
                        key={tag}
                        onClick={() => toggleFilter(cat.id, tag)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${activeFilters[cat.id]?.includes(tag) ? 'bg-orange-50 text-orange-600' : 'hover:bg-gray-50 text-gray-600'}`}
                      >
                        {tag}
                        {activeFilters[cat.id]?.includes(tag) && <Check className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* View Config Panel */}
      {showConfig && (
        <div className="bg-orange-50/50 border border-orange-100 p-6 rounded-3xl animate-in slide-in-from-top-4 duration-300">
          <h4 className="text-xs font-bold text-orange-800 uppercase tracking-widest mb-4">选择要在档案库中展示的分类列</h4>
          <div className="flex flex-wrap gap-3">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setVisibleCatIds(prev => prev.includes(cat.id) ? prev.filter(id => id !== cat.id) : [...prev, cat.id])}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${visibleCatIds.includes(cat.id) ? 'bg-white border-orange-300 text-orange-700 shadow-sm' : 'bg-gray-100/50 border-transparent text-gray-400'}`}
              >
                {visibleCatIds.includes(cat.id) ? <Check className="w-3 h-3" /> : <div className="w-3 h-3 rounded-full border border-gray-300" />}
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">核心档案</th>
                {visibleCatIds.map(catId => (
                  <th key={catId} className="px-6 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                    {categories.find(c => c.id === catId)?.name}
                  </th>
                ))}
                <th className="px-6 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">状态监控</th>
                <th className="px-6 py-5 text-right text-[11px] font-bold text-gray-400 uppercase tracking-widest">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredStudents.length > 0 ? (
                filteredStudents.map(student => (
                  <tr key={student.id} className="hover:bg-gray-50/50 transition-all group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 font-bold border border-orange-100">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 group-hover:text-[#C27828] transition-colors">{student.name}</p>
                          <p className="text-xs text-gray-400 font-medium">{student.grade}</p>
                        </div>
                      </div>
                    </td>
                    {visibleCatIds.map(catId => (
                      <td key={catId} className="px-6 py-5">
                        <div className="flex flex-wrap gap-1">
                          {(student.tags[catId] || []).map(tag => (
                            <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-bold rounded-lg border border-gray-200">
                              {tag}
                            </span>
                          ))}
                          {(!student.tags[catId] || student.tags[catId].length === 0) && <span className="text-gray-300 text-[10px]">—</span>}
                        </div>
                      </td>
                    ))}
                    <td className="px-6 py-5">
                      {student.attentionNeeded ? (
                        <div className="flex items-center gap-1.5 text-red-500 bg-red-50 px-3 py-1.5 rounded-2xl w-fit border border-red-100 animate-pulse">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">表现异常</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-green-500 bg-green-50 px-3 py-1.5 rounded-2xl w-fit border border-green-100">
                          <Check className="w-3.5 h-3.5" />
                          <span className="text-[10px] font-bold uppercase tracking-wider">状态平稳</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleGenerateReport(student)}
                          className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                          title="生成 AI 周报"
                        >
                          {loadingReport === student.id ? <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent animate-spin rounded-full" /> : <FileText className="w-4.5 h-4.5" />}
                        </button>
                        <button 
                          onClick={() => onDeleteStudent(student.id)}
                          className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={visibleCatIds.length + 3} className="py-24 text-center">
                    <div className="flex flex-col items-center opacity-30">
                      <Search className="w-12 h-12 mb-4" />
                      <p className="text-sm font-bold uppercase tracking-widest">未找到匹配的学生记录</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {reportResult && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[70] animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-xl w-full shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-400 via-orange-600 to-orange-400" />
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-2xl text-orange-600">
                <Sparkles className="w-6 h-6" />
              </div>
              {reportResult.name} 的成长反馈
            </h3>
            <div className="bg-gray-50/80 p-6 rounded-3xl text-gray-700 leading-relaxed text-sm border border-gray-100 max-h-[50vh] overflow-y-auto mb-8 font-medium">
              {reportResult.content}
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => setReportResult(null)}
                className="flex-1 py-4 text-gray-400 font-bold hover:text-gray-600 transition-colors"
              >
                关闭
              </button>
              <button 
                className="flex-[2] py-4 bg-[#C27828] text-white rounded-2xl font-bold hover:bg-[#A56621] shadow-xl shadow-orange-100 transition-all"
                onClick={() => {
                  navigator.clipboard.writeText(reportResult.content);
                  alert('文案已复制');
                }}
              >
                复制发给家长
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentTable;
