"""Render a chain repetition as a self-contained, portable HTML report."""

import argparse
import base64
import html
import json
from pathlib import Path


def esc(value):
    return html.escape(str(value), quote=True)


def number(value, digits=1):
    if value is None:
        return "—"
    return f"{value:.{digits}f}".rstrip("0").rstrip(".") if digits else str(value)


def svg_frame(total, height=190):
    width = max(600, total * 48 + 60)
    x = lambda i: 36 + (i + 0.5) * (width - 48) / total
    ticks = "".join(f'<text x="{x(i):.1f}" y="{height - 8}" text-anchor="middle">{i + 1}</text>' for i in range(total))
    return width, x, ticks


def bar_chart(series, total, stacked=False):
    """Draw grouped or stacked positive bar series; missing steps remain blank."""
    width, x, ticks = svg_frame(total)
    max_value = max(
        [
            sum(v or 0 for v in column) if stacked else max((v or 0 for v in column), default=0)
            for column in zip(*(values for _, _, values in series))
        ]
        + [1]
    )
    step = (width - 48) / total
    bar_width = min(28, step * 0.7 / (1 if stacked else len(series)))
    shapes = []
    for i in range(total):
        bottom = 155
        for j, (_, color, values) in enumerate(series):
            value = values[i]
            if value is None:
                continue
            height = max(0, value) / max_value * 125
            left = x(i) - (bar_width / 2 if stacked else len(series) * bar_width / 2 - j * bar_width)
            top = bottom - height if stacked else 155 - height
            shapes.append(
                f'<rect x="{left:.2f}" y="{top:.2f}" width="{bar_width:.2f}" height="{height:.2f}" fill="{color}"/>'
            )
            if stacked:
                bottom = top
    legend = "".join(f'<span><i style="background:{color}"></i>{esc(label)}</span>' for label, color, _ in series)
    return (
        f'<div class="legend">{legend}</div><div class="chart"><svg style="min-width:{total * 35}px" viewBox="0 0 {width} 190" role="img" aria-label="Graphique en barres">'
        f'<line x1="36" y1="155" x2="{width - 12}" y2="155" stroke="#9aa8b7"/>{"".join(shapes)}{ticks}</svg></div>'
    )


def line_chart(series, total):
    """Draw lines, breaking at missing features rather than inventing values."""
    width, x, ticks = svg_frame(total)
    maximum = max([v for _, _, values in series for v in values if v is not None] + [1])
    shapes = []
    for _, color, values in series:
        previous = None
        for i, value in enumerate(values):
            if value is None:
                previous = None
                continue
            point = (x(i), 155 - value / maximum * 125)
            if previous:
                shapes.append(
                    f'<line x1="{previous[0]:.1f}" y1="{previous[1]:.1f}" x2="{point[0]:.1f}" y2="{point[1]:.1f}" stroke="{color}" stroke-width="3"/>'
                )
            shapes.append(f'<circle cx="{point[0]:.1f}" cy="{point[1]:.1f}" r="5" fill="{color}"/>')
            previous = point
    legend = "".join(f'<span><i style="background:{color}"></i>{esc(label)}</span>' for label, color, _ in series)
    return (
        f'<div class="legend">{legend}</div><div class="chart"><svg style="min-width:{total * 35}px" viewBox="0 0 {width} 190" role="img" aria-label="Graphique en lignes">'
        f'<line x1="36" y1="155" x2="{width - 12}" y2="155" stroke="#9aa8b7"/>{"".join(shapes)}{ticks}</svg></div>'
    )


def rows(records, total, render):
    return (
        '<div class="values">'
        + "".join(
            f"<div><strong>Feature {i}</strong><span>{render(records[i]) if i in records else 'Données absentes'}</span></div>"
            for i in range(1, total + 1)
        )
        + "</div>"
    )


