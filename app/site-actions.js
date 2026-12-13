// Registers Pinjam Aman's operations with the agent runtime on this page.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
import { App } from "./js/app.js";
import { PinjamActions } from "./js/pinjam-actions.js";

/**
 * Wraps the page's own operations as actions. The page's form and the assistant run the
 * same code, so both follow one set of rules.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    for (const definition of PinjamActions.definitions()) {
      actions.register(definition);
    }
    actions.register(SiteActions.fillCheckFormAction());
    actions.register(SiteActions.readPageAction());
    actions.register(SiteActions.helpAction());
  }

  /**
   * The write that fills the page's form and shows the report.
   *
   * :return: The action definition.
   */
  static fillCheckFormAction() {
    return {
      name: "fill_check_form",
      description: "Call it only when the visitor asks you to check an offer, or gives an offer to check. Fills this page's check form with what the visitor gave and runs the page's own check, which shows the report on the page: verdict, OJK licence (from the registry's data), scam signs and cost vs OJK's cap. Replaces the form's previous values. Returns the report, or ok false with a reason and nothing changed.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          message: {type: "string", maxLength: 4000, description: "The offer's text as received, without ID numbers, PINs or OTP codes. Leave out if none."},
          lender: {type: "string", maxLength: 80, description: "The lender or app name as written in the offer. Leave out if none."},
          ...PinjamActions.LOAN_FIELDS,
        },
      },
      execute: (args) => App.page.fillAndCheck(args),
    };
  }

  /**
   * The read of what the page shows.
   *
   * :return: The action definition.
   */
  static readPageAction() {
    return {
      name: "get_page_state",
      description: "Read this page's check form and the report it shows now, including a report the visitor made with the page's own form. Call it when the visitor asks about \"my report\" or what the page shows. Changes nothing.",
      effect: "read",
      inputSchema: {type: "object", additionalProperties: false, properties: {}},
      execute: () => App.page.getState(),
    };
  }

  /**
   * The read of what to do next.
   *
   * :return: The action definition.
   */
  static helpAction() {
    return {
      name: "get_help",
      description: "Read the steps to take and the authorities' contacts (OJK, Komdigi, anti-scam centre, police), with this site's and the registry's links. situation \"before\" is for someone about to borrow; \"victim\" is for someone already borrowing from, harassed by or scammed by an illegal lender. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["situation"],
        properties: {
          situation: {type: "string", enum: ["before", "victim"], description: "before: about to borrow. victim: already caught, harassed or scammed."},
        },
      },
      execute: (args) => App.page.help(args.situation),
    };
  }
}

export const registerActions = SiteActions.registerActions;
