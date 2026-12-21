import { existsSync } from "node:fs";
import { join } from "node:path";

/** Server-only: true when a file exists in /public (used to hide placeholders and missing downloads). */
export const hasAsset = (publicPath: string) => existsSync(join(process.cwd(), "public", publicPath));
