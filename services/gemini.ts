
import { GoogleGenAI } from "@google/genai";
import { Student, Record, ChatMessage } from '../types';

export const generateWeeklyReport = async (student: Student, records: Record[]): Promise<string> => {
  // Always use a fresh instance to ensure up-to-date API key configuration.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const dataString = JSON.stringify({ student, records });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `基于以下学生数据 [Data]，生成一段发给家长的周报，要求包含进步点、待改进点，字数 200 字以内。
    Data: ${dataString}`,
  });
  return response.text || "无法生成周报，请检查网络或配置。";
};

export const generateProfessionalFeedback = async (
  student: Student,
  selectedTags: { categoryName: string, tags: string[] }[],
  selectedRecords: Record[],
  styleReference: string,
  extraContext: string
): Promise<string> => {
  // Always use a fresh instance to ensure up-to-date API key configuration.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    你是一位资深且充满爱心的班主任。请根据以下学生数据，为家长写一段一对一的深度反馈。
    
    【学生基本信息】
    姓名：${student.name}
    班级：${student.grade}
    
    【关键表现标签】
    ${selectedTags.map(t => `${t.categoryName}: ${t.tags.join(', ')}`).join('\n')}
    
    【近期具体记录】
    ${selectedRecords.map(r => `${r.date} ${r.content}: ${r.value}${r.maxScore ? '/' + r.maxScore : ''}`).join('\n')}
    
    【老师补充背景/要求】
    ${extraContext || '无特别补充'}
    
    【风格参考/范例】
    ${styleReference || '采用诚恳、专业、从学生长远发展出发、家校共育的口吻'}

    要求：
    1. 结构清晰：首先真诚肯定孩子的闪光点和进步；然后委婉但清晰地指出存在的问题及原因；最后给出具体的家庭配合建议。
    2. 情感连接：语言要温暖，要让家长感受到老师是在和他们一起努力。
    3. 拒绝模板化：必须结合上述具体标签和记录进行个性化分析。
    4. 字数建议：300-500字。
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });

  return response.text || "AI 助手暂时无法生成反馈，请稍后重试。";
};

export const processAssistantQuery = async (
  query: string,
  allStudents: Student[],
  allRecords: Record[]
): Promise<ChatMessage> => {
  // Always use a fresh instance to ensure up-to-date API key configuration.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const context = `
    Students: ${JSON.stringify(allStudents)}
    Recent Records: ${JSON.stringify(allRecords.slice(-20))}
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `你是一个智能教育助手。回答用户的查询：'${query}'。
    上下文：${context}
    
    如果用户想看图表（如成绩分布、表现趋势），请在回复中包含一个JSON块，格式如下：
    {
      "chartType": "bar" | "line" | "pie",
      "chartData": Array of objects [{ "name": string, "value": number }]
    }
    
    始终以自然的语言回答，并根据上下文提供深刻见解。`,
    config: {
      thinkingConfig: { thinkingBudget: 1000 }
    }
  });

  const text = response.text || "";
  let chartMatch = text.match(/\{[\s\S]*"chartData"[\s\S]*\}/);
  let chartInfo = null;
  
  if (chartMatch) {
    try {
      chartInfo = JSON.parse(chartMatch[0]);
    } catch (e) {
      console.error("Failed to parse chart JSON", e);
    }
  }

  return {
    role: 'assistant',
    content: text.replace(/\{[\s\S]*"chartData"[\s\S]*\}/, '').trim(),
    chartData: chartInfo?.chartData,
    chartType: chartInfo?.chartType
  };
};
