# 模型站后台管理系统 — 架构设计文档

## 技术栈

| 层级 | 选型 | 版本 |
|------|------|------|
| 框架 | React | 19 |
| 构建 | Vite (Rolldown) | 8 |
| 类型 | TypeScript | 6 |
| UI | Ant Design | 6 |
| 样式 | Tailwind CSS | 4 |
| 路由 | React Router | 7 |
| 服务端状态 | TanStack Query | 5 |
| 客户端状态 | Zustand | 5 |
| 图表 | ECharts | 6 |
| 测试 | Vitest + Testing Library | 4 / 16 |
| 包管理 | pnpm | 11 |

## 目录结构

```
model-station-admin/
├── src/
│   ├── api/                      # 接口层：按业务域拆分
│   │   ├── request.ts            #   Axios 实例：动态 baseUrl + 解包 ApiResponse
│   │   ├── models.ts             #   模型 CRUD + queryKeys
│   │   ├── evaluation.ts         #   评测任务 + queryKeys
│   │   ├── datasets.ts           #   数据集 + queryKeys
│   │   ├── system.ts             #   用户/系统配置 + queryKeys
│   │   └── __tests__/            #   queryKeys 结构测试
│   │
│   ├── components/               # 通用 UI 组件（无业务逻辑）
│   │   └── Permission.tsx        #   声明式权限控制：<Permission code="mdl:write">
│   │
│   ├── features/                 # 业务功能模块：API + types + hooks + components 全放
│   │   ├── dashboard/            #   仪表盘
│   │   ├── models/               #   模型管理
│   │   │   ├── index.tsx         #     入口：按环境分发 prod/test 组件
│   │   │   └── components/
│   │   │       ├── prod/         #     稳定版组件
│   │   │       └── test/         #     测试版组件（新功能先行验证）
│   │   ├── evaluation/           #   模型评测
│   │   ├── datasets/             #   数据集管理
│   │   ├── system/               #   系统管理
│   │   ├── login/                #   登录
│   │   ├── forbidden/            #   403
│   │   └── not-found/            #   404
│   │
│   ├── hooks/                    # 通用 hooks
│   │   └── usePermission.ts      #   命令式权限：hasPermission / switchEnv
│   │
│   ├── layouts/
│   │   └── BaseLayout.tsx        # 侧边栏 + Header(环境切换 + 用户) + 内容区
│   │
│   ├── lib/                      # 工具函数和引擎
│   │   ├── env.ts                #   环境配置、三字码映射、权限解析
│   │   ├── permission.ts         #   权限检查算法
│   │   └── utils.ts              #   通用工具
│   │
│   ├── stores/
│   │   └── useAppStore.ts        # Zustand：auth + permissions + env + 侧边栏
│   │
│   ├── styles/
│   │   └── global.css            # Tailwind CSS 入口
│   │
│   ├── test/
│   │   └── setup.ts              # Vitest 全局配置（jsdom + antd 兼容）
│   │
│   ├── types/
│   │   └── index.ts              # 全局类型定义
│   │
│   ├── App.tsx                   # 入口：ConfigProvider + QueryClient + Router
│   ├── main.tsx                  # 渲染入口
│   └── router.tsx                # 路由表 + AuthGuard 路由守卫
│
├── eslint.config.js              # ESLint 9 flat config
├── .prettierrc                   # Prettier
├── lefthook.yml                  # Git hooks（pre-commit: lint + format + typecheck）
├── vitest.config.ts              # Vitest
├── vite.config.ts                # Vite 8
├── tsconfig.json                 # TypeScript 项目引用
└── package.json                  # 脚本 + commitlint
```

## 架构分层

```
┌──────────────────────────────────────────────────────────┐
│                    页面层 (features/)                     │
│  dashboard │ models │ evaluation │ datasets │ system     │
├──────────────────────────────────────────────────────────┤
│                    路由层 (router.tsx)                    │
│  AuthGuard: 登录校验 → 权限校验 → 环境分发 → 懒加载      │
├──────────────────────────────────────────────────────────┤
│                    状态层                                 │
│  TanStack Query   服务端状态：缓存 / 重取 / 乐观更新     │
│  Zustand          客户端状态：用户 / 权限 / 环境 / UI     │
├──────────────────────────────────────────────────────────┤
│                    接口层 (api/)                          │
│  request.ts: 动态 baseUrl + 响应解包                      │
│  models.ts / evaluation.ts / datasets.ts / system.ts     │
├──────────────────────────────────────────────────────────┤
│                    权限引擎 (lib/)                        │
│  env.ts: 三字码解析 / 环境配置 / 权限提取                 │
│  permission.ts: hasPermission() 检查算法                  │
├──────────────────────────────────────────────────────────┤
│                    基础设施                               │
│  Vite 8 (Rolldown) │ React 19 │ Ant Design 6 │ TS 6    │
└──────────────────────────────────────────────────────────┘
```

