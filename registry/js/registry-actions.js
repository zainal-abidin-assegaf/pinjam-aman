// The registry's three reads, as action definitions. The page (site-actions.js) and the
// bridge that other agent sites load (bridge/bridge-actions.js) register the same reads,
// so the network's instructions fit both. They read only public data and change nothing.
import { Registry } from "./registry-core.js";

/**
 * Builds the registry's read actions.
 */
export class RegistryActions {
  /**
   * All three read actions.
   *
   * :param extra: Fields to add to each definition, such as availability and callerOrigins
   *   for the bridge.
   * :return: The action definitions.
   */
  static definitions(extra = {}) {
    return [
      {
        name: "check_lender_name",
        description: "Check one lender, loan app or company name against OJK's list of licensed online lenders (pindar). Returns status licensed, similar_name (not listed, but looks like a licensed name: a common trick of illegal lenders) or not_listed, with the list's date. Call it once per name the visitor or the request mentions. Changes nothing.",
        effect: "read",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["name"],
          properties: {
            name: {type: "string", minLength: 1, maxLength: 80, description: "The name exactly as the visitor saw it, such as an app name or a PT company name."},
          },
        },
        execute: (args) => Registry.checkName(args.name),
        ...extra,
      },
      {
        name: "list_licensed_lenders",
        description: "List licensed online lenders (brand and company), optionally only names containing some text. Use it when asked which lenders are licensed or for names with a word in them. Changes nothing.",
        effect: "read",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {
            contains: {type: "string", maxLength: 60, description: "Optional text to look for in the brand or company name. Leave out to list all."},
          },
        },
        execute: (args) => Registry.list(args.contains),
        ...extra,
      },
      {
        name: "get_lending_rules",
        description: "Read OJK's rules for licensed online lenders: daily cost caps by loan type and tenor, late fees, the 100% total cap, which phone permissions an app may ask for, the authorities' contacts and the sources. Call it before answering about limits, fees, permissions or where to report. Changes nothing.",
        effect: "read",
        inputSchema: {type: "object", additionalProperties: false, properties: {}},
        execute: () => Registry.rules(),
        ...extra,
      },
    ];
  }
}
