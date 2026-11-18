import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  entity: vi.fn(),
  get: vi.fn(),
  getMany: vi.fn(),
  set: vi.fn(),
  index: vi.fn(),
  where: vi.fn(),
  filters: vi.fn(),
  limit: vi.fn(),
  cursor: vi.fn(),
}));

vi.mock("@forge/kvs", () => {
  const builder = {
    index: mocks.index,
    where: mocks.where,
    filters: mocks.filters,
    limit: mocks.limit,
    cursor: mocks.cursor,
    getMany: mocks.getMany,
  };

  for (const method of [mocks.index, mocks.where, mocks.filters, mocks.limit, mocks.cursor]) {
    method.mockReturnValue(builder);
  }
  mocks.entity.mockImplementation(() => ({
    query: () => builder,
    get: mocks.get,
    set: mocks.set,
  }));

  return {
    kvs: { entity: mocks.entity },
    WhereConditions: { lessThan: vi.fn() },
  };
});

import { getOne, put, query } from "../../../../src/adapters/storage/forge-entity";

describe("Forge entity adapter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps KVS keys to ids and paginates up to the requested limit", async () => {
    const firstPage = Array.from({ length: 100 }, (_, index) => ({
      key: `account-${index + 1}`,
      value: { name: `Account ${index + 1}` },
    }));
    const secondPage = Array.from({ length: 50 }, (_, index) => ({
      key: `account-${index + 101}`,
      value: { name: `Account ${index + 101}` },
    }));
    mocks.getMany
      .mockResolvedValueOnce({
        results: firstPage,
        nextCursor: "page-2",
      })
      .mockResolvedValueOnce({
        results: secondPage,
      });

    const accounts = await query<{ id: string; name: string }>("accounts", { index: "name" }, 150);

    expect(accounts).toHaveLength(150);
    expect(accounts[0]).toEqual({ id: "account-1", name: "Account 1" });
    expect(accounts[149]).toEqual({ id: "account-150", name: "Account 150" });
    expect(mocks.limit).toHaveBeenNthCalledWith(1, 100);
    expect(mocks.limit).toHaveBeenNthCalledWith(2, 50);
    expect(mocks.cursor).toHaveBeenCalledWith("page-2");
  });

  it("persists records without storing their id as an attribute", async () => {
    await put("accounts", { id: "account-1", name: "Northwind" });

    expect(mocks.set).toHaveBeenCalledWith("account-1", { name: "Northwind" });
  });

  it("returns null for missing records and propagates KVS read failures", async () => {
    mocks.get.mockResolvedValueOnce(undefined);
    expect(await getOne("accounts", "missing")).toBeNull();

    const failure = new Error("KVS unavailable");
    mocks.get.mockRejectedValueOnce(failure);
    await expect(getOne("accounts", "account-1")).rejects.toBe(failure);
  });
});
