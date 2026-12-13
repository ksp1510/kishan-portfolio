// Lets Node resolve the app's "@/..." imports (as tsconfig does) when the clip generator runs.
import { pathToFileURL } from "node:url";
import path from "node:path";
const src = path.resolve(import.meta.dirname, "../../src");
export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) {
    return next(pathToFileURL(path.join(src, specifier.slice(2) + ".ts")).href, context);
  }
  return next(specifier, context);
}
