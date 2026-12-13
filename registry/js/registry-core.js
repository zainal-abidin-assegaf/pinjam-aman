// Cek Izin Pindar: the registry's data and rules, with no page code.
// The page, the site actions, the bridge (for other agent sites) and the tests all use
// this one module, so every caller gets the same answer.
import { LENDERS } from "./lenders.js";
import { NameMatcher } from "./name-match.js";

/**
 * Where the list comes from and how fresh it is.
 */
export const SNAPSHOT = Object.freeze({
  count: LENDERS.length,
  asOf: "2026-08-31",
  asOfLabel: "31 Aug 2026",
  checkedOn: "2026-12-12",
  note: "OJK's list of licensed online lenders (LPBBTI / pindar) as of 31 Aug 2026. The same 94 names appear in reports of the list as of 1 Dec 2026. OJK updates the list; always confirm with OJK (call 157) before borrowing.",
  sources: [
    {label: "OJK: fintech lending directory (official, always current)", url: "https://ojk.go.id/id/kanal/iknb/data-dan-statistik/direktori/fintech/Default.aspx"},
    {label: "Infobank News: 94 pindar licensed by OJK, Aug 2026 data", url: "https://infobanknews.com/hindari-pinjol-ilegal-ini-daftar-94-pindar-yang-resmi-berizin-ojk-september-2026"},
    {label: "Metro TV News: 94 licensed pindar as of Dec 2026", url: "https://www.metrotvnews.com/read/kpLCvJmj-daftar-94-pinjol-resmi-berizin-ojk-per-desember-2026"},
  ],
});

/**
 * OJK's limits on what a licensed online lender may charge and do, with their sources.
 * Percentages are per calendar day of the loan's principal (nilai pendanaan).
 */
export const RULES = Object.freeze({
  effectiveSince: "2025-01-01",
  dailyCostCaps: [
    {loanType: "consumptive", tenor: "up to 6 months", maxPercentPerDay: 0.3},
    {loanType: "consumptive", tenor: "over 6 months", maxPercentPerDay: 0.2},
    {loanType: "productive, micro and ultra-micro (up to Rp50 million)", tenor: "up to 6 months", maxPercentPerDay: 0.275},
    {loanType: "productive, micro and ultra-micro (up to Rp50 million)", tenor: "over 6 months", maxPercentPerDay: 0.1},
    {loanType: "productive, small and medium (over Rp50 million)", tenor: "any", maxPercentPerDay: 0.1},
  ],
  dailyCostCapsMeaning: "The cap covers the lender's whole 'economic benefit': interest plus admin, platform and other fees, per day of the principal.",
  lateFeeCaps: "Late fees have the same daily caps as above.",
  totalCap: "Interest, fees and late fees together may never exceed 100% of the principal. Example: on a Rp4,000,000 loan, all charges together stop at Rp4,000,000.",
  phoneAccess: "A licensed lender's app may only access the camera, microphone and location (often remembered as 'CAMILAN'). An app that asks for contacts, gallery or SMS is a warning sign.",
  howToCheck: "Licensed lenders are listed by OJK. Call 157 or WhatsApp 081-157-157-157 to confirm a name. An offer from an unlisted lender should be treated as illegal.",
  contacts: [
    {name: "OJK consumer service (phone)", value: "157"},
    {name: "OJK WhatsApp", value: "081-157-157-157"},
    {name: "OJK email", value: "konsumen@ojk.go.id"},
    {name: "OJK complaints portal", value: "https://kontak157.ojk.go.id"},
    {name: "Indonesia Anti-Scam Centre (if you already sent money)", value: "https://iasc.ojk.go.id"},
    {name: "Komdigi: report an illegal app, link or content", value: "https://aduankonten.id"},
  ],
  sources: [
    {label: "OJK press release SP 76/OJK/GKPB/V/2025: interest caps for online loans", url: "https://ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Pages/OJK-Pengaturan-Bunga-Pinjaman-Daring-untuk-Lindungi-Konsumen.aspx"},
    {label: "Suara.com, Nov 2026: late fee caps and the 100% total cap", url: "https://www.suara.com/lifestyle/2026/11/24/071500/batas-maksimal-denda-keterlambatan-pinjol-resmi-ojk-2026"},
    {label: "Detik, 2025: how to report illegal online loans to OJK and Komdigi", url: "https://finance.detik.com/fintech/d-7996942/pusing-diganggu-pinjol-ilegal-begini-cara-lapornya-ke-ojk-dan-komdigi"},
  ],
});

/**
 * The registry's answers, from its own list.
 */
export class Registry {
  /**
   * Check one lender or app name against the licensed list.
   *
   * :param name: The name the visitor saw, such as an app name or a company name.
   * :return: The NameMatcher result.
   */
  static checkName(name) {
    return NameMatcher.check(name, LENDERS, SNAPSHOT);
  }

  /**
   * List licensed lenders, optionally only those whose names contain some text.
   *
   * :param filter: Optional text to look for in the brand or company name.
   * :return: The snapshot facts and the matching lenders.
   */
  static list(filter) {
    const wanted = String(filter || "").trim().toLowerCase();
    const lenders = LENDERS.filter((lender) => !wanted || `${lender.brand} ${lender.company}`.toLowerCase().includes(wanted));
    return {
      ok: true,
      filter: wanted,
      total: SNAPSHOT.count,
      shown: lenders.length,
      asOf: SNAPSHOT.asOfLabel,
      lenders: lenders.map((lender) => ({brand: lender.brand, company: lender.company})),
    };
  }

  /**
   * OJK's limits, contacts and sources, with the list's date.
   *
   * :return: A copy of the rules and the snapshot facts.
   */
  static rules() {
    return {
      ok: true,
      ...structuredClone(RULES),
      list: {count: SNAPSHOT.count, asOf: SNAPSHOT.asOfLabel, sources: structuredClone(SNAPSHOT.sources)},
    };
  }
}
