// The reads this registry shares with other agent sites, through its action bridge.
// When another site's assistant calls this registry, the bridge loads this file in a
// hidden frame on this site's origin. All three reads return only public data (OJK's
// list and rules, as the page shows them), so every site may call them.
import { RegistryActions } from "../js/registry-actions.js";

/**
 * Every site on the web: these reads return only what the public page shows.
 */
const EVERY_SITE = ["*"];

/**
 * Register the shared reads.
 *
 * :param actions: The runtime registry facade with a register(definition) method.
 */
export function registerActions(actions) {
  for (const definition of RegistryActions.definitions({availability: "bridge", callerOrigins: EVERY_SITE})) {
    actions.register(definition);
  }
}
