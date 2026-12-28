# Next.js development PRD for Bangladesh politics

Delta Brief     /     Engineering handoff 1.1     /     28 December 2026

Implement a bilingual politics section inside a single Next.js application. The server reads publisher feeds, validates stories and serves the same data to the page and its update endpoint. A visitor can open a headline without signing in or running JavaScript.

### What the developer must deliver

| Priority | Work package | Completion check |
| --- | --- | --- |
| P0 | Server integration | One production build serves /news/politics and /api/news. Both use the same source registry and cache in a single Node.js process. |
| P0 | Reader experience | Render ten recent items, support বাংলা and English filters and keep the reading position when updates arrive. |
| P0 | Publisher controls | Allow reviewed feeds only. Enforce time, host, size and retry limits. Protect the page from failed publishers and malformed content. |
| P0 | Release evidence | Record build results, the T01 to T20 checks, operator contact, display permissions and target-host performance. |
| Later | Extensions | Keep other categories, editorial dashboards, archives, full articles, images and automated summaries outside this release. |

### Update timing

While the page is active, check the portal once per minute. On a healthy feed, aim to show a new item within the publisher’s check interval plus 70 seconds of its appearance in RSS. No reader traffic means no background requests.

### Development setup

Use Node.js 22.18 or later with npm. The supplied lockfile pins Next.js 16, React 19, TypeScript and rss-parser. From the extracted project, run npm ci and then npm run dev. Open /news/politics on the local server. No database, API key or separate backend is needed.

The demo uses 27 fictional items. For a quick check, select বাংলা to see 13 reports, then choose English to see 14. Return to All headlines and expand twice to see 10, 20 and 27 items. A live release requires the source reviews described below.

### Implementation reference

The following sections cover the source registry, modules, API, cache, browser behavior, backlog, release procedure and 20 acceptance tests.

## Source registry and environment contract

Keep the source registry in lib/sources.ts. Read deployment settings only on the server. Run scripts/validate.ts before the production build and validate again at runtime. Fail closed if a live setting is missing or malformed.

| Configuration key | Allowed values and behavior |
| --- | --- |
| NEWS_MODE | Use demo for sample XML, live for reviewed sources with an editorial email, or off to disable both routes and stop feed requests. The default is demo. |
| SITE_ORIGIN | Canonical origin without a path, query, credentials or fragment. Live deployments require HTTPS. |
| NEWS_CONTACT | Corrections email displayed to readers through a mail link. Keep internal reviewer data separate. |
| NEWS_ALLOW_SINGLE_LANGUAGE | Default false. Set true only with editorial approval to publish one language. Label that edition and hide the missing language option. |
| NEWS_TRUSTED_PROXY | Default false. Use HTTPS_PROXY only with an administrator-approved proxy that enforces public destinations. Direct mode checks DNS at connection time. |
| NEWS_LOG_REQUESTS | Set to 1 to record request-level cache hits. Source checks and alerts use the existing server logs. |

### Configured source records

tbs-en uses English, country BD and topic politics. Start at five minutes.
https://www.tbsnews.net/bangladesh/politics/rss.xml

mof-bn uses Bangla, country BD and topic politics. Respect its 15-minute interval.
https://www.mofossolsongbad.com/rss/politics.xml

Each Source contains id, name, language, country, category, url, articleHosts, intervalMinutes, enabled and review. Use the exact HTTPS feed path and an explicit list of article hosts. Use a unique ID. Reject unknown hosts, credentials, nonstandard ports and redirects.

Both records start disabled. Before activation, record the reviewer, review date in YYYY-MM-DD format and a private evidence reference. Increment sourceRevision after a change. Keep credentials and permission documents outside the repository.

## Module boundaries and processing rules

Use one shared readPolitics function for rendering and polling. The initial page calls it directly. A browser update uses the same-origin endpoint. This avoids a server request back into the application on every page view.

| File or function | Responsibility and output |
| --- | --- |
| app/news/politics/page.tsx | Resolve the language query, check the feature flag and render the first ten links using a Server Component. Set the canonical path without filter parameters. |
| app/api/news/route.ts | Accept GET, validate the category and call the same loader. Delegate status codes and JSON to lib/http.ts. |
| lib/server.ts | Create one reader per configuration revision and mode in the Node process. Share pending work between the page and the API. |
| lib/network.ts | Fetch the exact approved URL with an 8-second timeout. Check the decompressed stream against the 1 MiB limit. Return UTF-8 XML or a 304 result. |
| lib/reader.ts | Parse and normalize independent source results. Manage one snapshot per publisher, then merge and sort the latest usable entries. |
| lib/types.ts | Keep serializable contracts, expiry logic and item identity safe for both client and server imports. |
| Feed.tsx and useFeed.ts | Under app/news/politics, render the list, keep language and pagination state, schedule refreshes and manage the deferred items. |

