#!/usr/bin/env node
// Optional public retrieval checks. No response bodies or credentials in output.
if (!process.env.RAG_API_KEY) {
  console.error('Set RAG_API_KEY to run the invited checks.');
  process.exit(1);
}
const { get, post, asToolResult } = require('../lib/api-client');

async function run(name, fn) {
  try {
    const r = await fn();
    const isErr = r && r.error;
    console.log(`${isErr ? 'WARN' : 'OK  '}  ${name}`);
    return !isErr;
  } catch (e) {
    console.log(`FAIL  ${name}`);
    return false;
  }
}

(async () => {
  let passed = 0, total = 0;
  for (const [name, fn] of [
    ['GET /v1/meta',           async () => asToolResult(await get('/v1/meta'))],
    ['GET /v1/system/health',  async () => asToolResult(await get('/v1/system/health'))],
    ['POST /v1/search',        async () => asToolResult(await post('/v1/search', { query: 'Arbeitslosigkeit', top_k: 3 }))],
    ['POST /v1/law/articles/search', async () => asToolResult(await post('/v1/law/articles/search', { query: 'Eigentum', top_k: 3 }))],
    ['POST /v1/parliament/search',   async () => asToolResult(await post('/v1/parliament/search', { query: 'Klima', top_k: 3 }))],
    ['POST /v1/votes/search',        async () => asToolResult(await post('/v1/votes/search', { query: 'AHV', top_k: 3 }))],
    ['POST /v1/science/search',      async () => asToolResult(await post('/v1/science/search', { query: 'climate policy', top_k: 3 }))],
    ['GET /v1/science/topics',       async () => asToolResult(await get('/v1/science/topics'))],
    ['GET /v1/statistics/tables',    async () => asToolResult(await get('/v1/statistics/tables', { query: { limit: 5 } }))],
  ]) {
    total++;
    if (await run(name, fn)) passed++;
    else break;
  }
  console.log(`\n${passed}/${total} integration checks returned non-error`);
  process.exit(passed === total ? 0 : 1);
})();
