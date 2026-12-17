import type {Resource} from '../types';
export function search(rows: Resource[], query:string) {
  const term=query.trim().toLowerCase();
  return rows.filter(row=>row.title.toLowerCase().includes(term));
}