## 环境与权限体系

### 核心概念

- **一个部署环境，一套代码**。不按环境拆仓库、不按环境拆路由、不按环境拆构建产物。
- 测试和正式是**功能成熟度**概念：测试=新功能先行验证，正式=已验证的稳定功能。
- 差异通过**权限码**和**运行时环境切换**实现。

### 权限码规则

| 环境 | 格式 | 示例 |
|------|------|------|
| 正式 | 三字码 | `mdl` `eva` `dst` `sys` `dsb` |
| 测试 | test + 三字码 | `testmdl` `testeva` `testdst` `testsys` `testdsb` |

### 模块三字码映射

| 模块 | 三字码 |
|------|--------|
| 仪表盘 | `dsb` |
| 模型管理 | `mdl` |
| 模型评测 | `eva` |
| 数据集管理 | `dst` |
| 系统管理 | `sys` |

### 权限控制三层

| 层次 | 手段 | 失败后果 |
|------|------|----------|
| 路由层 | `AuthGuard` 检查 `permission` 属性 | 进不去 → 跳 403 |
| 组件层 | `<Permission code="mdl:write">` / `usePermission()` | 看不到按钮/功能 |
| API 层 | 后端校验 `X-Env` header + token | 调不了接口 |

前端权限控制是 UX 优化（不该看的别让他看到），后端校验才是安全保障（不该调的绝对不能调）。

### 数据流全景

```
登录
  │
  ▼
后端返回: { token, user, permissions: ['mdl','eva','testmdl','testeva'] }
  │
  ▼
store.login()
  ├── parseAvailableEnvs()        → ['prod', 'test']
  ├── currentEnv                   → 'prod'（默认正式）
  │
  ▼
BaseLayout
  ├── 侧边栏: 按 currentEnv 过滤有权限的菜单项
  ├── Header: canSwitchEnv=true → 显示环境切换下拉
  │
  ▼
用户进入 /models
  ├── AuthGuard: 有 'mdl' 权限 → 通过
  ├── Models/index.tsx: 根据 currentEnv 分发
  │     └── prod → <ModelsProd />
  │     └── test → <ModelsTest />
  │
  ├── 组件调用 modelApi.list()
  │     └── request 拦截器读取 currentEnv → baseUrl 切换
  │     └── X-Env header: prod → 后端返回正式环境数据
  │     └── TanStack Query 缓存: ['models', 'list', {page, pageSize}]
  │
  ▼
用户切换环境 → store.switchEnv('test')
  ├── baseUrl → https://test-api.example.com/api
  ├── X-Env → test
  ├── TanStack Query 缓存失效 → 自动重新请求
  │
  ▼
同一页面，现在展示测试环境数据
```

### 环境与路由的关系

路由表只有一张，不拆。每个路由通过 `AuthGuard` 的 `permission` 属性控制准入：

```
         /models ─── AuthGuard permission="mdl"
                   ├── test 用户有 testmdl → 能进，渲染测试版组件
                   └── prod 用户有 mdl    → 能进，渲染正式版组件
                   
         /debug  ─── AuthGuard permission="testdsb"
                   ├── test 用户有 testdsb → 能进
                   └── prod 用户没有       → 跳 403
```

### 同模块测试/正式双版本

当测试环境需要比正式环境多出组件、字段或操作时，在 feature 目录下按 `prod/` 和 `test/` 分组：

```
src/features/models/
├── index.tsx                  # 入口：usePermission 判断当前环境，分发组件
├── components/
│   ├── prod/                  # 稳定版（正式环境用户看到的内容）
│   │   ├── ModelTable.tsx
│   │   └── ModelForm.tsx
│   └── test/                  # 测试版（测试环境用户看到的实验内容）
│       ├── ModelTable.tsx     # 可能多了一些实验列
│       └── ExperimentalPanel.tsx
```