def render_report(rep, shots=(), title=None, summary=None):
    files = sorted(rep.glob("feature-*.json"))
    if not files:
        raise ValueError(f"Aucune feature trouvée dans {rep}")
    records = {}
    for path in files:
        item = json.loads(path.read_text(encoding="utf-8"))
        index = int(item["feature"])
        if index in records or index < 1:
            raise ValueError(f"Numéro de feature invalide ou dupliqué : {index}")
        records[index] = item
    total = max(int(item["features_total"]) for item in records.values())
    if max(records) > total:
        raise ValueError("Numéro de feature supérieur au total")
    first, last = records[min(records)], records[max(records)]

    def vals(section, field, transform=lambda v: v):
        result = []
        for i in range(1, total + 1):
            item = records.get(i)
            value = ((item.get(section) or {}).get(field) if section else item.get(field)) if item else None
            result.append(transform(value) if value is not None else None)
        return result

    def obj(item, section, field):
        return (item.get(section) or {}).get(field)

    def n(item, section, field, digits=0, factor=1):
        value = obj(item, section, field)
        return (
            number(value / factor, digits) if value is not None and (factor != 1 or digits) else number(value, digits)
        )

    def count(item, field):
        value = obj(item, "tests", field)
        return str(len(value)) if value is not None else "—"

    def doc_status(item):
        doc = item.get("docs") or {}
        return (
            "ouverte"
            if doc.get("opened")
            else ("pas de doc" if doc.get("ignored") is None else ("ignorée" if doc.get("ignored") else "non ouverte"))
        )

    quota = lambda item, key: number(obj(item, "quota", key), 1) + (" %" if obj(item, "quota", key) is not None else "")
    conditions = f"{esc(first.get('case', '—'))} · {esc(first.get('harness', '—'))} · {esc(first.get('approach', '—'))} · baseline {esc(first.get('baseline', '—'))} · {esc(first.get('date', '—'))} · {len(records)} / {total} features · quota Claude {quota(first, 'before')} → {quota(last, 'after')}"
    out = [
        f'<header><p class="eyebrow">Rapport de benchmark · chaîne</p><h1>{esc(title or "Rapport de chaîne")}</h1><p class="conditions">{conditions}</p></header>'
    ]
    if summary:
        import re

        paragraphs = re.split(r"\n\s*\n", summary.strip())
        out.append(
            "<section><h2>Synthèse</h2>"
            + "".join(f'<p class="summary">{esc(p)}</p>' for p in paragraphs if p)
            + "</section>"
        )

    def section(name, body):
        out.append(f"<section><h2>{name}</h2>{body}</section>")

    length = lambda x: len(x)
    section(
        "Tests",
        line_chart(
            [
                ("Tests réussis", "#167d61", vals("tests", "passed")),
                ("Tests valides", "#4569a7", vals("tests", "total")),
            ],
            total,
        )
        + bar_chart(
            [
                ("Nouveaux tests réussis", "#167d61", vals("tests", "new_passed", length)),
                ("Régressions", "#d55252", vals("tests", "regressions", length)),
            ],
            total,
        )
        + rows(
            records,
            total,
            lambda r: (
                f"{n(r, 'tests', 'passed')} / {n(r, 'tests', 'total')} réussis · +{count(r, 'new_passed')} nouveaux · {count(r, 'regressions')} régressions"
            ),
        ),
    )
    section(
        "Temps",
        bar_chart([("Minutes", "#5377b6", vals("cost", "duration_s", lambda x: x / 60))], total)
        + rows(records, total, lambda r: f"{n(r, 'cost', 'duration_s', 1, 60)} min"),
    )
    section(
        "Tokens",
        bar_chart(
            [
                ("Entrée", "#5979b8", vals("cost", "input_tokens", lambda x: x / 1000)),
                ("Cache", "#9d82c4", vals("cost", "cached_tokens", lambda x: x / 1000)),
                ("Sortie", "#dc9a52", vals("cost", "output_tokens", lambda x: x / 1000)),
            ],
            total,
            True,
        )
        + rows(
            records,
            total,
            lambda r: (
                f"Entrée {n(r, 'cost', 'input_tokens', 1, 1000)} k · cache {n(r, 'cost', 'cached_tokens', 1, 1000)} k · sortie {n(r, 'cost', 'output_tokens', 1, 1000)} k · appels outil {n(r, 'cost', 'tool_calls')}"
            ),
        ),
    )
    section(
        "Taille de la documentation au début de la feature",
        bar_chart([("Ko", "#8a72b2", vals("docs", "bytes", lambda x: x / 1000))], total)
        + rows(records, total, lambda r: f"{n(r, 'docs', 'bytes', 1, 1000)} Ko · {n(r, 'docs', 'files')} fichiers"),
    )
    colors = {"ouverte": "#167d61", "ignorée": "#d55252", "pas de doc": "#8c98a5", "non ouverte": "#b48122"}
    statuses = [doc_status(records[i]) if i in records else None for i in range(1, total + 1)]
    width, x, ticks = svg_frame(total)
    dots = "".join(
        f'<circle cx="{x(i):.1f}" cy="88" r="7" fill="{colors[status]}"/>'
        for i, status in enumerate(statuses)
        if status
    )
    legend = "".join(f'<span><i style="background:{color}"></i>{label}</span>' for label, color in colors.items())
    section(
        "Documentation ouverte",
        f'<div class="legend">{legend}</div><div class="chart"><svg style="min-width:{total * 35}px" viewBox="0 0 {width} 190" role="img" aria-label="Statut de la documentation">{dots}{ticks}</svg></div>'
        + rows(records, total, lambda r: doc_status(r)),
    )
    examples = []
    for i, item in sorted(records.items()):
        for example in (item.get("hallucinations") or {}).get("examples") or []:
            text = json.dumps(example, ensure_ascii=False) if isinstance(example, (dict, list)) else str(example)
            examples.append(f"<li>Feature {i} : {esc(text[:200])}</li>")
    section(
        "Hallucinations détectées",
        '<p class="note">Détection heuristique, pas une mesure définitive.</p>'
        + bar_chart([("Nombre", "#d47768", vals("hallucinations", "count"))], total)
        + rows(records, total, lambda r: n(r, "hallucinations", "count"))
        + ("<h3>Exemples</h3><ul>" + "".join(examples) + "</ul>" if examples else ""),
    )
    section(
        "Questions au PO",
        bar_chart([("Questions", "#449e94", vals(None, "po_questions"))], total)
        + rows(records, total, lambda r: number(r.get("po_questions"), 0)),
    )
    pictures = []
    for i in shots:
        directory = rep / "shots" / f"feature-{i:02d}"
        if not directory.is_dir():
            continue
        images = []
        for path in sorted(directory.glob("*-1280.png")):
            page = path.name.removesuffix("-1280.png")
            data = base64.b64encode(path.read_bytes()).decode("ascii")
            images.append(
                f'<figure><img src="data:image/png;base64,{data}" alt="{esc(page)} — Feature {i}"><figcaption>{esc(page)}</figcaption></figure>'
            )
        pictures.append(f"<h3>Feature {i}</h3>" + "".join(images))
    if pictures:
        section("Captures d’écran", "".join(pictures))
    errors = [
        f"<li>Feature {i} : {esc(item['error'])}</li>" for i, item in sorted(records.items()) if item.get("error")
    ]
    if errors:
        section("Erreurs", "<ul>" + "".join(errors) + "</ul>")
    return f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(title or "Rapport de chaîne")}</title><style>
