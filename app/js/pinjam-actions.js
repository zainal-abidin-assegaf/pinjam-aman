// Pinjam Aman's pure reads, as action definitions. The page (site-actions.js) and the
// bridge that other agent sites load (bridge/bridge-actions.js) register the same reads,
// so the network's instructions fit both. They read public rules and change nothing.
import { Checks } from "./checks.js";
import { RegistryClient } from "./registry-client.js";

/**
 * Builds the reads that need no page.
 */
export class PinjamActions {
  /**
   * The argument schema of a loan's numbers, shared by the cost read and the form write.
   */
  static LOAN_FIELDS = {
    principal: {type: "integer", minimum: 1, maximum: 10000000000, description: "Loan amount in the offer, in whole rupiah (Rp1,5 juta = 1500000)."},
    received: {type: "integer", minimum: 1, maximum: 10000000000, description: "Rupiah the borrower actually receives after deductions. Leave out if not stated."},
    totalRepay: {type: "integer", minimum: 1, maximum: 20000000000, description: "Everything the borrower must pay back in total, in rupiah. Multiply instalments by their number."},
    tenorDays: {type: "integer", minimum: 1, maximum: 5000, description: "Loan length in days (1 week = 7, 1 month = 30)."},
    loanType: {type: "string", enum: ["consumptive", "productive"], description: "consumptive for personal needs, productive for a business. Default consumptive."},
  };

  /**
   * The scan and cost reads.
   *
   * :param extra: Fields to add to each definition, such as availability and callerOrigins
   *   for the bridge.
   * :return: The action definitions.
   */
  static definitions(extra = {}) {
    return [
      {
        name: "scan_offer_message",
        description: "Scan a loan offer's text (SMS, WhatsApp, ad) for scam and illegal-lender signs with fixed rules: upfront fees, contact or gallery access, OTP or PIN requests, app links, no-check promises, pressure, ID photos by chat, threats. Returns each sign with the words that triggered it, in English (en) and Indonesian (idn). Changes nothing.",
        effect: "read",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["message"],
          properties: {
            message: {type: "string", minLength: 1, maxLength: 4000, description: "The offer's text exactly as received. Remove ID numbers, PINs and OTP codes first."},
          },
        },
        execute: (args) => Checks.scanOffer(args.message),
        ...extra,
      },
      {
        name: "calculate_loan_cost",
        description: "Work out a loan's true cost (all interest and fees, including fees cut before payout) and compare it with OJK's daily and total caps, read live from the Cek Izin Pindar registry. Call it whenever the visitor gives loan numbers; never do the arithmetic yourself. Changes nothing.",
        effect: "read",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["principal", "totalRepay", "tenorDays"],
          properties: {...PinjamActions.LOAN_FIELDS},
        },
        execute: PinjamActions.cost,
        ...extra,
      },
    ];
  }

  /**
   * Read OJK's caps from the registry, then compare the loan with them.
   *
   * :param args: The validated loan numbers.
   * :return: A promise of the cost result.
   */
  static async cost(args) {
    let rules = null;
    try {
      rules = await RegistryClient.rules();
    } catch (error) {
      return {ok: false, reason: "OJK's caps could not be read from the Cek Izin Pindar registry. Try again later, or ask OJK on 157."};
    }
    return Checks.loanCost(args, rules);
  }
}
