import { describe, it, expect } from "vitest";
import {
  addBilingualArrayItem,
  removeBilingualArrayItem,
  moveBilingualArrayItem,
  updateBilingualArrayItemField,
  checkBilingualArrayParity,
  harmonizeHindiArray,
  getBilingualArrayDiscrepancies,
} from "@features/cms/lib/cms-bilingual-sync";

describe("cms-bilingual-sync engine", () => {
  it("should add an item to both English and Hindi with mirrored shared metadata", () => {
    const contentEn = { items: [{ id: "item-1", name: "Cardiology", heroImage: "img1.jpg" }] };
    const contentHi = { items: [{ id: "item-1", name: "हृदय रोग", heroImage: "img1.jpg" }] };

    const newItem = { id: "item-2", name: "Oncology", heroImage: "img2.jpg" };
    const { nextEn, nextHi } = addBilingualArrayItem({
      contentEn,
      contentHi,
      arrayPath: "items",
      itemEn: newItem,
    });

    expect(nextEn.items).toHaveLength(2);
    expect(nextHi.items).toHaveLength(2);
    expect(nextHi.items[1].id).toBe("item-2");
    expect(nextHi.items[1].heroImage).toBe("img2.jpg");
    expect(nextHi.items[1].name).toBe("");
  });

  it("should remove an item simultaneously from English and Hindi", () => {
    const contentEn = { items: [{ id: "1" }, { id: "2" }, { id: "3" }] };
    const contentHi = { items: [{ id: "1" }, { id: "2" }, { id: "3" }] };

    const { nextEn, nextHi } = removeBilingualArrayItem({
      contentEn,
      contentHi,
      arrayPath: "items",
      index: 1,
    });

    expect(nextEn.items.map((i: any) => i.id)).toEqual(["1", "3"]);
    expect(nextHi.items.map((i: any) => i.id)).toEqual(["1", "3"]);
  });

  it("should reorder items identically in both English and Hindi", () => {
    const contentEn = { items: [{ id: "1" }, { id: "2" }, { id: "3" }] };
    const contentHi = { items: [{ id: "1" }, { id: "2" }, { id: "3" }] };

    const { nextEn, nextHi } = moveBilingualArrayItem({
      contentEn,
      contentHi,
      arrayPath: "items",
      fromIndex: 0,
      direction: "down",
    });

    expect(nextEn.items.map((i: any) => i.id)).toEqual(["2", "1", "3"]);
    expect(nextHi.items.map((i: any) => i.id)).toEqual(["2", "1", "3"]);
  });

  it("should sync shared metadata keys when updating an item field", () => {
    const contentEn = { items: [{ id: "1", title: "Original EN", heroImage: "old.jpg" }] };
    const contentHi = { items: [{ id: "1", title: "मूल हिंदी", heroImage: "old.jpg" }] };

    // Update text field: updates only EN
    const textUpdate = updateBilingualArrayItemField({
      contentEn,
      contentHi,
      arrayPath: "items",
      index: 0,
      field: "title",
      value: "Updated EN Title",
      lang: "en",
    });
    expect(textUpdate.nextEn.items[0].title).toBe("Updated EN Title");
    expect(textUpdate.nextHi.items[0].title).toBe("मूल हिंदी");

    // Update shared key (heroImage): updates BOTH EN and HI
    const imageUpdate = updateBilingualArrayItemField({
      contentEn: textUpdate.nextEn,
      contentHi: textUpdate.nextHi,
      arrayPath: "items",
      index: 0,
      field: "heroImage",
      value: "https://ik.imagekit.io/new-banner.jpg",
      lang: "en",
    });
    expect(imageUpdate.nextEn.items[0].heroImage).toBe("https://ik.imagekit.io/new-banner.jpg");
    expect(imageUpdate.nextHi.items[0].heroImage).toBe("https://ik.imagekit.io/new-banner.jpg");
  });

  it("should accurately detect bilingual array discrepancies", () => {
    const contentEn = {
      items: [{ id: "1" }, { id: "2" }],
      nested: {
        points: ["a", "b", "c"],
      },
    };
    const contentHi = {
      items: [{ id: "1" }],
      nested: {
        points: ["a", "b", "c"],
      },
    };

    const discrepancies = getBilingualArrayDiscrepancies(contentEn, contentHi);
    expect(discrepancies).toHaveLength(1);
    expect(discrepancies[0].path).toBe("items");
    expect(discrepancies[0].enCount).toBe(2);
    expect(discrepancies[0].hiCount).toBe(1);

    expect(checkBilingualArrayParity(contentEn, contentHi, "items")).toBe(false);
    expect(checkBilingualArrayParity(contentEn, contentHi, "nested.points")).toBe(true);
  });

  it("should harmonize drifted Hindi array to match English length", () => {
    const contentEn = {
      items: [
        { id: "1", name: "Consultation" },
        { id: "2", name: "Diagnosis" },
        { id: "3", name: "Surgery" },
      ],
    };
    const contentHi = {
      items: [
        { id: "1", name: "परामर्श" },
      ],
    };

    const harmonizedHi = harmonizeHindiArray(contentEn, contentHi, "items");
    expect(harmonizedHi.items).toHaveLength(3);
    expect(harmonizedHi.items[0].name).toBe("परामर्श"); // preserved
    expect(harmonizedHi.items[1].id).toBe("2");
    expect(harmonizedHi.items[2].id).toBe("3");
  });
});
