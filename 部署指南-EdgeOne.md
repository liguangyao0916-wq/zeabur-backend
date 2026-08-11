# 观星台 · EdgeOne Pages 部署指南（免费 + 大陆直连）

作用：部署一个**免费 + 大陆可直接访问**的 AI 后端（替代被墙的 Vercel，替代付费的 Zeabur）。
代码已全部适配好（`node-functions/api/` 目录），推在 GitHub 仓库 `zeabur-backend`。

> **为什么选 EdgeOne**：免费 0 元、无需实名/信用卡、大陆访问快（腾讯云边缘节点）、支持 Node.js Express。

---

## 第 1 步：注册 edgeone.ai（约 2 分钟）

1. 浏览器打开：**https://edgeone.ai/register**
2. 填邮箱 + 密码，收验证码完成注册（或 Google 授权登录）
3. 注册后自动进腾讯云国际站控制台

> 不用管"14天试用"提示，那是 EdgeOne 服务本身的试用，与 Pages 无关。

---

## 第 2 步：开通 Pages

1. 控制台左侧菜单点 **Pages**
2. 点 **立即开通 / Activate**（免费，0 元）
3. 开通后进入 Pages 项目页

---

## 第 3 步：创建项目（从 GitHub 部署）

1. 点 **创建项目 / Create Project**
2. 选 **连接 GitHub / Import from GitHub**
3. 授权 GitHub（登录你的 liguangyao0916-wq 账号，允许 EdgeOne 访问仓库）
4. 选择仓库：**`zeabur-backend`**
5. 框架/构建自动检测（Node.js）。构建命令如果可填，用：
   ```
   edgeone pages build
   ```
   （或保持默认自动检测）
6. 点 **部署 / Deploy**，等构建完成（约 1-2 分钟）

---

## 第 4 步：配 DeepSeek Key（关键）

1. 项目页 → **设置 / Settings** → **环境变量 / Environment Variables**
2. 添加：
   - **名称**：`DEEPSEEK_API_KEY`
   - **值**：你的 DeepSeek key（`sk-` 开头，`cat ~/bazi-app/.deepseek_key` 可看）
3. 保存 → 重新部署一次让变量生效

---

## 第 5 步：生成域名

1. 项目页 → **域名 / Domains**
2. EdgeOne 会分配免费子域名（类似 `https://xxx.edgeone.app` 或 `xxx.pages.edgeone.ai`）
3. **复制这个完整地址**，发给 Claude

---

## 第 6 步（Claude 做）：填进网页

拿到域名后我自动：填进观星台网页后端设置 + 验证大陆直连 + 确认"取消 VPN"达成。

---

## 常见问题

- **部署失败/构建错误** → 把日志发我，多半是 Node 版本或依赖问题，我来修
- **配置了 key 但 AI 没反应** → 确认 key 完整无空格，重新部署一次
- **验证后端是否通了** → 手机浏览器访问 `你的域名/api/status`，POST 空 body 返回 `{"ok":true,"ai":true}` 就是通了
- **域名看起来不是 .edgeone.app** → EdgeOne 会分配不同后缀，只要是它给的免费域名都行，发我即可
