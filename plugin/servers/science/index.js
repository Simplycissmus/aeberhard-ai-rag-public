#!/usr/bin/env node
const { get, post, asToolResult } = require('../../lib/api-client');
const { start } = require('../../lib/server-framework');

const tools = {
  science_search: {
    description:
      "Search research papers (OpenAlex + arXiv, Swiss-policy-relevant). " +
      "Returns ranked papers with DOI, title, authors, year, abstract, venue, OA URL, EBG-aligned topic tags. " +
      "Hybrid Dense+BM25 + reranker. Use science_run_sql for citation-graph analytics.",
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        top_k: { type: 'integer', default: 10, minimum: 1, maximum: 50 },
        year_from: { type: 'integer' },
        year_to: { type: 'integer' },
        topic: { type: 'string', description: 'EBG-aligned topic (see science_list_topics)' },
        oa_only: { type: 'boolean', default: false, description: 'Filter to open-access papers' },
      },
      required: ['query'],
      additionalProperties: false,
    },
    handler: async (args) => asToolResult(await post('/v1/science/search', args)),
  },

  science_list_topics: {
    description:
      "List the EBG-aligned topic taxonomy used to classify papers (with paper counts per topic). " +
      "Use to discover what topics the corpus covers before searching, OR to filter science_search by topic.",
    parameters: { type: 'object', properties: {}, additionalProperties: false },
    handler: async () => asToolResult(await get('/v1/science/topics')),
  },

  science_run_sql: {
    description:
      "Run a read-only DuckDB SELECT against the science DB (papers + citation edges + topics + authors). " +
      "Tables: papers (id, doi, title, year, abstract, venue, ...), topics (id, label), paper_topics, authors, paper_authors, citations (src, dst). " +
      "Use for citation graphs, co-author analysis, topic trends. DML/DDL blocked.",
    parameters: {
      type: 'object',
      properties: {
        sql: { type: 'string' },
        limit: { type: 'integer', default: 500, minimum: 1, maximum: 50000 },
      },
      required: ['sql'],
      additionalProperties: false,
    },
    handler: async (args) => asToolResult(await post('/v1/science/sql', args)),
  },
};

start({ name: 'rag-science', tools });
