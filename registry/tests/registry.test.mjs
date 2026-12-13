// Checks that the Cek Izin Pindar network, manifest, page actions and bridge work together,
// with the real runtime and a scripted model. No LLM provider is used.
// Run from the repository root: node --test "registry/tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ActionRegistry } from "../runtime/actions.js";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";
import { runAgent } from "../runtime/runner.js";
import { TraceBus } from "../runtime/trace.js";
import { StubDocument } from "./stub_document.mjs";
import { ScriptedModel } from "./scripted_model.mjs";
import { Registry, RULES, SNAPSHOT } from "../js/registry-core.js";

const BASE = "http://localhost:8081";
const NETWORK_NAME = "cek_izin_pindar";

globalThis.document = StubDocument.fromHtml(await readFile(new URL("../index.html", import.meta.url), "utf8"), `${BASE}/`);
for (const selector of ["[data-lang]", "[data-i18n]", "[data-i18n-placeholder]"]) {
  document.provide(selector, []);
}
const { App } = await import("../js/registry.js");
const { registerActions } = await import("../site-actions.js");
const bridge = await import("../bridge/bridge-actions.js");

/**
 * Read the published network and manifest.
 *
 * :return: {config, manifest, network}.
 */
async function load() {
  const config = JSON.parse(await readFile(new URL(`../${NETWORK_NAME}.network.json`, import.meta.url), "utf8"));
  const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));
  return {config, manifest, network: new AgentNetwork(config, NETWORK_NAME)};
}

/**
 * Register the page's actions in a fresh registry.
 *
 * :return: The registry.
 */
async function registry() {
  const actions = new ActionRegistry();
  await registerActions({register: actions.register.bind(actions, {base: BASE, network: NETWORK_NAME})});
  return actions;
}

test("the network is valid and grounded", async () => {
  const loaded = await load();
  assert.deepEqual(validateNetwork(loaded.network).errors, []);
  assert.ok(!/demo_mode|TODO|<[a-z_]+>/.test(JSON.stringify(loaded.config)));
  assert.deepEqual(loaded.manifest.networks[0].sample_queries, loaded.config.metadata.sample_queries);
});

test("the page and the bridge share the same three public reads with every site", async () => {
  const loaded = await load();
  const page = (await registry()).catalog({base: BASE, network: NETWORK_NAME}).map((entry) => entry.name);
  assert.deepEqual(page.sort(), [...loaded.manifest.actions.agentTools].sort());
  const shared = [];
  await bridge.registerActions({register: (definition) => shared.push(definition)});
  assert.deepEqual(shared.map((definition) => definition.name).sort(), page.sort());
  for (const definition of shared) {
    assert.equal(definition.effect, "read");
    assert.deepEqual(definition.callerOrigins, ["*"]);
  }
});

test("the agent checks a lookalike name through its tool", async () => {
  const loaded = await load();
  const actions = await registry();
  const model = new ScriptedModel([
    {tool: "website_check_lender_name", arguments: {name: "AdaKami Cepat Cair"}},
    {text: "Not on the list."},
  ]);
  await runAgent({
    network: loaded.network, manifest: loaded.manifest, actions: actions, baseOrigin: BASE,
    displayOrigin: new URL(BASE).host, trace: new TraceBus(), isTop: true,
    frontMan: loaded.network.findFrontMan(), history: [], llm: model,
  }, "registry_desk", "Is AdaKami Cepat Cair legit?", null, []);
  const [receipt] = model.toolResults(1);
  assert.equal(receipt.result.status, "similar_name");
  assert.equal(receipt.result.similarTo[0].brand, "AdaKami");
});

test("names are matched exactly, by company, as lookalikes or not at all", () => {
  assert.equal(SNAPSHOT.count, 94);
  assert.equal(Registry.checkName("kredit pintar").status, "licensed");
  assert.equal(Registry.checkName("PT Julo Teknologi Finansial").status, "licensed");
  assert.equal(Registry.checkName("Rupiah Cepet").status, "similar_name");
  assert.equal(Registry.checkName("Dana Kilat 88").status, "not_listed");
  assert.equal(Registry.checkName("ab").ok, false);
});

test("the page's search shows the result, and the plain JSON matches the code", async () => {
  const result = App.page.search("Easycash");
  assert.equal(result.status, "licensed");
  assert.equal(document.getElementById("search-result").hidden, false);
  const lenders = JSON.parse(await readFile(new URL("../data/lenders.json", import.meta.url), "utf8"));
  assert.equal(lenders.lenders.length, SNAPSHOT.count);
  const rules = JSON.parse(await readFile(new URL("../data/rules.json", import.meta.url), "utf8"));
  assert.deepEqual(rules.dailyCostCaps, RULES.dailyCostCaps);
});
