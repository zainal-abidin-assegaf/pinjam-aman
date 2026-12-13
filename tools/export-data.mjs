// Writes the registry's plain JSON files (data/lenders.json, data/rules.json) from
// registry/js/registry-core.js, so non-agent apps can read the same data.
// Run from the repository root: node tools/export-data.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { Registry, SNAPSHOT } from "../registry/js/registry-core.js";

const out = new URL("../registry/data/", import.meta.url);
await mkdir(out, {recursive: true});
const listing = Registry.list("");
await writeFile(new URL("lenders.json", out), `${JSON.stringify({snapshot: SNAPSHOT, lenders: listing.lenders}, null, 2)}\n`);
await writeFile(new URL("rules.json", out), `${JSON.stringify(Registry.rules(), null, 2)}\n`);
console.log(`Wrote ${listing.lenders.length} lenders and the rules to registry/data/.`);
