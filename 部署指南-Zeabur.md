# 观星台 · Zeabur 部署指南（大陆直达 AI 后端）

作用：部署一个**大陆可直接访问**的 AI 后端（替代被墙的 Vercel）。
免费域名 `*.zeabur.app` 国内可直连，不需要 VPN。全程浏览器操作，约 3-5 分钟。

> 代码已全部写好并推到 GitHub：**`liguangyao0916-wq/zeabur-backend`**
> 你只需要在 Zeabur 网页上"登录 → 选仓库 → 部署 → 配 key"。

---

## 第 1 步：登录 Zeabur

1. 浏览器打开：**https://zeabur.com**
2. 点 **开始使用 / 登录** → 选 **GitHub 登录**
3. 用你的 GitHub 账号（liguangyao0916-wq）授权登录
   - 会跳到 GitHub 授权页，点 **Authorize** 允许
   - 如果提示绑定手机号/邮箱，按提示完成（一次性）

---

## 第 2 步：创建项目 + 选区域

1. 登录后点 **新建项目**（或 New Project）
2. 项目区域选择：**Asia（亚洲）** 或 **Hong Kong（香港）**
   - 大陆访问更快（免费，不需选东京/新加坡那些）
3. 创建后进入项目页

---

## 第 3 步：添加服务（从 GitHub 拉代码）

1. 在项目里点 **添加服务 / Add Service**
2. 选 **GitHub**
3. 选择仓库：**`zeabur-backend`**
   - 如果没看到，点授权让 Zeabur 访问你的 GitHub 仓库
4. 平台会自动检测（Node.js）并开始构建
   - 构建约 1-3 分钟，等状态变 **绿色 Running**

---

## 第 4 步：配 DeepSeek API Key（关键，别漏）

1. 点该服务的 **设置 / Settings**（或 Variables）
2. 找到 **环境变量 / Environment Variables**
3. 添加：
   - **名称**：`DEEPSEEK_API_KEY`
   - **值**：你的 DeepSeek key（`sk-` 开头）
4. 保存后，如果提示重启服务，点确认

> DeepSeek key 在哪找：Termux 里执行 `cat ~/bazi-app/.deepseek_key`
> 或到 platform.deepseek.com → API Keys 复制。

---

## 第 5 步：生成域名

1. 点该服务的 **网络 / Networking** 选项卡
2. 点 **生成域名 / Generate Domain**
3. 得到类似地址：`https://xxx-abc123.zeabur.app`
4. **把这个完整地址复制下来**，发给 Claude（我），我来填进网页并验证

> 域名是 `https://` 开头、以 `.zeabur.app` 结尾的那串，例如
> `https://guangxingtai-9f3k2.zeabur.app`

---

## 第 6 步（我来做）：填进观星台网页

你部署完拿到地址后，剩下的我来：
1. 把 `https://xxx.zeabur.app` 填进 GitHub Pages 版后端设置
2. 验证大陆直连 + AI 各接口
3. 更新存档

之后手机浏览器打开观星台，**不用 VPN** 就能用全部 AI 功能 + 语音对话。

---

## 常见问题

- **没看到 zeabur-backend 仓库** → 点 Zeabur 里的 GitHub 图标重新授权，勾选允许访问该仓库
- **构建失败** → 把构建日志发我，多半是环境变量或 Node 版本问题，我来修
- **生成了域名但访问 404** → 确认服务是 Running 状态；如果刚重启，等 1 分钟
- **配置了 key 但 AI 没反应** → 检查 key 是否完整复制（无空格换行），或重启服务一次
- **想验证后端是否通了** → 手机浏览器打开你的 `https://xxx.zeabur.app/api/status`，显示 `{"ok":true,"ai":true}` 就是通了

有报错随时截图/贴文字给我，我远程排查。
