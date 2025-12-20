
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
  selectedTags: { categoryName: string; tags: string[] }[],
  selectedRecords: Record[],
  styleReference: string,
  extraContext: string,
  lengthOption: 'short' | 'medium' | 'long' = 'medium',
  toneOption: 'praise' | 'balanced' | 'serious' = 'balanced'
): Promise<string[]> => {
  // Always use a fresh instance to ensure up-to-date API key configuration.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const lengthGuide = {
    short: '80-150字，简洁明了，只说重点',
    medium: '200-300字，包含亮点和一条建议',
    long: '400-500字，深度分析，结构完整'
  };
  
  const toneGuide = {
    praise: '以肯定鼓励为主，问题点一笔带过，让家长感到欣慰',
    balanced: '先肯定亮点，再委婉指出问题，给出具体建议',
    serious: '直接指出问题所在，强调需要家长配合重视'
  };

  const prompt = `
    你是一位资深且充满爱心的班主任。请根据以下学生数据，为家长写反馈。
    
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
    ${styleReference || '无'}

    【生成要求】
    1. 长度要求：${lengthGuide[lengthOption]}
    2. 语气要求：${toneGuide[toneOption]}
    3. 格式要求：纯文本，不要使用 Markdown（不要用 **、#、- 等符号），如果是列表请用"1. "或"首先"等文字。
    4. 请生成 2 个不同版本的反馈，用 ===VERSION_SEPARATOR=== 分隔。
    5. 两个版本在表达方式上要有区别，但都符合长度和语气要求。
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });

  const text = response.text || "";
  const versions = text.split('===VERSION_SEPARATOR===').map(v => v.trim()).filter(v => v);
  
  return versions.length > 0 ? versions : ['AI 助手暂时无法生成反馈，请稍后重试。'];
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
    
    要求：
    1. 使用纯文本回复，不要使用 Markdown 格式（不要用 **、#、- 等符号）。
    2. 如果需要列举要点，用"1. 2. 3."或"首先、其次、最后"等文字表达。
    3. 如果用户想看图表（如成绩分布、表现趋势），在回复正文结束后，另起一行输出图表数据，格式如下：
    <<<CHART_DATA>>>
    {
      "chartType": "bar" | "line" | "pie",
      "chartData": Array of objects [{ "name": string, "value": number }]
    }
    <<<END_CHART_DATA>>>
    4. 正文中不要提及 JSON 或图表数据格式。
    5. 始终以自然的语言回答，并根据上下文提供深刻见解。`,
    config: {
      thinkingConfig: { thinkingBudget: 1000 }
    }
  });

  const text = response.text || "";
  
  // 提取并移除图表数据
  const chartMatch = text.match(/<<<CHART_DATA>>>([\s\S]*?)<<<END_CHART_DATA>>>/);
  let chartInfo = null;
  
  if (chartMatch) {
    try {
      chartInfo = JSON.parse(chartMatch[1].trim());
    } catch (e) {
      console.error("Failed to parse chart JSON", e);
    }
  }

  // 移除图表标记和内容，只保留回复文本
  const cleanContent = text.replace(/<<<CHART_DATA>>>[\s\S]*?<<<END_CHART_DATA>>>/, '').trim();

  return {
    role: 'assistant',
    content: cleanContent,
    chartData: chartInfo?.chartData,
    chartType: chartInfo?.chartType
  };
};
