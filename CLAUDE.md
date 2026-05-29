# 模型站后台管理系统

全栈 monorepo：前端 React 19 + 后端 Express 5 + SQLite，带完整的测试/正式环境权限体系。

## 运行

```bash
pnpm dev          # 前端 :3000 + 后端 :3001 并行启动
pnpm dev:client   # 仅前端
pnpm dev:server   # 仅后端
pnpm build        # 全部构建
pnpm test         # 前端单元测试（Vitest + jsdom）
pnpm lint         # ESLint
```

## 技术栈

| 层 | 前端 | 后端 |
|------|------|------|
| 框架 | React 19 | Express 5 |
| 构建 | Vite 8 (Rolldown) | tsx (watch) |
| 语言 | TypeScript 6 | TypeScript 6 |
| 状态管理 | TanStack Query 5 + Zustand 5 | — |
| UI | Ant Design 6 + Tailwind CSS 4 | — |
| 数据库 | — | node:sqlite (Node.js 24 内置) |
| 测试 | Vitest 4 + Testing Library 16 | — |
| 包管理 | pnpm 11 (monorepo) | pnpm 11 |

## 目录结构

```
model-station-admin/
├── packages/
│   ├── client/                 # 前端 React SPA
│   │   └── src/
│   │       ├── api/            # Axios 实例 + 业务接口 + queryKeys
│   │       ├── features/       # 按业务领域组织 (features/ 非 pages/)
│   │       │   ├── models/     # 模型管理: prod/test 双版本
│   │       │   ├── evaluation/ # 模型评测
│   │       │   ├── datasets/   # 数据集
│   │       │   └── system/     # 系统管理
│   │       ├── lib/            # 权限引擎: env.ts + permission.ts
│   │       ├── stores/         # Zustand: auth + permissions + env
│   │       ├── hooks/          # usePermission
│   │       ├── components/     # Permission 声明式组件
│   │       ├── layouts/        # BaseLayout: 侧边栏 + 环境切换
│   │       └── router.tsx      # 路由表 + AuthGuard 守卫
│   └── server/
│       └── src/
│           ├── db/             # connection.ts (node:sqlite) + schema.ts
│           ├── middleware/      # auth.ts (JWT) + permission.ts (RBAC)
│           └── routes/         # auth / models / evaluation / datasets / system
├── shared/                     # 前后端共享类型
│   ├── permissions.ts          # PermissionCode 联合类型
│   ├── api.ts                  # ApiResponse / PaginatedData
│   └── models.ts               # 业务模型类型
├── pnpm-workspace.yaml         # 声明 packages/* 和 shared 为子包
└── package.json                # 根 workspace 脚本
```

## 核心设计

### 权限体系

权限码使用语义化标准，不嵌环境信息：

```
model:read     model:write     model:delete     model:export
evaluation:read   evaluation:write
dataset:read   dataset:write   dataset:upload
system:read    system:write
dashboard
```

三层控制：
- 路由层：`<AuthGuard permission="model:read">` → 进不去跳 403
- 组件层：`<Permission code="model:write">` / `usePermission()` → 看不到按钮
- API 层：后端 `requirePermission('model:write')` 中间件 → 调不了接口

环境独立于权限：
- `availableEnvs`：登录时后端返回 `['prod']` / `['prod','test']`
- `currentEnv`：用户运行时切换，影响 baseUrl、X-Env header、渲染哪个版本组件
- 权限码不含环境：`model:write` 在所有环境都是同一个码，环境信息由 `currentEnv` 独立提供

### 测试/正式环境区分

同一部署产物，运行时通过权限码和环境切换区分：

```
同一个 /models：
  currentEnv='test'  → <ModelsTest />  (8列 + 实验功能 + 警示条)
  currentEnv='prod' → <ModelsProd />  (6列 + 稳定功能)
```

功能升级流程：`components/test/` 新组件 → 验证通过 → 覆盖 `components/prod/` → 权限码不变。

### 后端数据库

SQLite 文件数据库，5 张 RBAC 表 + 4 张业务表：

```
users → user_roles → roles → role_permissions → permissions
```

种子数据预置三个用户（密码 123456）：

| 用户 | 角色 | 权限数 | 环境 |
|------|------|--------|------|
| admin | admin | 12（全部） | prod, test |
| developer | developer | 9（无删除/导出） | test |
| operator | operator | 7（只读+数据集） | prod |

### 为什么 features/ 不是 pages/

按业务领域组织，不按路由组织。`features/models/` 包含该模块的 API 函数、types、hooks、prod/test 双版本组件。删除模块 = 删一个文件夹。路由表只是薄薄一层。

### 为什么单路由表

测试和正式共享页面结构。拆两套路由 → 每次新增页面登记两处 → 功能升级改路由文件 → 容易遗漏。差异在 AuthGuard 运行时判断，不在路由表本身。

### 前后端数据流

```
用户登录 → POST /api/auth/login
  → 后端查 users → roles → permissions → 签发 JWT（内含权限）
  → 前端 store.login() 写入 Zustand（persist localStorage）

后续请求：
  → axios 拦截器注入 Authorization + X-Env header
  → 后端 authMiddleware 解码 JWT → req.user
  → requirePermission() 检查权限 → 放行或 403
  → 路由处理函数查 SQLite（WHERE env = ?）→ 返回 JSON
```

## 重要约定

- 新模块：在 `src/features/` 下创建目录，入口 `index.tsx`，API 函数和 hooks 同目录放
- 权限码：统一使用 `module:action` 语义化格式，不在代码里散落硬编码字符串
- 环境分发：组件入口用 `usePermission().currentEnv` 判断，不用权限码
- 后端中间件链：`authMiddleware` → `requirePermission()` → handler，顺序不可变
- shared/：只放类型定义，不放业务逻辑
