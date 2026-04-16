# AI 内容中台

AI 内容创作与运营管理平台（Admin 中台 + 前台 Next.js）

## 架构

```
ai-content-platform/
├── backend/          # FastAPI Admin 后台
│   ├── main.py        # 入口
│   ├── config.py      # 配置
│   ├── database.py    # SQLite 数据库
│   ├── models/        # 数据模型
│   ├── routers/       # API 路由
│   └── services/      # AI 服务层
├── src/               # Next.js 前台
│   ├── app/           # 页面
│   └── lib/api.js     # API 客户端
└── .env.example       # 环境变量模板
```

## 快速启动

### 1. 安装后端依赖

```bash
cd ai-content-platform
pip install -r backend/requirements.txt
```

### 2. 配置 API Keys

```bash
cp .env.example .env
# 编辑 .env，填入你的 API Keys
```

### 3. 启动后端

```bash
cd backend
uvicorn main:app --reload --port 8000
```

### 4. 启动前端

```bash
cd ..
npm install
npm run dev
```

### 5. 访问

- 前台: http://localhost:3000
- API 文档: http://localhost:8000/docs

## API 端点

| 端点 | 功能 |
|------|------|
| GET /api/dashboard | 首页统计数据 |
| /api/auth/* | 用户认证 |
| /api/positioning/personas | 人设档案 CRUD + AI |
| /api/positioning/products | 产品档案 CRUD + AI |
| /api/positioning/enterprises | 企业立项 CRUD + AI |
| /api/videos | 视频管理 CRUD |
| /api/assets | 资产管理 + 上传 |
| /api/channels | 渠道管理 CRUD |
| /api/tasks | 任务管理 CRUD |
| /api/copywriting/generate | AI 文案生成 |
| /api/topics/generate | AI 选题生成 |
| /api/agents/chat | AI 通用对话 |
| /api/agents/video-script | AI 视频脚本生成 |
