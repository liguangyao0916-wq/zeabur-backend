/* ============================================================
   观星台 · 大陆可达 AI 后端（Zeabur）
   转发到 DeepSeek。key 从环境变量 DEEPSEEK_API_KEY 读取，不暴露。
   免费域名 *.zeabur.app 大陆可直连，替代被墙的 Vercel。
   ============================================================ */
import express from 'express';

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = process.env.PORT || 3000;

// 跨域
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});

// 状态探测：不调 DeepSeek，判定 AI 可用
app.post('/api/status', (req, res) => {
  res.json({ ok: true, ai: true });
});

// 统一转发：前端 POST /api/{路由}
app.post('/api/:route', async (req, res) => {
  try {
    const route = req.params.route;
    const { path, data } = req.body || {};

    // status 兜底（兼容旧前端不带 path）
    if (path === '/api/status' || path === '/status' || route === 'status') {
      return res.json({ ok: true, ai: true });
    }

    const key = process.env.DEEPSEEK_API_KEY;
    if (!key) return res.json({ ok: false, error: '未配置' });

    const messages = buildMessages(path || ('/api/' + route), data);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 90000);
    const r = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
      body: JSON.stringify({ model: 'deepseek-chat', messages, temperature: 0.75, max_tokens: 2600 }),
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!r.ok) {
      const err = await r.text().catch(() => '');
      return res.json({ ok: false, error: 'DeepSeek ' + r.status + ' ' + err.slice(0, 120) });
    }
    const j = await r.json();
    const text = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '').trim();
    res.json({ ok: true, text });
  } catch (e) {
    res.json({ ok: false, error: e.name === 'AbortError' ? '超时' : '请求失败' });
  }
});

app.get('/', (req, res) => res.json({ ok: true, name: '观星台 AI 后端' }));

app.listen(PORT, () => console.log('观星台后端运行在 :' + PORT));

/* 各解盘 prompt 组装（与 Vercel/CF 版一致） */
function buildMessages(path, data) {
  const sys = '你是一位阅历丰富、说话亲切的命理师，精通传统玄学，用语现代、通俗、人性化，绝不使用"AI"字样或机器口吻，术语紧跟白话解释，结合现代生活给出务实推断，避免恐吓与绝对化。';
  const ctx = (p) => {
    const wxd = (p && p.wxDist) || {};
    const wxStr = ['金', '木', '水', '火', '土'].map(w => w + ':' + (wxd[w] || 0)).join('，');
    return ['【命主】', '公历：' + (p && p.birth || ''), '农历：' + (p && p.lunar || ''),
      '性别：' + (p && p.sex || ''), '生肖：' + (p && p.shengxiao || ''),
      '四柱：' + (p && p.bazi || ''), '日主：' + (p && p.rizhu || '') + '(' + (p && p.rizhuWx || '') + ')',
      '五行：' + wxStr, '缺失：' + ((p && p.missing || []).join('、') || '无'),
      (p && p.yunDesc || '')].join('\n');
  };
  const plainReq = '写作要求：术语紧跟括号白话解释；每章末尾用"人话版"开行总结；像老朋友聊天，不用任何符号或代码。';
  switch (path) {
    case '/api/bazi-book':
      return [{ role: 'system', content: sys }, { role: 'user', content: '为命主撰写"命之书"，按【】分七章（命格总论/性格特质/事业运势/财富格局/婚姻感情/健康提示/流年指引），每章结合四柱具体分析。' + plainReq + '\n' + ctx(data) }];
    case '/api/bazi-chat':
      return [{ role: 'system', content: sys + '\n命盘：\n' + ctx(data) }, ...(data.history || []).map(h => ({ role: h.role, content: h.content })), { role: 'user', content: data.question || '请结合我的命盘聊聊运势' }];
    case '/api/bazi-liunian':
      return [{ role: 'system', content: sys }, { role: 'user', content: '写' + (data.year || '今年') + '年（' + (data.nianGanZhi || '') + '年）流年运势，约400字，含整体/事业/财运/感情/健康/开运建议。' + plainReq + '\n' + ctx(data) }];
    case '/api/xingzuo-analysis': {
      const f = (data && data.fortune) || {};
      return [{ role: 'system', content: sys }, { role: 'user', content: '为' + (data.zodiac || '') + '（' + (data.period === 'week' ? '本周' : '今日') + '）写约400字运势散文，按【整体】【爱情】【事业】【财运】【健康】【开运】分节。综合指数' + (f.overallScore || '') + '/100。' + plainReq + '\n' + '整体:' + (f.overall || '') + ' 爱情:' + (f.love || '') + ' 事业:' + (f.career || '') + ' 财运:' + (f.wealth || '') + ' 健康:' + (f.health || '') + ' 开运:' + (f.tip || '') }];
    }
    case '/api/tarot-reading': {
      const cards = (data.cards || []).map(c => '「' + c.name + '」' + (c.orientation === 'reverse' ? '逆位' : '正位') + '（关键词：' + (c.orientation === 'reverse' ? (c.reverse || []).join('、') : (c.upright || []).join('、')) + '）').join('\n');
      return [{ role: 'system', content: sys }, { role: 'user', content: '为牌阵写约300字精炼解读，按【牌阵总览】【逐张深解】【行动建议】分节，指出最相关领域。所问：' + (data.question || '') + '\n' + cards + plainReq }];
    }
    case '/api/qian-reading':
      return [{ role: 'system', content: sys }, { role: 'user', content: '解签约300字：分类' + (data.category || '') + ' 第' + (data.no || '') + '签 ' + (data.level || '') + '级。签诗：' + (data.poem || '') + ' 白话：' + (data.text || '') + '。按【签意】【对所求的启示】【行动建议】分节。' + plainReq }];
    case '/api/voice-chat':
      return [{ role: 'system', content: '你是观星台这位用户的私人玄学助手，叫"观星台"。回答亲切、口语化、专业术语夹杂白话解释。' }, { role: 'user', content: data.question || '聊聊' }];
    default:
      return [{ role: 'system', content: sys }, { role: 'user', content: '请结合命理给一些积极务实的开运建议。' }];
  }
}
