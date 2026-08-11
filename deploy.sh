#!/bin/sh
# 观星台 · Zeabur 自动部署脚本
# 用法：TOKEN=<你的zeabur token> sh deploy.sh
# 全程用 GraphQL API，不需要 CLI/浏览器。

set -e
TOKEN="${TOKEN:?请设置 TOKEN 环境变量}"
API="https://api.zeabur.com/graphql"
AUTH="Authorization: Bearer $TOKEN"
CT="Content-Type: application/json"

echo "=== 1. 验证 token ==="
curl -s --max-time 15 -X POST "$API" -H "$AUTH" -H "$CT" \
  -d '{"query":"{ me { username } }"}' | tee /tmp/zb_me.json
echo
echo "=== 2. 创建项目 ==="
# 项目名观星台后端，区域 Asia（需确认 GraphQL mutation 名称）
curl -s --max-time 15 -X POST "$API" -H "$AUTH" -H "$CT" \
  -d '{"query":"mutation { createProject(name:\"guangxingtai-ai\") { id name } }"}' | tee /tmp/zb_project.json
echo
echo "=== 3. 等待你提供更多信息 ==="
echo "上面返回了 token 对应用户和项目。接下来（根据实际响应字段）继续："
echo "  - 创建 service（从 git 仓库 zeabur-backend）"
echo "  - 配环境变量 DEEPSEEK_API_KEY"
echo "  - 生成域名"
echo "拿到项目/服务 id 后，可继续用 GraphQL API 完成剩余步骤。"
