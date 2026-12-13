// Registers the registry's reads with the agent runtime on this page.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
import { RegistryActions } from "./js/registry-actions.js";

/**
 * Register every site action with the runtime.
 *
 * :param actions: The runtime registry facade with a register(definition) method.
 */
export function registerActions(actions) {
  for (const definition of RegistryActions.definitions()) {
    actions.register(definition);
  }
}
