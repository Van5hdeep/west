import type { D1Database, D1PreparedStatement } from "../src/server/ingestion/storage";

type QueryResponse<T> = {
  success: boolean;
  errors?: { message?: string }[];
  result?: { results?: T[] }[];
};

/**
 * Implements the small D1 surface used by ingestion storage on top of
 * Cloudflare's REST API, so the crawler can run outside Workers (GitHub
 * Actions). Statements run sequentially because batch order matters.
 */
export function createD1HttpDatabase({
  accountId,
  databaseId,
  apiToken,
}: {
  accountId: string;
  databaseId: string;
  apiToken: string;
}): D1Database {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`;

  async function query<T>(sql: string, params: unknown[]): Promise<T[]> {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { authorization: `Bearer ${apiToken}`, "content-type": "application/json" },
      body: JSON.stringify({ sql, params }),
    });
    const payload = (await response.json()) as QueryResponse<T>;
    if (!response.ok || !payload.success) {
      const message = payload.errors?.map((error) => error.message).join("; ");
      throw new Error(`D1 query failed (HTTP ${response.status}): ${message ?? "unknown error"}`);
    }
    return payload.result?.[0]?.results ?? [];
  }

  function prepare(sql: string, params: unknown[] = []): D1PreparedStatement {
    return {
      bind: (...values) => prepare(sql, values),
      run: () => query(sql, params),
      all: async <T>() => ({ results: await query<T>(sql, params) }),
    };
  }

  return {
    prepare: (sql) => prepare(sql),
    batch: async (statements) => {
      for (const statement of statements) await statement.run();
    },
  };
}
