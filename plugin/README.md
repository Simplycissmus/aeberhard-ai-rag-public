# Swiss public records for Claude Code

[Worked example without a key](../README.md) · [Research workflows](skills/) · [Changelog](CHANGELOG.md)

## Install with an invitation

Use Node.js 20 or newer and Claude Code. The maintainer supplies a personal key for the hosted retrieval service.

```sh
claude plugin marketplace add Simplycissmus/aeberhard-ai-rag-public
claude plugin install aeberhard-ai-rag@aeberhard-ai-public
```

Set `RAG_API_KEY` through your usual secret manager before starting Claude Code. For a temporary Bash session, you can enter it at a hidden prompt.

```bash
read -rsp 'RAG API key: ' RAG_API_KEY
printf '\n'
export RAG_API_KEY
claude
unset RAG_API_KEY
```

Open a fresh session and ask Claude to call `rag_meta`. Check collection availability before choosing a search tool. If access is denied, check the invitation with the maintainer. For rate limits, wait before trying again.

## What leaves your machine

The plugin sends tool arguments, including search text and SQL where applicable, to `https://rag.aeberhard.ai/v1` with your API key and a request identifier. Returned content becomes part of your Claude session. Use public research questions and keep personal records, unpublished data and credentials out of the queries.

The [configuration](.claude-plugin/plugin.json) launches six local MCP processes. Their [retrieval tools](servers/) cover discovery, law and court rulings, Parliament, votes, statistics and literature. The hosted backend determines access and current coverage. The public plugin has no administration, chat-session management or background ingestion tools.

## Check the result

- Follow parliamentary numbers, article references, DOIs and dataset IDs back to their source.
- Check the date, population and units before combining tables. A search score measures relevance.
- Record unavailable sources and distinguish a missing result from evidence against a claim.

Useful starting points include [Fedlex](https://www.fedlex.admin.ch/), the [Federal Supreme Court](https://www.bger.ch/), [Parliament](https://www.parlament.ch/), [Swissvotes](https://swissvotes.ch/), [FSO](https://www.bfs.admin.ch/), [Eurostat](https://ec.europa.eu/eurostat/), [OECD](https://www.oecd.org/), [OpenAlex](https://openalex.org/) and [arXiv](https://arxiv.org/). Check each source’s terms before reuse.

## Development

`npm test` checks the release metadata, declared skills, MCP tool lists and the parliamentary example offline. Only `npm run test:integration` needs an invitation and sends example queries to the configured service.

[MIT licence for the plugin](../LICENSE)
