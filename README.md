# 松果记 (Pinecone Notes) 🌲

**松果记** 是一款专为中小教培机构打造的 AI 驱动型智能管理平台。通过集成 Google Gemini 3.0 系列模型，实现学生表现的深度分析、自动化家长报告生成以及交互式数据可视化，旨在为老师减负，为教学增效。

---

## ✨ 核心功能

- **智能仪表板**：多维度展示学生总数、平均成绩及本周反馈趋势。
- **异常预警系统**：AI 自动捕捉成绩大幅波动的学生，实现精准教学干预。
- **AI 智能助手**：支持自然语言查询，可直接生成成绩分布图、趋势图等可视化报表。
- **自动化周报**：一键调取学生近期表现数据，生成专业、温情的家长反馈话术。
- **角色化管理**：支持校长（全校视角）与教师（班级视角）双重登录模式。

---

## 🛠️ 技术栈

- **核心框架**: React 19 (ESM Mode)
- **样式处理**: Tailwind CSS
- **图标库**: Lucide React
- **数据可视化**: Recharts
- **人工智能**: Google Gemini API (@google/genai)
- **模块管理**: Import Maps (无须繁琐的 node_modules 安装)

---

## 🚀 快速开始

由于本项目采用了现代浏览器的原生 ESM 模块化加载方案（Import Maps），部署过程极其简单，**无需执行 npm install**。

### 1. 环境准备
确保您的计算机上安装了 [Node.js](https://nodejs.org/) (用于启动本地开发服务器)。

### 2. 获取代码
```bash
git clone https://github.com/your-repo/pinecone-notes.git
cd pinecone-notes
```

### 3. 配置 API Key
本项目依赖 Google Gemini API。您需要获取一个 API Key 并将其设置为环境变量。

1. 前往 [Google AI Studio](https://aistudio.google.com/) 获取免费的 API Key。
2. 在本地终端中设置环境变量（或使用您偏好的开发环境配置工具）：

**macOS/Linux:**
```bash
export API_KEY=您的_GEMINI_API_KEY
```

**Windows (PowerShell):**
```powershell
$env:API_KEY="您的_GEMINI_API_KEY"
```

### 4. 启动本地服务器
推荐使用简单的静态服务器（如 `serve` 或 `live-server`）来预览。如果您有 Node.js，可以直接运行：

```bash
# 使用 npx 直接运行，无需全局安装
npx serve .
```

打开浏览器访问 `http://localhost:3000` 即可查看。

---

## 📁 项目结构

- `index.html`: 入口文件，包含 Import Maps 依赖定义。
- `index.tsx`: React 根渲染配置。
- `App.tsx`: 应用主架构及路由逻辑。
- `types.ts`: TypeScript 类型定义（学生、记录、消息等）。
- `services/`: AI 服务层，封装了 Gemini 的调用接口。
- `components/`:
    - `Dashboard.tsx`: 数据大盘。
    - `StudentTable.tsx`: 学生档案与筛选过滤。
    - `ChatInterface.tsx`: AI 助手对话界面。
    - `Login.tsx`: 角色选择界面。

---

## 💡 注意事项

- **浏览器兼容性**：请使用 Chrome 110+、Edge 110+ 或 Safari 16.4+ 以支持 Import Maps 和最新的 ESM 特性。
- **网络连接**：由于 AI 服务调用 Google 全球节点，请确保您的网络环境可以顺畅访问 `generativelanguage.googleapis.com`。
- **数据隐私**：本地演示版使用的是 `constants.tsx` 中的 Mock 数据，实际部署时可对接后端 API。

---

## 📄 开源协议
本项目采用 MIT 协议开源。

---
*松果记 - 让每一颗“松果”都能在智能的光合作用下茁壮成长。*