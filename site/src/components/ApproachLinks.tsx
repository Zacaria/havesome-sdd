import data from '../generated/data.json';
import { displayName } from '../site';

export function ApproachLinks() {
  return (
    <aside className="approachLinks">
      How each approach works:{' '}
      {data.approaches.map((name) => (
        <a key={name} href={`/approaches/${encodeURIComponent(name)}`}>
          {displayName(name)} →
        </a>
      ))}
    </aside>
  );
}
