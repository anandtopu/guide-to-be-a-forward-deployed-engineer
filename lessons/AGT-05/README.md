# AGT-05 · Model Context Protocol and connectors

[Guide](../../README.md) · [Topic catalog](../../CATALOG.md)

**Intermediate · 30 minutes · AGT-02, SEC-02**. Know authenticated API calls and validated tool inputs. Use Python 3.10+ offline.

## Scenario

A library wants several assistants to check book availability. One application already calls its catalog API directly. The platform team proposes a shared Model Context Protocol (MCP) connector. Does finding a tool authorize its use?

## How it works

With a direct API, the application knows a service's routes and payloads. With MCP, a host uses a client to discover tools on a server and invoke one by name. The server adapts the request to a backing system. The catalog still needs its own access rules.

```mermaid
flowchart LR
    A[Assistant host] --> B[MCP client]
    B -->|catalog.read scope| C[MCP server]
    C -->|Service credential| D[Library catalog]
    E[Direct application] -->|Catalog API| D
```

A scope names permission to perform an operation. The server checks that the token is intended for it, then checks scope and the requested resource. Use separate downstream credentials. Do not forward the incoming bearer token to the catalog.

## Worked example

1. Simulate a connected session after initialization. A reader may discover an operation but lacks permission to execute it.
2. Compare direct and mediated results. This mock demonstrates the meanings of `tools/list` and `tools/call`. It omits JSON-RPC envelopes, transport and token verification.

Run the example from the guide root with `python3 tools/example.py AGT-05`.

<!-- run-example -->
```python
reads = []
def catalog(book):
    reads.append(book)
    return "available"

def server(method, session, name="", book=None):
    if session["aud"] != "library-mcp":
        return "denied"
    if method == "tools/list":
        return ["availability"]
    if method != "tools/call" or name != "availability":
        return "unsupported"
    if "catalog.read" not in session["scopes"] or book not in session["books"]:
        return "denied"
    return catalog(book)

guest = {"aud": "library-mcp", "scopes": set(), "books": {"B7"}}
member = dict(guest, scopes={"catalog.read"})
print(server("tools/list", guest))
print(server("tools/call", guest, "availability", "B7"))
assert reads == []
assert server("tools/call", member, "availability", "B8") == "denied"
assert reads == []
print(catalog("B7"), server("tools/call", member, "availability", "B7"))
assert reads == ["B7", "B7"]
```
```text
['availability']
denied
available available
```

## Practice

Spend five minutes testing a session meant for a different service. Choose between direct integration and MCP for a single stable client.

<details>
<summary>Check your work</summary>

Pass `dict(member, aud="billing")` to discovery. Expect denial and no new catalog reads. For a single known route, a direct client may avoid an extra service. Multiple hosts can benefit from common discovery.

</details>

## Interview

**Two minutes.** A new tool appears tomorrow. Should every client use it? Score one point for each item.

- Describe discovery.
- Check audience and resource access.
- Require review before enabling new capabilities.

## Handoff

Ask platform operations to verify identity boundaries and denied requests before sharing the connector. The mock cannot demonstrate protocol compatibility.

## Sources

- [MCP tools, November 2025](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2025-11-25/server/tools.mdx) specifies discovery and invocation messages.
- [MCP authorization, November 2025](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2025-11-25/basic/authorization.mdx) requires audience validation and forbids token passthrough.
