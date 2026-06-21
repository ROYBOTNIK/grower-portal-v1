import { copyFileSync, cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const dist = join(root, "dist");
if (existsSync(dist)) rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
copyFileSync(join(root, "index.html"), join(dist, "index.html"));
copyFileSync(join(root, "index.html"), join(dist, "404.html"));
cpSync(join(root, "assets"), join(dist, "assets"), { recursive: true });
if (existsSync(join(root, "public"))) cpSync(join(root, "public"), join(dist, "public"), { recursive: true });
mkdirSync(join(dist, "admin"), { recursive: true });
mkdirSync(join(dist, "grower"), { recursive: true });
cpSync(join(root, "assets"), join(dist, "admin", "assets"), { recursive: true });
cpSync(join(root, "assets"), join(dist, "grower", "assets"), { recursive: true });
if (existsSync(join(root, "public"))) {
  cpSync(join(root, "public"), join(dist, "admin", "public"), { recursive: true });
  cpSync(join(root, "public"), join(dist, "grower", "public"), { recursive: true });
}
console.log("Static build complete: dist/");
