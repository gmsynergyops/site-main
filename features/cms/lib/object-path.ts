export function getByPath(obj: any, path: string, defaultValue: any = ""): any {
  if (!obj || !path) return defaultValue;
  const keys = path.split(".");
  let current = obj;

  for (const key of keys) {
    if (current === undefined || current === null) return defaultValue;
    current = current[key];
  }

  return current !== undefined ? current : defaultValue;
}

export function setByPath(obj: any, path: string, value: any): void {
  if (!obj || !path) return;
  const keys = path.split(".");
  let current = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!(key in current) || typeof current[key] !== "object" || current[key] === null) {
      // Determine if next key is numeric (array index)
      const nextKey = keys[i + 1];
      current[key] = /^\d+$/.test(nextKey) ? [] : {};
    }
    current = current[key];
  }

  current[keys[keys.length - 1]] = value;
}

export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}
