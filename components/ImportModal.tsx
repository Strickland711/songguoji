
import React, { useState } from 'react';
import { X, Upload, Check, AlertCircle, ArrowRight, Tags, FileSpreadsheet, Sparkles, Eye, EyeOff } from 'lucide-react';
import { Student, TagCategory } from '../types';
import * as XLSX from 'xlsx';

interface ImportModalProps {
  onClose: () => void;
  onImport: (newStudents: Student[], newCategories: TagCategory[]) => void;
  categories: TagCategory[];
}

interface ColumnConfig {
  header: string;
  isPrimary: 'name' | 'grade' | 'none';
  includeAsTag: boolean;
  categoryName: string;
  previewValues: string[];
}

const ImportModal: React.FC<ImportModalProps> = ({ onClose, onImport, categories }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [isParsing, setIsParsing] = useState(false);
  const [rawData, setRawData] = useState<any[][]>([]);
  const [colConfigs, setColConfigs] = useState<ColumnConfig[]>([]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

        if (rows.length > 0) {
          const headers = rows[0].map(h => String(h || '').trim());
          const dataRows = rows.slice(1).filter(r => r.some(cell => cell));
          
          const initialConfigs: ColumnConfig[] = headers.map((h, i) => {
            const head = h.toLowerCase();
            let isPrimary: ColumnConfig['isPrimary'] = 'none';
            if (head.includes('名')) isPrimary = 'name';
            else if (head.includes('级') || head.includes('班')) isPrimary = 'grade';

            return {
              header: h,
              isPrimary,
              includeAsTag: isPrimary === 'none',
              categoryName: h || `分类 ${i + 1}`,
              previewValues: dataRows.slice(0, 3).map(r => String(r[i] || ''))
            };
          });

          setRawData(dataRows);
          setColConfigs(initialConfigs);
          setStep(2);
        }
      } catch (error) {
        alert("文件解析失败，请检查格式。");
      } finally {
        setIsParsing(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const executeImport = () => {
    const newCategories: TagCategory[] = colConfigs
      .filter(c => c.includeAsTag)
      .map(c => ({ id: `cat_${Date.now()}_${c.header}`, name: c.categoryName }));

    const importedStudents: Student[] = rawData.map((row, rowIndex) => {
      const student: Student = {
        id: `s_${Date.now()}_${rowIndex}`,
        name: '',
        grade: '',
        parentContact: '-',
        tags: {}
      };

      colConfigs.forEach((config, colIndex) => {
        const val = String(row[colIndex] || '').trim();
        if (!val) return;

        if (config.isPrimary === 'name') student.name = val;
        else if (config.isPrimary === 'grade') student.grade = val;
        else if (config.includeAsTag) {
          const catId = newCategories.find(nc => nc.name === config.categoryName)?.id;
          if (catId) {
            if (!student.tags[catId]) student.tags[catId] = [];
            student.tags[catId].push(val);
          }
        }
      });

      return student;
    });

    onImport(importedStudents, newCategories);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl flex flex-col max-h-[90vh] scale-in-center overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-xl text-orange-600">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">智能导入：姓名 & 班级优先</h2>
              <p className="text-xs text-gray-500">映射核心字段，其余信息将自动转化为档案标签</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {step === 1 ? (
            <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-gray-200 rounded-3xl bg-gray-50/50">
              <Upload className={`w-12 h-12 mb-4 ${isParsing ? 'animate-bounce text-orange-300' : 'text-orange-500'}`} />
              <h3 className="text-lg font-bold text-gray-800">{isParsing ? '正在解析表格...' : '拖拽或点击上传 Excel'}</h3>
              <p className="text-sm text-gray-400 mt-2 mb-6 text-center">系统会自动识别姓名和班级，并将其他列转为标签</p>
              <label className="px-10 py-3.5 bg-[#C27828] text-white rounded-2xl font-bold cursor-pointer hover:bg-[#A56621] shadow-xl shadow-orange-100 transition-all">
                选择文件
                <input type="file" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {colConfigs.map((config, i) => (
                  <div key={i} className={`p-5 rounded-2xl border transition-all ${config.isPrimary !== 'none' ? 'border-orange-200 bg-orange-50/30' : 'border-gray-100 bg-white'}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">原始列名: {config.header}</span>
                        <div className="flex items-center gap-2 mt-1">
                          {config.isPrimary === 'name' ? <Check className="w-4 h-4 text-green-500" /> : null}
                          <select 
                            className="text-sm font-bold bg-transparent outline-none border-b border-dashed border-gray-300 focus:border-orange-500 pb-0.5"
                            value={config.isPrimary}
                            onChange={(e) => {
                              const newConfigs = [...colConfigs];
                              newConfigs[i].isPrimary = e.target.value as any;
                              if (e.target.value !== 'none') newConfigs[i].includeAsTag = false;
                              setColConfigs(newConfigs);
                            }}
                          >
                            <option value="none">作为自定义标签</option>
                            <option value="name">📌 核心：学生姓名</option>
                            <option value="grade">📌 核心：所在班级</option>
                          </select>
                        </div>
                      </div>
                      
                      {config.isPrimary === 'none' && (
                        <button 
                          onClick={() => {
                            const newConfigs = [...colConfigs];
                            newConfigs[i].includeAsTag = !newConfigs[i].includeAsTag;
                            setColConfigs(newConfigs);
                          }}
                          className={`p-2 rounded-lg transition-colors ${config.includeAsTag ? 'text-orange-600 bg-orange-100' : 'text-gray-300 bg-gray-50'}`}
                        >
                          {config.includeAsTag ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                      )}
                    </div>

                    {config.isPrimary === 'none' && config.includeAsTag && (
                      <div className="mt-4 space-y-3 animate-in fade-in duration-300">
                        <div>
                          <label className="text-[10px] text-gray-500 font-bold mb-1 block uppercase">分类名称</label>
                          <input 
                            type="text"
                            value={config.categoryName}
                            onChange={(e) => {
                              const newConfigs = [...colConfigs];
                              newConfigs[i].categoryName = e.target.value;
                              setColConfigs(newConfigs);
                            }}
                            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500/20 outline-none"
                            placeholder="如：兴趣爱好"
                          />
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {config.previewValues.map((v, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-gray-100 text-[10px] text-gray-500 rounded truncate max-w-[80px]">{v || '(空)'}</span>
                          ))}
                          <span className="text-[10px] text-gray-300 italic">...预览数据</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex justify-between items-center bg-gray-50/50">
          <p className="text-xs text-gray-400">
            {step === 2 && `识别到 ${rawData.length} 名学生，${colConfigs.filter(c => c.includeAsTag).length} 个标签分类`}
          </p>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-6 py-2.5 text-gray-500 font-bold">取消</button>
            {step === 2 && (
              <button 
                onClick={executeImport}
                className="px-10 py-2.5 bg-[#C27828] text-white rounded-xl font-bold shadow-lg shadow-orange-200 hover:bg-[#A56621] transition-all flex items-center gap-2"
              >
                完成映射并导入
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
