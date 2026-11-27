/**
 * Utility for synchronized CRUD operations on bilingual CMS array data.
 * Ensures that whenever an item is added, removed, or reordered in one language,
 * the corresponding element in the other language stays in strict 1:1 parity.
 */

// Keys that should automatically synchronize across both languages (identity/media/technical metadata)
export const SHARED_METADATA_KEYS = new Set([
  "id",
  "slug",
  "key",
  "date",
  "year",
  "number",
  "order",
  "icon",
  "iconKey",
  "image",
  "heroImage",
  "bannerImage",
  "Image",
  "logo",
  "bgImage",
  "index",
  "poster",
  "videoUrl",
  "thumbnail",
  "mapUrl",
  "href",
  "status",
  "isFeatured",
  "accent",
  "color",
  "time",
]);

/**
 * Safely retrieves an array at a top-level or dot-notated path.
 */
export function getArrayAtPath(target: any, path: string): any[] {
  if (!target || typeof target !== "object") return [];
  const parts = path.split(".");
  let curr = target;
  for (const part of parts) {
    if (curr == null) return [];
    curr = curr[part];
  }
  return Array.isArray(curr) ? curr : [];
}

/**
 * Sets an array at a top-level or dot-notated path without mutating original object.
 */
export function setArrayAtPath(target: any, path: string, newArr: any[]): any {
  const parts = path.split(".");
  if (parts.length === 1) {
    return { ...(target || {}), [parts[0]]: newArr };
  }

  const copy = JSON.parse(JSON.stringify(target || {}));
  let curr = copy;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!curr[part] || typeof curr[part] !== "object") {
      curr[part] = {};
    }
    curr = curr[part];
  }
  curr[parts[parts.length - 1]] = newArr;
  return copy;
}

/**
 * Creates a Hindi placeholder item based on the English template item.
 * Preserves shared identity keys (id, slug, image, icons, etc.) and leaves text fields empty.
 */
export function createHindiPlaceholder(templateEn: any): any {
  if (typeof templateEn === "string") {
    return ""; // For string arrays like paragraphs[] or bullets[]
  }
  if (!templateEn || typeof templateEn !== "object") {
    return templateEn;
  }

  const placeholder: Record<string, any> = {};
  for (const [k, v] of Object.entries(templateEn)) {
    if (SHARED_METADATA_KEYS.has(k)) {
      placeholder[k] = v;
    } else if (typeof v === "string") {
      placeholder[k] = "";
    } else if (typeof v === "number" || typeof v === "boolean") {
      placeholder[k] = v;
    } else if (Array.isArray(v)) {
      placeholder[k] = v.map((item) => (typeof item === "object" ? createHindiPlaceholder(item) : ""));
    } else if (v && typeof v === "object") {
      placeholder[k] = createHindiPlaceholder(v);
    } else {
      placeholder[k] = v;
    }
  }
  return placeholder;
}

/**
 * Adds an item to both English and Hindi arrays simultaneously.
 */
