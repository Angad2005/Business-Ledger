import api, { route } from "@forge/api";

/**
 * Authenticated REST/GraphQL helper for Atlassian products.
 * Uses Forge's product-scoped request methods (`requestJira`,
 * `requestConfluence`, `requestGraph`) so requests route to the right
 * Atlassian gateway.
 *
 * `asApp` for backend/scheduled work; `asUser` when acting on behalf of the
 * invoking user so Atlassian permissions are enforced.
 */
export type AuthContext = "asApp" | "asUser";
export type AtlassianProduct = "jira" | "confluence" | "graph";

export interface ApiResponse<T> {
  status: number;
  body: T;
}

export type RouteRequest = ReturnType<typeof route>;
export interface RequestInit {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

export { route };

export async function callAtlassian<T>(
  auth: AuthContext,
  product: AtlassianProduct,
  request: RouteRequest,
  init?: RequestInit
): Promise<ApiResponse<T>> {
  const c = (auth === "asUser" ? api.asUser() : api.asApp()) as unknown as Record<
    string,
    (req: RouteRequest, i?: RequestInit) => Promise<{ status: number; body: T }>
  >;
  const method =
    product === "jira"
      ? "requestJira"
      : product === "confluence"
        ? "requestConfluence"
        : "requestGraph";
  const response = await c[method](request, init);
  return { status: response.status, body: response.body };
}
