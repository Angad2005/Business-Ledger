import { kvs, WhereConditions } from "@forge/kvs";
import type { AndFilter, OrFilter } from "@forge/kvs";

/**
 * Thin wrapper over Forge Custom Entity Store.
 * All storage access in the app goes through this module (via repositories).
 */
export interface EntityQueryOptions<T> {
  index: string;
  partition?: unknown[];
  range?: ReturnType<(typeof WhereConditions)[keyof typeof WhereConditions]>;
  filters?: AndFilter<T> | OrFilter<T>;
}

export async function query<T>(
  entityName: string,
  options: EntityQueryOptions<T>,
  limit = 100
): Promise<T[]> {
  if (limit <= 0) return [];

  const results: T[] = [];
  let cursor: string | undefined;

  while (results.length < limit) {
    const builder = kvs
      .entity<T>(entityName)
      .query()
      .index(options.index, options.partition ? { partition: options.partition } : undefined);

    if (options.range) builder.where(options.range);
    if (options.filters) builder.filters(options.filters);
    builder.limit(Math.min(100, limit - results.length));
    if (cursor) builder.cursor(cursor);

    const page = await builder.getMany();
    results.push(...page.results.map(({ key, value }) => ({ ...value, id: key })));
    if (!page.nextCursor) break;
    cursor = page.nextCursor;
  }

  return results;
}

export async function getOne<T extends { id: string }>(entityName: string, id: string): Promise<T | null> {
  const record = await kvs.entity<T>(entityName).get(id);
  return record ? { ...record, id } : null;
}

export async function put<T extends { id?: string }>(
  entityName: string,
  value: T
): Promise<string> {
  const { id, ...attrs } = value;
  const key = id ?? newId(entityName);
  await kvs.entity<Omit<T, "id">>(entityName).set(key, attrs);
  return key;
}

export function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
