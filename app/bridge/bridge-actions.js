// The reads Pinjam Aman shares with other agent sites, through its action bridge.
// When another site's assistant calls Pinjam Aman, the bridge loads this file in a hidden
// frame on this site's origin, which has no page. Both reads run fixed public rules on the
// text and numbers in the request and return nothing personal, so every site may call them.
import { PinjamActions } from "../js/pinjam-actions.js";

/**
 * Every site on the web: these reads use only public rules and the caller's own input.
 */
const EVERY_SITE = ["*"];

/**
 * Register the shared reads.
 *
 * :param actions: The runtime registry facade with a register(definition) method.
 */
export function registerActions(actions) {
  for (const definition of PinjamActions.definitions({availability: "bridge", callerOrigins: EVERY_SITE})) {
    actions.register(definition);
  }
}