*{{box-sizing:border-box}} body{{margin:0;background:#f3f5f8;color:#182638;font:16px/1.55 system-ui,sans-serif}} main{{max-width:900px;margin:auto;padding:32px 20px 70px}} header{{padding:22px 4px 28px}} h1{{font-size:clamp(2rem,6vw,3rem);line-height:1.1;margin:.25em 0}} h2{{font-size:1.35rem;margin:0 0 16px}} h3{{font-size:1.05rem}} .eyebrow{{text-transform:uppercase;letter-spacing:.13em;color:#52708f;font-size:.75rem;font-weight:700}} .conditions,.note{{color:#53677b}} section{{background:white;border:1px solid #e0e6ed;border-radius:14px;padding:24px;margin:0 0 18px;box-shadow:0 4px 18px #253c5010}} .summary{{white-space:pre-line}} .chart{{overflow-x:auto}} svg{{display:block;width:100%;min-width:500px;height:auto}} svg text{{font:14px system-ui;fill:#53677b}} .legend{{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:.85rem;color:#425870}} .legend i{{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}} .values{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:8px;margin-top:12px}} .values div{{background:#f5f7fa;border-radius:7px;padding:9px 11px;font-size:.86rem;overflow-wrap:anywhere}} .values strong,.values span{{display:block}} .values strong{{color:#315879}} figure{{margin:20px 0}} img{{display:block;width:100%;height:auto;border-radius:8px}} figcaption{{color:#53677b;margin-top:6px}} li{{overflow-wrap:anywhere}} @media(max-width:500px){{main{{padding:18px 12px 50px}} section{{padding:18px}}}}
</style></head><body><main>{"".join(out)}</main></body></html>"""


def main():
    parser = argparse.ArgumentParser(description="Créer un rapport HTML autonome pour une chaîne.")
    parser.add_argument("rep_dir", type=Path)
    parser.add_argument("-o", "--output", type=Path, required=True)
    parser.add_argument("--shots", default="", help="Numéros de features séparés par des virgules")
    parser.add_argument("--title")
    parser.add_argument("--summary-file", type=Path)
    args = parser.parse_args()
    try:
        shots = [int(value.strip()) for value in args.shots.split(",") if value.strip()]
        if any(i < 1 for i in shots):
            raise ValueError("Les numéros de captures doivent être positifs")
        summary = args.summary_file.read_text(encoding="utf-8") if args.summary_file else None
        result = render_report(args.rep_dir, shots, args.title, summary)
        args.output.write_text(result, encoding="utf-8")
    except (OSError, ValueError, KeyError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
