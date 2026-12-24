# Analytics

The site sends anonymous, content-free counters to `POST https://havesome-feedback.havesomecode.io/v1/usage` under `project = 'havesome-sdd'`. These counters use no cookies or local storage and store no IP addresses or visitor identifiers. Each web event receives a fresh random event ID on the service. Separately, the feedback message uses local storage to remember the variant shown and whether it was used, without an identifier.

| Event | Features and trigger |
| --- | --- |
| `visit` | Arrival, excluding reload, back/forward and internal navigation. |
| `click` | `github` for GitHub links; `reproduce` for the reproduce section or framework README anchor. A click may have both. |
| `view` | `case-<name>` when selecting a case, `approach-<name>` on an approach detail load. |
| `feedback` | A feedback send is confirmed by the widget. |

Every event also carries `src-<utm_source>`, otherwise `src-<referrer-host>`, `src-interne`, or `src-direct`; `cmp-<utm_campaign>` is added when present. Tags are lowercase, slugged and truncated. These are counts, not unique visitors or conversion funnels; internal navigation replaces the source on the next page. Blockers, network errors and navigation can prevent events arriving. The Worker must accept `click` and `view` before those counters will work. Cloudflare Web Analytics independently reports aggregate page views, countries and browsers.

## Weekly query

Read-only Cloudflare connector query (D1 `usage_events`):

```js
async () => {
  const sql = `SELECT
    COALESCE((SELECT substr(j.value,5) FROM json_each(u.features) j WHERE j.value LIKE 'src-%' LIMIT 1),'unknown') AS source,
    COALESCE((SELECT substr(j.value,5) FROM json_each(u.features) j WHERE j.value LIKE 'cmp-%' LIMIT 1),'') AS campagne,
    SUM(u.event='visit') AS visites,
    SUM(u.event='click' AND u.features LIKE '%"reproduce"%') AS clics_reproduire,
    SUM(u.event='click' AND u.features LIKE '%"github"%') AS clics_github,
    SUM(u.event='view' AND u.features LIKE '%"case-%') AS vues_cas,
    SUM(u.event='feedback') AS avis
  FROM usage_events u
  WHERE u.project='havesome-sdd' AND u.created_at > unixepoch()-7*86400
  GROUP BY source,campagne ORDER BY visites DESC,source`;
  const r = await cloudflare.request({
    method: 'POST',
    path: '/accounts/a9810618a62922b9e27799339c9ee2c4/d1/database/5fa14442-5435-4c1e-9bfa-8bf417c6fb70/query',
    body: { sql },
  });
  return r.result[0].results;
}
```
