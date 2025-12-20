
import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Sparkles, Loader2, History, PlusCircle, MessageSquare, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell, PieChart, Pie } from 'recharts';
import { Student, Record, ChatMessage, ChatSession } from '../types';
import { processAssistantQuery } from '../services/gemini';

interface ChatInterfaceProps {
  students: Student[];
  records: Record[];
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

const ChatInterface: React.FC<ChatInterfaceProps> = ({ students, records }) => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  
  // Initialize with a default session if empty or create new
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize a session on mount if needed
  useEffect(() => {
    if (sessions.length === 0 && !currentSessionId) {
      startNewChat();
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const startNewChat = () => {
    const newSessionId = `session_${Date.now()}`;
    const initialMsg: ChatMessage = { 
      role: 'assistant', 
      content: '你好！我是松果助手。我可以帮你分析学生表现、生成统计图表或回答关于班级情况的问题。' 
    };
    
    const newSession: ChatSession = {
      id: newSessionId,
      title: '新对话',
      messages: [initialMsg],
      createdAt: new Date().toISOString()
    };

    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSessionId);
    setMessages([initialMsg]);
    setShowHistory(false);
  };

  const loadSession = (session: ChatSession) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    setShowHistory(false);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsgContent = input;
    const userMsg: ChatMessage = { role: 'user', content: userMsgContent };
    
    setInput('');
    setIsLoading(true);

    // Optimistically update UI
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    updateSession(updatedMessages);

    try {
      const response = await processAssistantQuery(userMsgContent, students, records);
      const finalMessages = [...updatedMessages, response];
      setMessages(finalMessages);
      updateSession(finalMessages, userMsgContent); // Update title if it's the first user message
    } catch (err) {
      const errorMsg: ChatMessage = { role: 'assistant', content: '抱歉，我现在遇到了一些困难，请稍后再试。' };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSession = (msgs: ChatMessage[], lastUserMsg?: string) => {
    setSessions(prev => prev.map(s => {
      if (s.id === currentSessionId) {
        let title = s.title;
        // If title is "新对话" and we have a user message, update title
        if (s.title === '新对话' && lastUserMsg) {
          title = lastUserMsg.slice(0, 15) + (lastUserMsg.length > 15 ? '...' : '');
        }
        return { ...s, messages: msgs, title };
      }
      return s;
    }));
  };

  const renderChart = (message: ChatMessage) => {
    if (!message.chartData) return null;

    return (
      <div className="mt-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm h-64 w-full max-w-lg">
        <ResponsiveContainer width="100%" height="100%">
          {message.chartType === 'bar' ? (
            <BarChart data={message.chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{fontSize: 12}} interval={0} />
              <YAxis tick={{fontSize: 12}} />
              <Tooltip />
              <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : message.chartType === 'line' ? (
            <LineChart data={message.chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{fontSize: 12}} interval={0} />
              <YAxis tick={{fontSize: 12}} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          ) : (
            <PieChart>
              <Pie
                data={message.chartData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {message.chartData.map((_: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] relative">
      {/* Header / Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              showHistory ? 'bg-orange-100 text-orange-700' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            <History className="w-4 h-4" />
            历史记录
          </button>
          <button 
            onClick={startNewChat}
            className="flex items-center gap-2 px-4 py-2 bg-white text-gray-600 border border-gray-200 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            新对话
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden bg-white rounded-2xl border border-gray-200 shadow-lg relative">
        {/* History Sidebar / Drawer */}
        <div className={`absolute inset-y-0 left-0 w-64 bg-gray-50 border-r border-gray-100 transform transition-transform duration-300 z-20 ${
          showHistory ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="p-4 border-b border-gray-100 font-bold text-gray-700">会话历史</div>
          <div className="overflow-y-auto h-full p-2 space-y-1 pb-20">
            {sessions.map(s => (
              <button
                key={s.id}
                onClick={() => loadSession(s)}
                className={`w-full text-left p-3 rounded-xl transition-all ${
                  currentSessionId === s.id ? 'bg-orange-100 text-orange-800' : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <MessageSquare className="w-3.5 h-3.5 opacity-60" />
                  <span className="text-sm font-bold truncate block">{s.title}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-gray-400 pl-5">
                  <Clock className="w-3 h-3" />
                  {new Date(s.createdAt).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/30"
          >
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
              >
                <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'user' ? 'bg-blue-600' : 'bg-green-600'
                  }`}>
                    {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Sparkles className="w-5 h-5 text-white" />}
                  </div>
                  <div className="space-y-2 min-w-0">
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                    }`}>
                      {msg.content}
                    </div>
                    {renderChart(msg)}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-2">
                    <span className="text-sm text-gray-500 italic">正在思考并调取数据...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 bg-white border-t border-gray-100 z-10">
            <div className="relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="问问 AI 助手班级情况..."
                className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Overlay backdrop for mobile/small screens or just to dim when history is open */}
      {showHistory && (
        <div 
          className="absolute inset-0 bg-black/5 z-10 rounded-2xl" 
          onClick={() => setShowHistory(false)}
        />
      )}
    </div>
  );
};

export default ChatInterface;
