// Copies the code Pinjam Aman shares with the registry, so both sites match names the same
// way. Run from the repository root after changing registry/js/name-match.js:
//   node tools/sync.mjs
import { copyFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
await copyFile(new URL("registry/js/name-match.js", root), new URL("app/js/name-match.js", root));
await copyFile(new URL("registry/js/i18n.js", root), new URL("app/js/i18n.js", root));
console.log("Copied name-match.js and i18n.js from registry/js/ to app/js/.");
