import { beforeEach, describe, expect, it, vi } from "vitest";

const { getBarbers, getShopDetails } = vi.hoisted(() => ({
  getBarbers: vi.fn(),
  getShopDetails: vi.fn(),
}));

vi.mock("@/lib/sanity/queries", () => ({ getBarbers, getShopDetails }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://cutler.com.ua");
  getBarbers.mockReset();
  getShopDetails.mockReset();
});

const complete = (slug: string, uk: string) => ({
  slug,
  name: { uk, en: uk },
  photo: { asset: {} },
  shortDescription: { uk: "a", en: "a" },
  works: [{ asset: {} }, { asset: {} }, { asset: {} }],
});

describe("llms.txt", () => {
  it("lists the shop facts and only the complete barbers as plain text", async () => {
    getShopDetails.mockResolvedValue({
      name: { uk: "CUTLER" },
      address: { uk: "Ламана 18, Дніпро" },
      phone: "+380976494909",
    });
    getBarbers.mockResolvedValue([
      complete("ivan", "Іван"),
      { slug: "draft", name: { uk: "Чернетка" } },
    ]);
    const { GET } = await import("@/app/llms.txt/route");
    const response = await GET();
    const body = await response.text();
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(body).toContain("# CUTLER");
    expect(body).toContain("Адреса: Ламана 18, Дніпро");
    expect(body).toContain("[Іван](https://cutler.com.ua/barbers/ivan)");
    expect(body).not.toContain("Чернетка");
  });

  it("still answers when the content source is empty", async () => {
    getShopDetails.mockResolvedValue(null);
    getBarbers.mockResolvedValue([]);
    const { GET } = await import("@/app/llms.txt/route");
    expect(await (await GET()).text()).toContain("# CUTLER");
  });
});
