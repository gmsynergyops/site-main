import { describe, it, expect, vi } from "vitest";
import { GET as cmsGET } from "@/shared/api-routes/cms/route";
import { getCmsPageData } from "@features/cms/lib/cms-db";
import { NextRequest } from "next/server";

// Mock MongoDB connection
vi.mock("@shared/lib/mongodb", () => ({
  connectDB: vi.fn().mockResolvedValue({
    connection: {
      db: {
        collection: (name: string) => ({
          findOne: vi.fn().mockImplementation(async (query: any) => {
            if (name === "home-cms") {
              return {
                _id: "home-doc",
                pageSlug: "home",
                en: { hero: { title: "Mocked DB Home Hero EN" } },
                hi: { hero: { title: "Mocked DB Home Hero HI" } },
              };
            }
            if (name === "the-synergy-story-cms") {
              return {
                _id: "the-synergy-story-doc",
                pageSlug: "the-synergy-story",
                en: { ourMission: { title: "Mocked DB Mission EN" } },
                hi: { ourMission: { title: "Mocked DB Mission HI" } },
              };
            }
            return null;
          }),
        }),
      },
    },
  }),
}));

describe("CMS Database Fetcher & Public API", () => {
  it("fetches localized page data directly from MongoDB collection", async () => {
    const enData = await getCmsPageData("home", "en");
    expect(enData?.hero?.title).toBe("Mocked DB Home Hero EN");

    const hiData = await getCmsPageData("home", "hi");
    expect(hiData?.hero?.title).toBe("Mocked DB Home Hero HI");
  });

  it("fetches full bilingual page data when locale is omitted", async () => {
    const full = await getCmsPageData("the-synergy-story");
    expect(full?.en?.ourMission?.title).toBe("Mocked DB Mission EN");
    expect(full?.hi?.ourMission?.title).toBe("Mocked DB Mission HI");
  });

  it("GET /api/cms returns 200 with DB page content", async () => {
    const req = new NextRequest("http://localhost:3000/api/cms?pageSlug=home&locale=en");
    const res = await cmsGET(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.pageSlug).toBe("home");
    expect(json.data?.hero?.title).toBe("Mocked DB Home Hero EN");
  });

  it("falls back to disk JSON when MongoDB returns null for an unseeded page", async () => {
    const contactData = await getCmsPageData("contact", "en");
    expect(contactData).toBeDefined();
    expect(contactData?.hospitalName || contactData?.contact?.hospitalName).toBeDefined();
  });
});

