#!/usr/bin/env node
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const plugin = require('../.claude-plugin/plugin.json');
const marketplace = require('../../.claude-plugin/marketplace.json');
const pkg = require('../package.json');
const listing = marketplace.plugins.find(p => p.name === pkg.name);
assert.equal(listing.source, './plugin');
assert.equal(plugin.name, pkg.name);
assert.equal(listing.version, pkg.version);
assert.equal(plugin.version, pkg.version);
const seen = new Set();
for (const [name, server] of Object.entries(plugin.mcpServers)) {
  assert.equal(server.command, 'node');
  assert.deepEqual(server.args, ['${CLAUDE_PLUGIN_ROOT}/servers/' + name.slice(4) + '/index.js']);
  assert.equal(server.env.RAG_API_KEY, '${RAG_API_KEY}');
  assert.equal(server.env.RAG_API_URL, 'https://rag.aeberhard.ai/v1');
  const entry = require.resolve('../servers/' + name.slice(4));
  // Capture registered tools without starting a service or reading credentials.
  const framework = require('../lib/server-framework');
  const start = framework.start;
  try {
    framework.start = definition => {
      assert.equal(definition.name, name);
      for (const [key, tool] of Object.entries(definition.tools)) {
        assert.doesNotMatch(key, /^(admin_|chat_|science_research_)/);
        assert(!seen.has(key), key);
        assert.equal(typeof tool.handler, 'function');
        seen.add(key);
      }
    };
    require(entry);
  } finally {
    framework.start = start;
  }
}
const skills = fs.readdirSync(path.join(__dirname, '../skills'));
for (const skill of skills) {
  const header = fs.readFileSync(path.join(__dirname, '../skills', skill, 'SKILL.md'), 'utf8').split('---')[1];
  const names = [...header.matchAll(/^  - (\w+)$/gm)];
  assert(names.length, skill);
  for (const [, name] of names) assert(seen.has(name), skill + ' declares unknown tool ' + name);
}
assert.equal(seen.size, 26);
console.log(pkg.version, seen.size + ' public tools, ' + skills.length + ' skill declarations verified');
