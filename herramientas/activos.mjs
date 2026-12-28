import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

// Una URL estable mientras los bytes sigan iguales, incluso entre despliegues.
const versions = new Map();
export function asset(path) {
  if (!versions.has(path)) {
    const digest = createHash("sha256")
      .update(readFileSync("dist" + path))
      .digest("hex")
      .slice(0, 16);
    versions.set(path, path + "?v=" + digest);
  }
  return versions.get(path);
}
