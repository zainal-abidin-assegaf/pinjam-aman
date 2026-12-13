// Matches a lender or app name against a list of licensed lenders. It has no data of its
// own, so the registry (with its list) and other sites (with the registry's lenders.json)
// get the same answer. Pinjam Aman keeps a copy in app/js/name-match.js; tools/sync.mjs
// copies it there and the tests check that the copies are the same.

/**
 * Name matching against a list of licensed lenders.
 */
export class NameMatcher {
  /**
   * Words that do not tell lenders apart, removed before comparing names.
   */
  static FILLER = /\b(pt|tbk|persero|indonesia|app|aplikasi|apk|pinjol|pindar|official|resmi)\b/g;

  /**
   * Shorten a name to letters and digits, for comparing.
   *
   * :param text: A brand or company name, as typed.
   * :return: The compact form, such as "kreditpintar".
   */
  static compact(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(NameMatcher.FILLER, " ").replace(/\s+/g, "");
  }

  /**
   * How alike two compact names are, from 0 to 1 (1 minus the edit distance share).
   *
   * :param a: A compact name.
   * :param b: Another compact name.
   * :return: The similarity.
   */
  static similarity(a, b) {
    if (!a.length || !b.length) {
      return 0;
    }
    let previous = Array.from({length: b.length + 1}, (unused, index) => index);
    for (let i = 1; i <= a.length; i += 1) {
      const current = [i];
      for (let j = 1; j <= b.length; j += 1) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      }
      previous = current;
    }
    return 1 - previous[b.length] / Math.max(a.length, b.length);
  }

  /**
   * Check one lender or app name against the licensed list.
   *
   * :param name: The name the visitor saw, such as an app name or a company name.
   * :param lenders: The licensed lenders, each {brand, company}.
   * :param snapshot: The list's facts: count, asOfLabel and note.
   * :return: {ok: true, status, ...} where status is "licensed", "similar_name" or
   *   "not_listed"; or {ok: false, reason} for a name too short to check.
   */
  static check(name, lenders, snapshot) {
    const typed = String(name || "").trim().slice(0, 80);
    const query = NameMatcher.compact(typed);
    if (query.length < 3) {
      return {ok: false, field: "name", reason: "Type at least 3 letters of the lender's or app's name."};
    }
    const listedAs = `${snapshot.count} licensed lenders in OJK's list as of ${snapshot.asOfLabel}`;
    const exact = lenders.find((lender) => NameMatcher.compact(lender.brand) === query || NameMatcher.compact(lender.company) === query);
    if (exact) {
      return {
        ok: true,
        name: typed,
        status: "licensed",
        match: {brand: exact.brand, company: exact.company},
        meaning: `"${exact.brand}" (${exact.company}) is one of the ${listedAs}. Before you borrow, check that the app or website really belongs to this company: fake apps copy real names.`,
        listCount: snapshot.count,
        listDate: snapshot.asOfLabel,
        checkedAgainst: snapshot.note,
      };
    }
    const similar = [];
    for (const lender of lenders) {
      const brand = NameMatcher.compact(lender.brand);
      const company = NameMatcher.compact(lender.company);
      const firstWord = NameMatcher.compact(lender.brand.split(/\s+/)[0]);
      const contains = (brand.length >= 4 && (query.includes(brand) || (query.length >= 5 && brand.includes(query))))
        || (firstWord.length >= 3 && firstWord !== brand && firstWord === query);
      const score = Math.max(NameMatcher.similarity(query, brand), NameMatcher.similarity(query, company));
      if (contains || score >= 0.72) {
        similar.push({brand: lender.brand, company: lender.company, likeness: contains ? 1 : Math.round(score * 100) / 100});
      }
    }
    similar.sort((a, b) => b.likeness - a.likeness);
    if (similar.length) {
      const top = similar.slice(0, 3);
      return {
        ok: true,
        name: typed,
        status: "similar_name",
        similarTo: top,
        meaning: `"${typed}" is not on the list of ${listedAs}, but it looks like ${top.map((lender) => `"${lender.brand}"`).join(", ")}. Illegal lenders often copy the names of licensed ones. Only trust the exact name, from the official app store listing or website, and confirm with OJK (157).`,
        listCount: snapshot.count,
        listDate: snapshot.asOfLabel,
        checkedAgainst: snapshot.note,
      };
    }
    return {
      ok: true,
      name: typed,
      status: "not_listed",
      meaning: `"${typed}" is not on the list of ${listedAs}. Treat it as an illegal lender unless OJK (157) confirms otherwise. Do not install its app, send documents or pay any fee.`,
      listCount: snapshot.count,
      listDate: snapshot.asOfLabel,
      checkedAgainst: snapshot.note,
    };
  }
}
