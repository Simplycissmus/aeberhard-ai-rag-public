#!/usr/bin/env node
// Exercise the documented question through MCP stdio against a loopback fixture.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createServer } = require('node:http');
const { createInterface } = require('node:readline');
const { once } = require('node:events');
const { version } = require('../package.json');
const requests = [];
const fixture = { business_number: '17.047', source: 'offline fixture' };
const server = createServer((req, res) => {
  requests.push([req.method, req.url, req.headers['user-agent'], req.headers['x-api-key']]);
  res.writeHead(200, {'Content-Type':'application/json'});
  res.end(JSON.stringify(fixture));
});

async function main() {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const proc = spawn(process.execPath, [require.resolve('../servers/parliament')], {
    env: { RAG_API_URL: 'http://127.0.0.1:' + server.address().port + '/v1', RAG_API_KEY: 'fixture' }
  });
  const lines = createInterface({input: proc.stdout});
  const timer = setTimeout(() => proc.kill(), 5000);
  async function rpc(id, method, params) {
    const response = once(lines, 'line');
    proc.stdin.write(JSON.stringify({jsonrpc:'2.0', id, method, params}) + '\n');
    const [line] = await Promise.race([response, once(proc, 'exit').then(()=>{ throw Error('server exited'); })]);
    const reply = JSON.parse(line);
    assert.equal(reply.id, id);
    return reply;
  }
  try {
    const hello = await rpc(1, 'initialize', {protocolVersion: '2025-06-18', capabilities:{}, clientInfo:{name:'test',version:'1'}});
    assert.equal(hello.result.serverInfo.version, version);
    const example = require('../../examples/17.047.json');
    const answer = await rpc(2, 'tools/call', example);
    assert.deepEqual(JSON.parse(answer.result.content[0].text), fixture);
    const unknown = await rpc(3, 'tools/call', {name:'admin_clear_cache', arguments:{}});
    assert.equal(unknown.error.code, -32601);
    assert.deepEqual(requests, [['GET', '/v1/parliament/business/17.047', 'swiss-rag-plugin-public/' + version, 'fixture']]);
    console.log('PASS — 17.047, version, request path, unknown tool refusal');
  } finally {
    clearTimeout(timer);
    proc.kill();
    server.close();
  }
}
main().catch(err => {console.error(err); process.exit(1);});
