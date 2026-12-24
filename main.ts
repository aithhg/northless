// NORTHLESS packaging entry: copies game/ + screenshots/ into the output
// directory and writes dossier.json via the vendor kit's buildDossier.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = import.meta.dir;
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
for (const extra of ["README.md", "LICENSE", "shots.json"]) {
  const src = join(root, extra);
  if (existsSync(src)) cpSync(src, join(out, extra));
}

// buildDossier reads game/ + screenshots/ under root and returns the
// dossier bytes (schema makefun/dossier/v1, cover = first screenshot).
const dossier = await buildDossier(root, { text_max_bytes: 1048576 });
writeFileSync(join(out, "dossier.json"), dossier);

console.log(
  `NORTHLESS packaged to ${out} (dossier.json ${dossier.length} bytes)`);