### Normalization order

01   Validate. Reject unsafe XML before parsing. Require a nonempty plain title, matching HTTPS destination and a timestamp with time zone. If every entry in a nonempty feed is invalid, treat that source as failed. Accept a valid empty feed.

02   Clean. Resolve relative paths at the source origin. Remove fragments and utm_ tracking keys, gclid and fbclid. Retain case and meaningful query values. Use sourceId, a vertical bar and the cleaned URL as the stable article key.

03   Select. Reject blocked keys, future dates and items older than 168 hours. Keep the newest duplicate per key and the first on ties. Sort by UTC time descending, then key ascending. Cap the combined result at 100 before browser filtering.

## API contract and error behavior

GET /api/news?category=politics returns the combined BD edition. A request without a category has the same result. Reject other categories, unknown parameters and repeated keys before any network call. The page handles the lang parameter separately.

### Public data types

```ts
type Story = {
  sourceId: string
  title: string
  url: string
  publishedAt: string
}
type Publisher = {
  id: string
  name: string
  language: "bn" | "en"
  state: "fresh" | "stale" | "unavailable"
  checkedAt: string | null
}
type Bulletin = {
  country: "BD"
  category: "politics"
  generatedAt: string
  status: "ok" | "partial" | "stale" | "unavailable"
  sources: Publisher[]
  items: Story[]
}
```

Serialize timestamps as ISO 8601 UTC strings. checkedAt records the last successful check, including a 304. Set it to null when no check has succeeded. generatedAt is the time the server assembled the response. Only fresh or retained sources supply stories.

| HTTP | Body or status | When to return it |
| --- | --- | --- |
| 200 | ok | All sources are fresh. An empty array is valid. |
| 200 | partial | At least one source is fresh and another has failed. |
| 200 | stale | No fresh sources remain. At least one unexpired snapshot is available. |
| 503 | unavailable | No snapshot is usable. Include an empty items array and Retry-After in whole seconds. |
| 400 | invalid_query | The query is unsupported or ambiguous. |
| 405 | method_not_allowed | A caller tries to write to this read-only endpoint. |
| 404 | disabled | The operator turned the feature off. |

> Send JSON with Cache-Control set to no-store and X-Robots-Tag set to noindex. For 400, 404 and 405 responses return a single error property holding the code above. Keep raw feeds and review records private.

## Cache state and failure recovery

Use an in-memory entry per enabled publisher. The API route and the server-rendered page must reuse the same pending promise. Refresh sources only when the portal receives a request. A restart clears the cache, and starting multiple processes would multiply requests to publishers.

### Per-source state

| Field | Rule |
| --- | --- |
| saved | A validated story array, including an empty array, or undefined if no result is usable. Never store raw article text. |
| checked | Time of the last 200 with valid content or 304 with a prior result, in milliseconds since the Unix epoch. |
| interval and next | Use the longer of the configured period and the RSS ttl in minutes. Convert once to milliseconds. next is the earliest permitted check. |
| validators | Keep ETag and Last-Modified when supplied. Reuse them in conditional requests. Discard them with the expired snapshot. |
| failures and pending | Count consecutive failures. Keep one promise during a refresh. Clear that promise in a finally block on every exit. |

### Read and refresh algorithm

01   On demand. Remove expired snapshots. If a request is pending, await it. If the next check is in the future, reuse the snapshot. Otherwise start one request. Process different publishers concurrently.

02   On success. Replace a publisher’s entire snapshot, even when empty. A 304 renews only an existing snapshot. Reset failures, update the check time and compute the next check. Apply blocks and the time window on every read.

03   On failure. Keep the old check time and mark any retained result stale. Wait one normal interval after the first failure. Then double each wait up to an hour. Honor any longer publisher minimum or Retry-After. Mark the source unavailable without a usable snapshot.

04   At expiry. Discard retained stories 60 minutes after the last success, even if requests continue to fail. A restart clears memory. A cold failure returns a 503 and an actionable retry time.

> If a five-minute source succeeds at 10:00 and fails at 10:05, 10:10 and 10:20, the next attempt is due at 10:40. If every attempt fails, the old headlines disappear at 11:00.

## Browser states and accessibility

Default to All headlines. Choose the starting language from the URL. Render the first results in the initial HTML so direct links work without JavaScript. The browser tracks the active filter, visible count, pending story keys and last known server time.

