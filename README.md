# Swiss public records, one question at a time

I built this Claude Code plugin to follow a question across Swiss parliamentary business, law, votes, statistics and research. The interesting part is often where one source stops being useful and you need another.

**[Installation for invited users](plugin/README.md)** · [Source code](plugin/servers/) · [Changes](plugin/CHANGELOG.md)

The code is public. The hosted search service requires an invitation. You can follow the example and run the tests without an account.

## Did Parliament introduce equal pay analyses in 2018?

Start with [Curia Vista business 17.047](https://www.parlament.ch/de/ratsbetrieb/suche-curia-vista/geschaeft?AffairId=20170047). The business number is a more reliable way to get back to the same debate than searching for “equal pay”.

The [Federal Office of Justice timeline](https://www.bj.admin.ch/de/lohngleichheit) confirms that Parliament adopted the amendment on 14 December 2018. It introduced equal pay analyses and external review for employers within its scope.

**Did it narrow the pay gap?** The vote tells us when Parliament acted. Measuring the effect would require comparable wage data and a way to separate the effect of the change from other trends. I would leave that question open here.

### Reproduce the lookup

With an invitation, ask Claude to check `rag_meta` first, then use [this tool call](examples/17.047.json).

```json
{"name":"parliament_get_business","arguments":{"business_number":"17.047"}}
```

Compare the result with the official sources above. The example is a reading guide written from those sources. The [offline test](plugin/tests/example.js) uses a small synthetic response to check the request and response handling.

## Inspect the plugin

| Question | Start here |
|---|---|
| Which sources can I query? | [Collection manifest and search](plugin/servers/core/) |
| What happened in Parliament or at the ballot box? | [Parliament](plugin/servers/parliament/) · [Votes](plugin/servers/votes/) |
| Where is the law or judgment? | [Legal sources](plugin/servers/law-core/) |
| Where can I find data or related papers? | [Statistics](plugin/servers/stats/) · [Literature](plugin/servers/science/) |
| What goes over the network? | [HTTP client](plugin/lib/api-client.js) · [Configuration](plugin/.claude-plugin/plugin.json) |

Run the checks with Node.js 20 or newer. They use only Node built-ins, local subprocesses and a loopback fixture.

```sh
cd plugin
npm test
```

The [MIT licence](LICENSE) covers the plugin code. The external datasets and hosted backend are separate.