入口逻辑：

```tsx
// src/features/models/index.tsx
function Models() {
  const { hasPermission } = usePermission();
  if (hasPermission('testmdl')) return <ModelsTest />;
  return <ModelsProd />;
}
```

### 功能升级生命周期

```
1. 开发新功能
   → components/test/ 下写新组件
   → 权限码 testmdl → 测试用户可见

2. 验证通过
   → components/test/ModelTable.tsx 覆盖到 components/prod/ModelTable.tsx
   → 删除 test/ 下对应文件
   → 如果模块全部升级完成 → 权限码从 testmdl 改为 mdl

3. 下一次迭代：test/ 下再次出现新版本 → 循环
```

特征：**代码沉淀在源文件里，不在路由表或配置文件里。** 功能升级就是文件就地替换，不涉及跨模块重构。

## 关键设计决策

### 1. features/ 而不是 pages/

**决策**：按业务领域组织，不按 URL 路由组织。

**原因**：每个业务模块除了页面入口，还有自己的 API 函数、types、hooks、组件和工具函数。`features/models/` 把属于这个领域的所有代码装在一起——API 变更不会漏改 hooks，删除一个模块时一个目录删干净。

**什么时候用 pages/**：内容型网站（官网、文档站），页面之间几乎不共享数据模型。模型站后台不属于这一类。

### 2. 单路由表 + 权限守卫，不拆环境路由

**决策**：一张路由表，`AuthGuard` 做权限拦截。

**原因**：测试和正式环境共享页面结构。拆两套路由意味着每次新增页面登记两处，功能升级要改路由文件，容易遗漏。

### 3. 同组件 + 环境分发，不拆代码仓库

**决策**：测试和正式功能在同一 feature 目录下分组，入口根据环境分发。

**原因**：测试功能是正式功能的"前置预览"。同一目录、就近对比、就地升级。拆仓库的话升级时要跨代码库同步，版本漂移几乎不可避免。

### 4. 权限码前缀区分环境

**决策**：正式三字码，测试 test + 三字码。

**原因**：后端返回一维权限列表 `['mdl', 'testeva', 'dsb']`，权限码本身承载环境语义。`parseAvailableEnvs()` 正则匹配自动推导可用环境，`getEnvPermissions()` 按当前环境提取并剥离前缀。不需要额外维护环境映射表。

### 5. 动态 baseUrl，不是编译时变量

**决策**：axios 拦截器从 Zustand store 读取 `currentEnv`，运行时切换 baseUrl。

**原因**：只有一个部署产物。用户同时拥有两个环境权限时，页面内切换即可，不需要退出重新登录。避免了"测试打包的 bug 正式没有"的产物不一致问题。

### 6. queryKeys 与 API 函数同文件定义

**决策**：`modelKeys.list(params)` 和 `modelApi.list(params)` 放在同一个文件。

**原因**：查询键和调用方紧耦合。改接口参数时必须同时改 key，否则缓存会错位。放在同一个文件强制两者同步，不会出现"改了 API 忘记改 queryKey"的 bug。

### 7. 响应拦截器统一解包 ApiResponse

**决策**：axios 拦截器检查 `code !== 0` 抛出异常，成功后返回 `body.data`。

**原因**：业务代码 `modelApi.list()` 直接拿到 `PaginatedData<ModelInfo>`，不需要每个调用方解包判断。错误处理、401 跳转、token 注入全部收敛在拦截器里。

## 工程化

| 工具 | 配置 |
|------|------|
| ESLint | 9 flat config：TypeScript + React Hooks + React Refresh |
| Prettier | singleQuote / trailingComma: all / printWidth: 100 |
| commitlint | @commitlint/config-conventional |
| Lefthook | pre-commit: lint + format + typecheck / commit-msg: commitlint |
| Vitest | jsdom + @testing-library/jest-dom |
| Vite | Rolldown bundler + manualChunks 分包 |

## 启动命令

```bash
pnpm dev          # 开发服务器 → http://localhost:3000
pnpm build        # 生产构建（tsc + vite build）
pnpm lint         # ESLint
pnpm lint:fix     # ESLint 自动修复
pnpm format       # Prettier 格式化
pnpm typecheck    # TypeScript 类型检查
pnpm test         # Vitest 单次运行
pnpm test:ui      # Vitest UI
pnpm test:coverage # 覆盖率
```
