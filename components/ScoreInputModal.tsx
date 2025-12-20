
import React, { useState } from 'react';
import { X, Check, FileSignature, Calendar, Target, AlertCircle } from 'lucide-react';
import { Student } from '../types';

interface ScoreInputModalProps {
  students: Student[];
  onClose: () => void;
  onSave: (examData: { name: string; maxScore: number; date: string }, scores: { [studentId: string]: number }) => void;
}

const ScoreInputModal: React.FC<ScoreInputModalProps> = ({ students, onClose, onSave }) => {
  const [examName, setExamName] = useState('');
  const [maxScore, setMaxScore] = useState<number>(100);
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [scores, setScores] = useState<{ [key: string]: string }>({});
  const [errors, setErrors] = useState<{ [key: string]: boolean }>({});

  const handleScoreChange = (studentId: string, value: string) => {
    // Allow empty string or numbers
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setScores(prev => ({ ...prev, [studentId]: value }));
      
      // Validate immediately
      if (value !== '' && Number(value) > maxScore) {
        setErrors(prev => ({ ...prev, [studentId]: true }));
      } else {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[studentId];
          return newErrors;
        });
      }
    }
  };

  const handleSave = () => {
    if (!examName.trim()) {
      alert('请输入考试名称');
      return;
    }

    const validScores: { [key: string]: number } = {};
    let hasError = false;

    Object.entries(scores).forEach(([studentId, scoreStr]) => {
      if (scoreStr.trim() !== '') {
        const scoreNum = Number(scoreStr);
        if (scoreNum > maxScore) {
          hasError = true;
          setErrors(prev => ({ ...prev, [studentId]: true }));
        } else {
          validScores[studentId] = scoreNum;
        }
      }
    });

    if (hasError) {
      alert('部分学生成绩超过满分，请修正后再提交。');
      return;
    }

    if (Object.keys(validScores).length === 0) {
      alert('请至少录入一名学生的成绩。');
      return;
    }

    onSave(
      { name: examName, maxScore, date: examDate },
      validScores
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh] scale-in-center overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-xl text-orange-600">
              <FileSignature className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">成绩快速录入</h2>
              <p className="text-xs text-gray-500">批量记录学生考试成绩，自动计算波动</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50/30">
          {/* Exam Info Form */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <FileSignature className="w-3.5 h-3.5" /> 考试名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                placeholder="例如：第三单元数学测验"
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" /> 满分分值 <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={maxScore}
                onChange={(e) => setMaxScore(Number(e.target.value))}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> 考试日期
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Student List */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-800 ml-1">学生成绩列表</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {students.map(student => (
                <div 
                  key={student.id} 
                  className={`flex items-center justify-between p-4 bg-white rounded-xl border transition-all ${
                    scores[student.id] 
                      ? errors[student.id] 
                        ? 'border-red-200 shadow-sm ring-1 ring-red-100' 
                        : 'border-orange-200 shadow-sm' 
                      : 'border-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                      scores[student.id] ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {student.name.charAt(0)}
                    </div>
                    <span className={`text-sm font-bold ${scores[student.id] ? 'text-gray-900' : 'text-gray-500'}`}>
                      {student.name}
                    </span>
                  </div>
                  <div className="relative w-20">
                    <input
                      type="text"
                      placeholder="未考"
                      value={scores[student.id] || ''}
                      onChange={(e) => handleScoreChange(student.id, e.target.value)}
                      className={`w-full px-3 py-1.5 text-right rounded-lg text-sm font-bold border outline-none focus:ring-2 transition-all ${
                        errors[student.id]
                          ? 'bg-red-50 border-red-200 text-red-600 focus:ring-red-100'
                          : 'bg-gray-50 border-gray-200 focus:ring-orange-500/20 focus:border-orange-500'
                      }`}
                    />
                    {errors[student.id] && (
                      <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5">
                        <AlertCircle className="w-2 h-2" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex justify-between items-center bg-gray-50/50">
          <p className="text-xs text-gray-400">
            {Object.keys(scores).filter(k => scores[k] !== '').length} 人已录入成绩，空项将自动跳过
          </p>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-6 py-2.5 text-gray-500 font-bold hover:bg-gray-100 rounded-xl transition-colors">取消</button>
            <button 
              onClick={handleSave}
              className="px-10 py-2.5 bg-[#C27828] text-white rounded-xl font-bold shadow-lg shadow-orange-200 hover:bg-[#A56621] transition-all flex items-center gap-2 active:scale-95"
            >
              <Check className="w-4 h-4" />
              确认提交
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreInputModal;
