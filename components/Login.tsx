
import React from 'react';
import { User as UserIcon, TrendingDown } from 'lucide-react';
import { User, UserRole } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  users: User[];
}

const Login: React.FC<LoginProps> = ({ onLogin, users }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center bg-green-600 p-3 rounded-2xl mb-4 shadow-lg shadow-green-200">
            <TrendingDown className="text-white w-8 h-8 rotate-180" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">松果记 (Pinecone Notes)</h1>
          <p className="mt-2 text-gray-600 font-medium">智能教培提效平台</p>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-6 text-center">选择角色登录</h2>
          <div className="space-y-4">
            {users.map(u => (
              <button
                key={u.id}
                onClick={() => onLogin(u)}
                className="w-full flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-green-500 hover:bg-green-50 transition-all group"
              >
                <div className={`p-3 rounded-lg ${u.role === UserRole.PRINCIPAL ? 'bg-indigo-100 text-indigo-600' : 'bg-green-100 text-green-600'}`}>
                  <UserIcon className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-gray-900 group-hover:text-green-700">{u.name}</p>
                  <p className="text-xs text-gray-500 uppercase font-semibold">{u.role} {u.assignedGrade ? `(${u.assignedGrade})` : ''}</p>
                </div>
              </button>
            ))}
          </div>
          <p className="mt-8 text-center text-xs text-gray-400">
            Pinecone Notes v1.0 • Powered by Gemini AI
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
