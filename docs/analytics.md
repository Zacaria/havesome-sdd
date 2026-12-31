# Analytics

The site sends anonymous, content-free counters to `POST https://havesome-feedback.havesomecode.io/v1/usage` under `project = 'havesome-sdd'`. These counters use no cookies or local storage and store no IP addresses or visitor identifiers. Each web event receives a fresh random event ID on the service. Separately, the feedback message uses local storage to remember the variant shown and whether it was used, without an identifier.

| Event      | Features and trigger                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------- |
| `visit`    | Arrival, excluding reload, back/forward and internal navigation.                                                    |
| `click`    | `github` for GitHub links; `reproduce` for the reproduce section or framework README anchor. A click may have both. |
| `view`     | `case-<name>` when selecting a case, `approach-<name>` on an approach detail load.                                  |
| `feedback` | A feedback send is confirmed by the widget.                                                                         |

Each counted use carries one fixed, content-free `code` and its French plural `label` together:

| Trigger                                                           | Code            | Label                   |
| ----------------------------------------------------------------- | --------------- | ----------------------- |
| Click in reproduce or its README anchor (including a GitHub link) | `reproduce`     | `clics pour reproduire` |
| Other GitHub link click                                           | `github`        | `clics vers GitHub`     |
| Select a results case                                             | `case-view`     | `cas consultés`         |
| Load an approach detail                                           | `approach-view` | `approches consultées`  |
| Feedback send confirmed                                           | `feedback-sent` | `avis envoyés`          |

A click with both features remains one ping, attributed to `reproduce`; the original features remain intact. Visits and other unmatched events carry neither code nor label. Codes and labels never contain visitor input. Focused coverage: `cd site && npx vitest run src/usage.test.ts` exercises the payload and overlapping click classification; browser gesture coverage is not included.

Every event carries one source tag. A nonempty `utm_source` is matched case-insensitively against `google`, `github`, `linkedin`, `reddit`, and `news`; other values become `src-other`. Without one, exact referrer hosts google.com, www.google.com, google.fr, www.google.fr, github.com, linkedin.com, www.linkedin.com, reddit.com and www.reddit.com map to their respective fixed source; other or invalid referrers become `src-other`. Same-origin referrers give `src-interne`, and an absent referrer gives `src-direct`. Campaign values, arbitrary source values and referrer hostnames are not sent. Existing historical events may still contain the former tags; this change does not erase them. These are counts, not unique visitors or conversion funnels; internal navigation replaces the source on the next page. Blockers, network errors and navigation can prevent events arriving. The Worker must accept `click` and `view` before those counters will work. Cloudflare Web Analytics independently reports aggregate page views, countries and browsers.

## Weekly query

Read-only Cloudflare connector query (D1 `usage_events`):

<!-- biome-ignore format: the connector takes one function expression, without a final semicolon. -->

```js
async () => {
  const sql = `SELECT
    COALESCE((SELECT CASE WHEN j.value IN ('src-google','src-github','src-linkedin','src-reddit','src-news','src-other','src-interne','src-direct') THEN substr(j.value,5) ELSE 'other' END FROM json_each(u.features) j WHERE j.value LIKE 'src-%' LIMIT 1),'unknown') AS source,
    SUM(u.event='visit') AS visites,
    SUM(u.event='click' AND u.features LIKE '%"reproduce"%') AS clics_reproduire,
    SUM(u.event='click' AND u.features LIKE '%"github"%') AS clics_github,
    SUM(u.event='view' AND u.features LIKE '%"case-%') AS vues_cas,
    SUM(u.event='feedback') AS avis
  FROM usage_events u
  WHERE u.project='havesome-sdd' AND u.created_at > unixepoch()-7*86400
  GROUP BY source ORDER BY visites DESC,source`;
  const r = await cloudflare.request({
    method: 'POST',
    path: '/accounts/a9810618a62922b9e27799339c9ee2c4/d1/database/5fa14442-5435-4c1e-9bfa-8bf417c6fb70/query',
    body: { sql },
  });
  return r.result[0].results;
}
```
