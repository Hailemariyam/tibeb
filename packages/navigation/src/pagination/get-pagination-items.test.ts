import { describe, expect, it } from "vitest";
import { getPaginationItems, type GetPaginationItemsOptions } from "./get-pagination-items.js";

function render(options: GetPaginationItemsOptions): string {
  return getPaginationItems(options)
    .map((item) => (item.type === "page" ? String(item.page) : "…"))
    .join(" ");
}

describe("getPaginationItems", () => {
  it.each([
    [{ page: 1, totalPages: 10 }, "1 2 3 4 5 … 10"],
    [{ page: 4, totalPages: 10 }, "1 2 3 4 5 … 10"],
    [{ page: 5, totalPages: 10 }, "1 … 4 5 6 … 10"],
    [{ page: 7, totalPages: 10 }, "1 … 6 7 8 9 10"],
    [{ page: 10, totalPages: 10 }, "1 … 6 7 8 9 10"],
    [{ page: 4, totalPages: 7 }, "1 2 3 4 5 6 7"],
    [{ page: 1, totalPages: 1 }, "1"],
    [{ page: 2, totalPages: 2 }, "1 2"],
    [{ page: 50, totalPages: 100, siblingCount: 2 }, "1 … 48 49 50 51 52 … 100"],
    [{ page: 50, totalPages: 100, boundaryCount: 2 }, "1 2 … 49 50 51 … 99 100"],
    [{ page: 3, totalPages: 20, siblingCount: 0 }, "1 2 3 … 20"],
  ])("%j → %s", (options, expected) => {
    expect(render(options)).toBe(expected);
  });

  it("keeps the same number of items as the page moves", () => {
    const lengths = Array.from(
      { length: 30 },
      (_, index) => getPaginationItems({ page: index + 1, totalPages: 30 }).length,
    );
    expect(new Set(lengths)).toEqual(new Set([7]));
  });

  it("clamps out-of-range input and handles empty results", () => {
    expect(render({ page: 0, totalPages: 3 })).toBe("1 2 3");
    expect(render({ page: 99, totalPages: 3 })).toBe("1 2 3");
    expect(getPaginationItems({ page: 1, totalPages: 0 })).toEqual([]);
  });

  it("returns pages in ascending order without duplicates", () => {
    for (let total = 1; total <= 15; total += 1) {
      for (let page = 1; page <= total; page += 1) {
        const pages = getPaginationItems({ page, totalPages: total, siblingCount: 1 }).flatMap(
          (item) => (item.type === "page" ? [item.page] : []),
        );
        expect(pages).toEqual([...new Set(pages)].sort((a, b) => a - b));
        expect(pages).toContain(page);
        expect(pages[0]).toBe(1);
        expect(pages.at(-1)).toBe(total);
      }
    }
  });
});
