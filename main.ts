// CIPHER CROSS — make.fun entrypoint (program/v1, game harness).
// Copies the static game and its screenshots to the output directory and
// writes the dossier with the kit's own builder. Node 22, stdlib only.
import { buildDossier } from "./vendor/makefun-game.ts";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

fs.mkdirSync(out, { recursive: true });
for (const name of ["game", "screenshots"]) {
  fs.cpSync(path.join(here, name), path.join(out, name), { recursive: true });
}
const dossier = buildDossier(here, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
fs.writeFileSync(path.join(out, "dossier.json"), dossier);
console.log("handed in");
