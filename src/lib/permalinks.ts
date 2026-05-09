// Static permalink map. Built by scripts/import-from-sql.mjs.
// JSON import works in both server and client bundles.
import permalinks from '../../content/permalinks.json';

const map = permalinks as Record<string, string>;

export function getPermalink(id: string | number): string {
  if (!id) return '#';
  return map[String(id)] ?? '#';
}
