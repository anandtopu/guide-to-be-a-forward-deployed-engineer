# AGT-05 · Model Context Protocol and connectors

[Home](../../README.md) / [Tools and agents](../../topics/AGT.md) / Lesson 5 of 8

**30 minutes** · Intermediate · Builds on [AGT-02](../AGT-02/README.md), [SEC-02](../SEC-02/README.md)

**Goal.** Explain how a connector advertises tools, then demonstrate why a listed tool can still reject a call.

[Key idea](#key-idea) · [Worked example](#worked-example) · [Field case](#field-case) · [Practice](#practice) · [Quiz](#quiz) · [Interview](#interview)

Know authenticated API calls and validated tool inputs. Use Python 3.10+ offline.

## Key idea

The Model Context Protocol gives applications a common way to ask a server what tools it offers and request an action. **Discovery** describes capabilities. Authorization determines whether the caller may use one for a particular resource.

A train station lists all routes on a departure board. Your ticket permits only certain journeys. Seeing a route on the board gives useful information without granting permission to board that train.

## Scenario

A library wants several assistants to check book availability. One application already calls its catalog API directly. The platform team proposes a shared Model Context Protocol (MCP) connector. Does finding a tool authorize its use?

### How it works

A direct integration can be simplest for one app that knows the catalog’s routes and request format. A shared MCP connector gives several assistants a common interface. The team can maintain the translation to the catalog API in one place, but now it must also operate and monitor the connector. The catalog still needs its own access rules.

```mermaid
flowchart LR
    A[Assistant host] --> B[MCP client]
    B -->|catalog.read scope| C[MCP server]
    C -->|Service credential| D[Library catalog]
    E[Direct application] -->|Catalog API| D
```

A scope names permission to perform an operation. The audience field (`aud`) identifies the intended recipient of a credential. The server checks that the token is intended for it, then checks scope and the requested resource. Use separate downstream credentials. Do not forward the incoming bearer token to the catalog.

Trace the roles in a book lookup. The **host** is the library assistant the member uses. Its **client** sends requests to one MCP server. The **server** translates a named request into the operation the library catalog understands.

During discovery, `tools/list` can return a description and an input schema telling the client which fields are required. During invocation, `tools/call` carries the chosen name and arguments. The Python example reduces descriptions to names and represents a verified credential with a dictionary. A real server must verify the credential before trusting its fields. The client cannot establish membership by constructing that dictionary.

This lesson follows the 2026-07-28 revision of the protocol. It removed the opening `initialize` handshake and protocol-level sessions, so each request carries its own protocol version and client capabilities. An authorized HTTP request also carries its access token every time. Servers that support only 2025-11-25 or earlier still expect the handshake. A client can send `server/discover` to ask a current server which versions it supports. The new revision also deprecates roots, sampling and dynamic client registration, so avoid them in a new connector.

## Worked example

1. A guest asks the library server for `tools/list` and sees `availability`. Calling that tool for B7 returns `denied` because the guest lacks `catalog.read`. No catalog lookup occurs.
2. A member has the read permission and access to B7. A `tools/call` for B8 still fails because the book is outside the member’s allowed set.
3. Compare an authorized direct lookup for B7 with a member’s request through the connector. Both return `available`. The catalog records exactly two reads, both for B7.

The direct call assumes the application has already authorized the request. This mock illustrates discovery and invocation without implementing network transport, JSON-RPC message formatting or token verification.

<details>
<summary>View the Python example and expected output</summary>

From the repository root, run `python3 tools/example.py AGT-05`.

<!-- run-example -->
```python
reads = []
def catalog(book):
    reads.append(book)
    return "available"

def server(method, credential, name="", book=None):
    if credential["aud"] != "library-mcp":
        return "denied"
    if method == "tools/list":
        return ["availability"]
    if method != "tools/call" or name != "availability":
        return "unsupported"
    if "catalog.read" not in credential["scopes"] or book not in credential["books"]:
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

</details>

## Field case

### The catalog tool disappears after an upgrade

A library assistant suddenly reports that availability lookup is unsupported. The server still offers it. Inspect the fictional discovery trace before changing anyone’s permissions.

| Exchange | Result |
| --- | --- |
| First `tools/list` | `search` and `nextCursor = c9` |
| Second `tools/list` with `cursor = c9` | `availability` and no next cursor |
| Current client log | Stopped after the first response |

A **cursor** is a value the service gives the client to request another page. Pass it back unchanged. Stopping on page one confuses an incomplete inventory with a missing tool.

Collect every page under the same authorization. Validate the tool’s current input description before building the request. Each page includes `ttlMs`, a hint for how long to treat it as fresh. If the server advertises list changes, a client can open a `subscriptions/listen` stream and refresh the cached descriptions when `notifications/tools/list_changed` arrives. The server still checks permission for every call. Caching saves discovery time, but an old description may require different arguments.

**A second failure.** Page two returns `nextCursor = c9` again. How can you avoid both a runaway loop and a misleading “tool missing” message?

<details>
<summary>Bound the discovery walk</summary>

Set a page or time limit for the walk and mark discovery incomplete when you reach it. The 2026-07-28 revision tells clients to conclude nothing from a cursor’s value, so a repeat alone is no reason to stop. The limit also covers a stream of always-changing cursors. Report a connector problem, keep the direct approved lookup available if supported, and avoid guessing a call signature.

</details>

## Practice

### 1. Quick check

What can the guest discover in the example? What happens when the guest asks for B7?

<details>
<summary>Check your reasoning</summary>

The guest can discover the availability tool. Calling it returns a denial because the guest lacks the catalog read permission. No book record is read.

</details>

### 2. Test a credential for the wrong service in five minutes

1. After the existing calls, make a copy of the member credential whose audience is billing. Preserve its scopes and books.
2. Call both discovery and the availability tool for B7 with the altered credential. Compare the list of catalog reads before and after.
3. Sketch a direct client and a connector-based client for this lookup. Choose one for a single stable client and name a condition that would change your choice.

<details>
<summary>Check your work</summary>

Pass `dict(member, aud="billing")` to discovery. Expect denial and no new catalog reads. For a single known route, a direct client may avoid an extra service. Multiple hosts can benefit from common discovery.
Use `wrong = dict(member, aud="billing")`. Both `server("tools/list", wrong)` and `server("tools/call", wrong, "availability", "B7")` should return `"denied"`. The existing two reads should remain the only entries.

</details>

## Quiz

1. The first tools/list response omits availability and includes a next cursor. What should the client do?
   - A. Continue listing with the returned cursor under the same authorization.
   - B. Declare the feature unsupported by this server.
   - C. Invoke the remembered tool name using last month’s inputs.

2. A valid member has read scope but B8 is outside their allowed books. What should happen?
   - A. Read B8 and hide its title afterward.
   - B. Allow the operation because the tool is listed.
   - C. Deny before the catalog lookup.

3. Why check token audience separately from scope?
   - A. To discover the name of a tool
   - B. To ensure the credential was issued for this server
   - C. To choose the cheapest available connector

<details>
<summary>Answers and explanations</summary>

1. **A** — The response is one page of descriptions. The next page may contain the current tool and its required arguments.
2. **C** — A general operation permission still needs an object-level check.
3. **B** — A credential for another service may contain a similarly named permission without being valid here.

</details>

## Interview

**Two minutes.** A new tool appears tomorrow. Should every client use it? Score one point for each item.

- Describe discovery.
- Check audience and resource access.
- Require review before enabling new capabilities.

## Handoff

Ask platform operations to verify identity boundaries and denied requests before sharing the connector. The mock cannot demonstrate protocol compatibility.

## Sources

- [MCP tools, July 2026](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/server/tools.mdx#listing-tools) specifies discovery and invocation messages.
- [MCP pagination, July 2026](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/server/utilities/pagination.mdx#implementation-guidelines) sets the rules for handling cursors.
- [MCP authorization security, July 2026](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx#access-token-privilege-restriction) requires audience validation and forbids token passthrough.
- [MCP key changes](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/changelog.mdx) lists what differs from the November 2025 revision.

---

[← Prompt injection defenses and tool limits](../AGT-04/README.md) · [Tools and agents](../../topics/AGT.md) · [Memory, delegation and handoffs →](../AGT-06/README.md)
