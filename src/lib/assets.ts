import { existsSync } from "node:fs";
import { join } from "node:path";

/** True when a file exists in /public (checked at build time, server only). */
export const hasAsset = (publicPath: string) => existsSync(join(process.cwd(), "public", publicPath));