| Event | Required transition |
| --- | --- |
| Open a shared link | Use ?lang=bn for Bangla and ?lang=en for English. Unknown values fall back to All. Preserve the choice on Back and Forward. |
| Change language | Update the URL, clear pending keys and reset visible count to ten. Show original titles and preserve the publisher’s language. |
| Expand the list | Reveal ten more or the number remaining. Hide the control after the final item. Show a way back to All for a filtered empty result. |
| Read a headline | Display source, title, full date and 24-hour Asia/Dhaka time. Use same-tab links. In demo mode, open a labeled local example. |
| Receive updates | At the top, insert new stories. During reading or keyboard focus on a story, hold incoming keys and display “Show new stories”. Apply withdrawals and preserve the nearest available focus. |
| Pause or reconnect | Poll the portal once per 60 seconds while online, visible and active. Stop overlapping requests. Pause stops polling. Resume checks immediately. Manual checks obey the upstream cache. |
| Lose connectivity | Identify the offline state. Compute age from the last server response plus elapsed time. Remove expired content. Check again when the connection returns unless paused. |
| Report an issue | Open a keyboard-accessible dialog. Ask for the story URL and issue. In live mode, open the configured email address. Never send a complaint automatically. |

### UI release checks

At 320 CSS pixels, titles must wrap and controls must remain reachable. Provide visible focus, semantic lists, native links and explicit language attributes. Announce concise status changes through a polite live region. Verify 200% zoom and keyboard-only operation.

During a refresh, show “Checking…” and keep the list visible. On a partial outage, identify the missing publisher and show delayed labels on retained stories. If no data survives, show Retry. For a valid empty result use “No recent stories”.

## Engineering backlog and test coverage

The task IDs below define an implementation order. Each work package ends with an observable result. T01 through T20 link the work to the acceptance tests in the appendix.

| Ticket | Depends on | Development task and completion condition | Tests |
| --- | --- | --- | --- |
| DEV-01 | None | Set up App Router, local fonts, configuration validation, feature modes and source approval gates. Verify that missing approvals block live mode. | T11 |
| DEV-02 | 01 | Implement fetch limits, public address checks, redirect rejection and XML parsing. Reject invalid entries without losing valid siblings. | T06, T07, T18 |
| DEV-03 | 02 | Normalize links and timestamps, apply blocks, keep updates and withdrawals, and cap results at 100. Prove deterministic ties. | T08 to T10 |
| DEV-04 | 03 | Share refresh promises and cache snapshots. Simulate timeouts, 304, 429, cold failures, backoff and the 60-minute cutoff. | T12, T14 to T16 |
| DEV-05 | 04 | Expose the read-only endpoint and correct headers. Reject invalid queries before loading. Render the first page directly from the reader. | T01, T17 |
| DEV-06 | 05 | Build the filter, headline and status components. Verify URL history, Dhaka dates, 10-item expansion and access to original links. | T02, T03 |
| DEV-07 | 06 | Implement pause, resume, manual checks, deferred updates, offline expiry and corrections. Test keyboard focus, zoom and screen readers. | T04, T05, T13 |
| DEV-08 | 04, 07 | Measure publisher traffic and latency on the intended host using fixtures. Confirm redacted logs, alerts and recovery. Record all results before release. | T19, T20 |

### Integration with an existing portal

Merge the application routes, lib modules, fonts, illustration, styles and server package settings into the existing project. Preserve the host layout and home page. Add a Politics navigation link. Review base paths, CSS names and caching if the portal already defines them.

> The supplied project runs independently. Integration into the existing portal, publisher authorization and deployment are still pending.

## Verification and release procedure

Use synthetic feeds for repeatable tests. Keep real newspapers out of concurrency and failure simulations. The supplied results cover development checks. The target deployment still needs its own release evidence.

| Check | Evidence and remaining work |
| --- | --- |
| Build and types | npm run typecheck and npm run build passed. The production build includes the page and the dynamic API route. |
| Reader logic | npm test passed 15 tests. These include a 100-reader concurrency simulation, a controlled hour of checks, a cold outage, invalid XML and backoff. |
| Browser | Desktop and 320, 390 and 570 pixel views were inspected. Language selection, list expansion, pause, resume, manual checks and the report dialog were exercised. |
| Publisher sample | npm run check:feeds retrieved 20 English and 50 Bangla items on 28 December 2026. The seven-day rule retained 20 and 7. This check used a managed outbound proxy. |
| Pending verification | Run the five included Playwright tests on the target build, including no-script rendering and an accessibility scan. Complete keyboard, screen reader, 200% zoom and browser reconnect checks. |

### Production runbook

1   Prepare. Set live configuration only after confirming publisher permissions, HTTPS origin and editorial email. Run npm ci, npm run typecheck, npm test and npm run build. Start one persistent Node process with npm start. Avoid a static export.

2   Measure. Run npm run test:load against a separate local production demo on port 3000. Target 100 readers over ten minutes, p95 warm response time at most 500 ms and a cold result within ten seconds. For each healthy hour, allow up to 12 English feed requests and four Bangla requests.