export function addBilingualArrayItem({
  contentEn,
  contentHi,
  arrayPath,
  itemEn,
  itemHi,
}: {
  contentEn: any;
  contentHi: any;
  arrayPath: string;
  itemEn: any;
  itemHi?: any;
}): { nextEn: any; nextHi: any } {
  const arrEn = [...getArrayAtPath(contentEn, arrayPath)];
  const arrHi = [...getArrayAtPath(contentHi, arrayPath)];

  // Ensure unique ID if not present
  if (typeof itemEn === "object" && itemEn !== null && !itemEn.id && !itemEn.slug) {
    itemEn.id = `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  }

  const generatedHi = itemHi !== undefined ? itemHi : createHindiPlaceholder(itemEn);

  arrEn.push(itemEn);
  arrHi.push(generatedHi);

  return {
    nextEn: setArrayAtPath(contentEn, arrayPath, arrEn),
    nextHi: setArrayAtPath(contentHi, arrayPath, arrHi),
  };
}

/**
 * Removes an item at a given index from both English and Hindi arrays simultaneously.
 */
export function removeBilingualArrayItem({
  contentEn,
  contentHi,
  arrayPath,
  index,
}: {
  contentEn: any;
  contentHi: any;
  arrayPath: string;
  index: number;
}): { nextEn: any; nextHi: any } {
  const arrEn = [...getArrayAtPath(contentEn, arrayPath)];
  const arrHi = [...getArrayAtPath(contentHi, arrayPath)];

  arrEn.splice(index, 1);
  if (index < arrHi.length) {
    arrHi.splice(index, 1);
  }

  return {
    nextEn: setArrayAtPath(contentEn, arrayPath, arrEn),
    nextHi: setArrayAtPath(contentHi, arrayPath, arrHi),
  };
}

/**
 * Moves an array item (up or down) in both English and Hindi arrays simultaneously.
 */
export function moveBilingualArrayItem({
  contentEn,
  contentHi,
  arrayPath,
  fromIndex,
  direction,
}: {
  contentEn: any;
  contentHi: any;
  arrayPath: string;
  fromIndex: number;
  direction: "up" | "down";
}): { nextEn: any; nextHi: any } {
  const arrEn = [...getArrayAtPath(contentEn, arrayPath)];
  const arrHi = [...getArrayAtPath(contentHi, arrayPath)];

  const toIndex = direction === "up" ? fromIndex - 1 : fromIndex + 1;
  if (toIndex < 0 || toIndex >= arrEn.length) {
    return { nextEn: contentEn, nextHi: contentHi };
  }

  // Swap in English
  const tempEn = arrEn[fromIndex];
  arrEn[fromIndex] = arrEn[toIndex];
  arrEn[toIndex] = tempEn;

  // Swap in Hindi (if within bounds)
  if (fromIndex < arrHi.length && toIndex < arrHi.length) {
    const tempHi = arrHi[fromIndex];
    arrHi[fromIndex] = arrHi[toIndex];
    arrHi[toIndex] = tempHi;
  }

  return {
    nextEn: setArrayAtPath(contentEn, arrayPath, arrEn),
    nextHi: setArrayAtPath(contentHi, arrayPath, arrHi),
  };
}

/**
 * Updates a specific field on an item in an array for a target language.
 * If the field is a shared metadata key (like icon, id, image, videoUrl), it keeps both languages in sync.
 */
export function updateBilingualArrayItemField({
  contentEn,
  contentHi,
  arrayPath,
  index,
  field,
  value,
  lang,
}: {
  contentEn: any;
  contentHi: any;
  arrayPath: string;
  index: number;
  field: string;
  value: any;
  lang: "en" | "hi";
}): { nextEn: any; nextHi: any } {
  const arrEn = [...getArrayAtPath(contentEn, arrayPath)];
  const arrHi = [...getArrayAtPath(contentHi, arrayPath)];

  // Target array to update
  const targetArr = lang === "en" ? arrEn : arrHi;
  if (targetArr[index] === undefined) return { nextEn: contentEn, nextHi: contentHi };

  if (typeof targetArr[index] === "object" && targetArr[index] !== null) {
    targetArr[index] = { ...targetArr[index], [field]: value };
  } else {
    targetArr[index] = value;
  }

  // If this field is shared metadata (e.g. image, videoUrl, iconKey, id, slug), synchronize to both languages
  if (SHARED_METADATA_KEYS.has(field)) {
    const otherArr = lang === "en" ? arrHi : arrEn;
    if (otherArr[index] && typeof otherArr[index] === "object") {
      otherArr[index] = { ...otherArr[index], [field]: value };
    }
  }

  return {
    nextEn: setArrayAtPath(contentEn, arrayPath, arrEn),
    nextHi: setArrayAtPath(contentHi, arrayPath, arrHi),
  };
}

/**
 * Checks parity between English and Hindi array at a path.
 * Returns true if both arrays exist and have identical lengths.
 */
export function checkBilingualArrayParity(contentEn: any, contentHi: any, arrayPath: string): boolean {
  const arrEn = getArrayAtPath(contentEn, arrayPath);
  const arrHi = getArrayAtPath(contentHi, arrayPath);
  return arrEn.length === arrHi.length;
}

/**
 * Synchronizes Hindi array length and keys to match English when drift has occurred in legacy data.
 */
export function harmonizeHindiArray(contentEn: any, contentHi: any, arrayPath: string): any {
  const arrEn = getArrayAtPath(contentEn, arrayPath);
  const arrHi = [...getArrayAtPath(contentHi, arrayPath)];

  const harmonizedHi = arrEn.map((itemEn, idx) => {
    const existingHi = arrHi[idx];
    if (existingHi) {
      if (typeof existingHi === "object" && typeof itemEn === "object") {
        return { ...createHindiPlaceholder(itemEn), ...existingHi };
      }
      return existingHi;
    }
    return createHindiPlaceholder(itemEn);
  });

  return setArrayAtPath(contentHi, arrayPath, harmonizedHi);
}

/**
 * Scans contentEn and contentHi for any array mismatches and returns a list of paths that have drift.
 */
export function getBilingualArrayDiscrepancies(
  contentEn: any,
  contentHi: any,
  prefix = ""
): { path: string; enCount: number; hiCount: number }[] {
  const discrepancies: { path: string; enCount: number; hiCount: number }[] = [];
  if (!contentEn || typeof contentEn !== "object") return discrepancies;

  for (const key of Object.keys(contentEn)) {
    const currentPath = prefix ? `${prefix}.${key}` : key;
    const valEn = contentEn[key];
    const valHi = contentHi ? contentHi[key] : undefined;

    if (Array.isArray(valEn)) {
      const hiLen = Array.isArray(valHi) ? valHi.length : 0;
      if (valEn.length !== hiLen) {
        discrepancies.push({ path: currentPath, enCount: valEn.length, hiCount: hiLen });
      }
    } else if (valEn && typeof valEn === "object") {
      discrepancies.push(...getBilingualArrayDiscrepancies(valEn, valHi, currentPath));
    }
  }

  return discrepancies;
}


