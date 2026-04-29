/**
 * 古诗文拼音数据库 API
 * 
 * 提供给本地应用使用的 REST API 接口
 * 
 * 启动方式：node server.js
 */

import { DICT, DUOYINZI, getPinyin, isDuoyinzi, getDefaultPinyin, processPoem } from './pinyin-data.ts';

// ============================================
// 简单的本地API服务（使用 Bun 或 Node 原生）
// ============================================

interface PinyinResponse {
  char: string;
  pinyins: string[];
  isDuoyinzi: boolean;
  defaultPinyin: string;
}

interface PoemResponse {
  original: string;
  html: string;
  chars: PinyinResponse[];
}

// 端口配置
const PORT = 3001;

// 路由处理
export function handleRequest(path: string, method: string, body?: string): Response | null {
  const url = new URL(path, `http://localhost:${PORT}`);

  // CORS headers
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  // OPTIONS 预检请求
  if (method === 'OPTIONS') {
    return new Response(null, { status: 200, headers });
  }

  const pathname = url.pathname;

  // GET /api/pinyin/:char - 获取单个字的拼音
  if (method === 'GET' && pathname.match(/^\/api\/pinyin\/(.)$/)) {
    const char = decodeURIComponent(pathname.split('/')[3]);
    const pinyins = getPinyin(char);
    const response: PinyinResponse = {
      char,
      pinyins,
      isDuoyinzi: isDuoyinzi(char),
      defaultPinyin: getDefaultPinyin(char) || ''
    };
    return new Response(JSON.stringify(response), { headers });
  }

  // GET /api/duoyinzi - 获取所有多音字列表
  if (method === 'GET' && pathname === '/api/duoyinzi') {
    const duoyinziList = Array.from(DUOYINZI).map(char => ({
      char,
      pinyins: getPinyin(char)
    }));
    return new Response(JSON.stringify(duoyinziList), { headers });
  }

  // POST /api/poem - 处理诗句
  if (method === 'POST' && pathname === '/api/poem') {
    const { text } = body ? JSON.parse(body) : { text: '' };
    const chars = text.split('').filter(c => c.trim()).map(char => ({
      char,
      pinyins: getPinyin(char),
      isDuoyinzi: isDuoyinzi(char),
      defaultPinyin: getDefaultPinyin(char) || ''
    }));
    const response: PoemResponse = {
      original: text,
      html: processPoem(text),
      chars
    };
    return new Response(JSON.stringify(response), { headers });
  }

  // GET /api/check/:text - 检查文本中的多音字
  if (method === 'GET' && pathname.startsWith('/api/check/')) {
    const text = decodeURIComponent(pathname.split('/')[3]);
    const duoyinzis = text.split('').filter(char => isDuoyinzi(char));
    return new Response(JSON.stringify({
      text,
      duoyinzis,
      count: duoyinzis.length
    }), { headers });
  }

  // GET /api/health - 健康检查
  if (method === 'GET' && pathname === '/api/health') {
    return new Response(JSON.stringify({
      status: 'ok',
      version: '1.0.0',
      totalChars: Object.keys(DICT).length,
      duoyinziCount: DUOYINZI.size
    }), { headers });
  }

  return null;
}

// 导出函数供外部使用
export { DICT, DUOYINZI, getPinyin, isDuoyinzi, getDefaultPinyin, processPoem };

console.log(`
╔═══════════════════════════════════════════════════════════╗
║          古诗文拼音数据库 API 服务                         ║
╠═══════════════════════════════════════════════════════════╣
║  端口: ${PORT}                                                ║
╠═══════════════════════════════════════════════════════════╣
║  接口:                                                     ║
║    GET  /api/pinyin/:char    - 获取单字拼音               ║
║    GET  /api/duoyinzi         - 获取所有多音字             ║
║    GET  /api/check/:text      - 检查文本中的多音字         ║
║    POST /api/poem            - 处理诗句生成HTML            ║
║    GET  /api/health          - 健康检查                   ║
╠═══════════════════════════════════════════════════════════╣
║  示例:                                                     ║
║    curl http://localhost:${PORT}/api/pinyin/石              ║
║    curl http://localhost:${PORT}/api/poem -X POST \\        ║
║      -d '{"text":"千锤万凿出深山"}'                       ║
╚═══════════════════════════════════════════════════════════╝
`);

// 如果直接运行此文件，启动简单的 HTTP 服务器
if (typeof process !== 'undefined' && import.meta.url.includes(process.argv[1])) {
  console.log('请使用 Bun 或其他 HTTP 服务器运行此文件');
  console.log('使用 Bun: bun run server.ts');
}