3   Monitor. Verify one link per source. Review source IDs, check times, outcomes, counts and rejection reasons. Flag three successive failures or a total outage. Exclude raw feeds, approval details and reader identifiers from public output.

4   Roll back. For one story, add its key to blockedKeys. For a source, disable it. Increment the source revision and redeploy. To stop the whole feature, set NEWS_MODE to off, restart and confirm the news endpoint returns 404.

## Acceptance tests for readers and content

Run the browser cases with the demo or controlled feeds. Test real destinations separately with a reviewed source. These checks define expected behavior for the release.

| ID | Action or input | Pass condition |
| --- | --- | --- |
| T01 | Open /news/politics with JavaScript disabled. | The HTML contains headlines, publisher names and usable links. The page title and canonical URL identify Bangladesh politics. |
| T02 | Choose বাংলা, copy its URL, switch to English and navigate back. | The URL and selected language agree after reload and Back. Keep each original title. An unknown language shows All headlines. |
| T03 | Start with 27 items. Expand twice. Include an item from 07:38 UTC on 28 December. | Show 10, 20 and then 27 items. Hide the expansion control at the end. Display 13:38 in Dhaka on 28 December. |
| T04 | Add a story while a reader is scrolling. Pause updates, then resume. | Keep the reading position. On a healthy feed, add a notice or headline within the source interval plus 70 seconds. Pause stops polling. Resume checks once. |
| T05 | Navigate at 320 CSS pixels with the keyboard and a screen reader. | Controls, links and the corrections dialog are reachable. Each status change is announced once. Bangla titles wrap. |
| T06 | Mix two reviewed politics feeds, missing tags and an unrelated feed. | Allow items from both reviewed politics feeds even when a category tag is absent. Exclude the unrelated feed. |
| T07 | Include missing data, future dates, 168-hour items and an item one second older. | Count invalid fields. Accept exactly 168 hours, exclude older items and show future stories only once their publication time arrives. |
| T08 | Change tracking keys, article IDs and publishers. Repeat tied timestamps. | Collapse tracking variants within a publisher. Keep distinct IDs and publishers. Repeated reads return the same order. |
| T09 | Correct a headline, withdraw it, then send a valid empty feed. | Show the corrected title once. Remove the withdrawn link. Show an empty state without an outage warning. |
| T10 | Supply 115 unique reports inside the time window. | Return only the 100 newest stories in order. Reveal them in batches of ten. |

> For each case, record the build ID, input fixture, observed result, test date and reviewer. A failed release check needs a tracked fix and a repeat run.

## Acceptance tests for the service

Use a controlled clock and mock responses for failure, retry and concurrency tests. Confirm deployment behavior on the target host before turning on real sources.

| ID | Action or input | Pass condition |
| --- | --- | --- |
| T11 | Configure two reviewed feeds and one disabled feed. Repeat with a missing review. | Call only enabled, approved sources. Invalid settings block live mode. Keep credentials and review records out of the response. |
| T12 | Send 100 concurrent requests across the page and API. Repeat manual checks. | One process starts one fetch per due source. The page and API agree. A manual request cannot bypass publisher timing. |
| T13 | Hide the tab, disconnect the network, then return online. | Poll every 60 seconds while active. Stop while hidden or offline. Identify the outage, remove expired data and check once on return when due. |
| T14 | Send a 304, then a timeout and a 429 with Retry-After. | The 304 renews the saved results. A failure marks the source stale. Others continue to work. No retry precedes the required wait. |
| T15 | Fail both publishers after a success and later restore one. | Label saved results as delayed. At 60 minutes, expire them and return 503 if none survive. One restored feed yields 200 partial. |
| T16 | Restart with both publishers unavailable. Recover with a valid empty feed. | Return 503 with a retry time within ten seconds and offer Retry. A successful empty feed clears the outage for that publisher. |
| T17 | Try unknown parameters, a repeated category, POST and a valid GET. | Reject bad parameters with 400 and writes with 405. The valid response follows the contract, preserves Unicode and sets no-store. |
| T18 | Test rejected hosts, redirects, markup, oversized feeds and XML declarations with a DTD. | Reject unsafe data without fetching external XML resources or executing scripts. A rejected feed cannot replace the last good snapshot. |
| T19 | Run 100 readers for ten minutes, simulate one hour, then stop requests. | Warm p95 is at most 500 ms. Cold responses take at most ten seconds. Stay within 12 English and four Bangla checks per hour. No calls while idle. |
| T20 | Trigger three consecutive failures. Compare operational logs with public responses. | The operator can identify the affected source and reason. The response exposes no raw XML, reader identifiers or review records. |

> For release approval, attach these results to the build revision together with the source reviews, corrections address, deployment owner and rollback steps.
