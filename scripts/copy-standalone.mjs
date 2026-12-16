import { cpSync, existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const standalone = path.join(root, ".next", "standalone");

if (existsSync(standalone)) {
  const staticSrc = path.join(root, ".next", "static");
  if (existsSync(staticSrc)) {
    cpSync(staticSrc, path.join(standalone, ".next", "static"), { recursive: true });
  }
  const publicSrc = path.join(root, "public");
  if (existsSync(publicSrc)) {
    cpSync(publicSrc, path.join(standalone, "public"), { recursive: true });
  }
  console.log("standalone: static и public скопированы");
}