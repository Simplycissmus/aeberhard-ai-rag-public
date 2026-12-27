#!/usr/bin/env node
const { get, post, asToolResult } = require('../../lib/api-client');
const { start } = require('../../lib/server-framework');

const tools = {
  rag_meta: {
    description:
      "Return the Swiss RAG capability manifest: collections, domains, sizes, available operation IDs. " +
      "Call this FIRST in any new session before choosing a domain tool. " +
      "Returns a JSON manifest with collection counts and tool routing hints.",
    parameters: { type: 'object', properties: {}, additionalProperties: false },
    handler: async () => asToolResult(await get('/v1/meta')),
  },

  rag_health: {
    description:
      "Report the availability of Swiss RAG services. " +
      "Use before starting a long pipeline (e.g. multi-step research brief) to fail fast if a dependency is down. " +
      "Returns {status: 'up'|'degraded'|'down', dependencies: {...}}.",
    parameters: { type: 'object', properties: {}, additionalProperties: false },
    handler: async () => asToolResult(await get('/v1/system/health')),
  },

  search_all: {
    description:
      "Cross-collection hybrid search across Swiss federal law, parliament, votes, science and statistics. " +
      "Use when the question's domain is ambiguous, OR when you need a broad first pass. " +
      "For domain-specific deep-dives prefer law_search_articles / parliament_search / votes_search / science_search / stat_discover_datasets — they return richer payloads. " +
      "Confidence < 0.6 means no good match; suggest the user broadens or rephrases.",
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Natural-language query in DE / FR / IT / EN' },
        top_k: { type: 'integer', default: 10, minimum: 1, maximum: 50 },
        collections: {
          type: 'array',
          items: { type: 'string' },
          description: "Optional subset, e.g. ['fedlex','curia_vista_business']. Omit to search all.",
        },
        language: { type: 'string', enum: ['de', 'fr', 'it', 'en'], description: 'Preferred response language' },
      },
      required: ['query'],
      additionalProperties: false,
    },
    handler: async (args) => asToolResult(await post('/v1/search', args)),
  },
};

start({ name: 'rag-core', tools });
