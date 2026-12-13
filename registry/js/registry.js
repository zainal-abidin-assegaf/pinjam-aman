// Page script for Cek Izin Pindar. It owns the page object, App.page: the page's own
// forms and the assistant's site actions call the same methods.
import { Registry, RULES, SNAPSHOT } from "./registry-core.js";
import { I18n } from "./i18n.js";

const TEXT = {
  en: {
    brandTag: "OJK licence check for online lenders",
    eyebrow: "Open agentic website · registry desk",
    heroTitle: "Is this online lender licensed by OJK?",
    heroLead: "Type the name of a loan app or lender. We check it against OJK's list of licensed online lenders, and warn you when a name only looks like a licensed one.",
    searchLabel: "Lender or app name",
    searchPlaceholder: "e.g. Kredit Pintar, AdaKami Cepat Cair",
    searchButton: "Check licence",
    snapshot: "Checked against {count} licensed lenders in OJK's list as of {date}.",
    licensedTitle: "Licensed: {brand}",
    licensedBody: "{brand} ({company}) is on OJK's list. Fake apps copy real names, so install only from the official store listing or website, and check the company name in the app.",
    similarTitle: "Not on the list, but the name looks like a licensed lender",
    similarBody: "\"{name}\" is not on OJK's list. It looks like {similar}. Illegal lenders often copy licensed names. Treat it as illegal unless OJK (157) confirms it.",
    notListedTitle: "Not on OJK's list",
    notListedBody: "\"{name}\" is not one of the {count} licensed lenders. Treat it as illegal: do not install its app, send your ID or pay any fee. Confirm with OJK on 157.",
    rulesTitle: "What a licensed lender may charge",
    rulesLead: "OJK caps the total daily cost (interest plus fees) as a share of the loan principal:",
    colLoan: "Loan", colTenor: "Tenor", colCap: "Max per day",
    cap0: "Consumer", cap1: "Consumer", cap2: "Productive, micro (≤ Rp50 million)", cap3: "Productive, micro (≤ Rp50 million)", cap4: "Productive, small & medium",
    tenor0: "up to 6 months", tenor1: "over 6 months", tenor2: "up to 6 months", tenor3: "over 6 months", tenor4: "any",
    ruleTotal: "All interest, fees and late fees together may never exceed 100% of the principal.",
    ruleLate: "Late fees have the same daily caps.",
    ruleCamilan: "A licensed app may only use your camera, microphone and location. Asking for contacts, gallery or SMS is a warning sign.",
    rulesSince: "In force since 1 January 2025. Sources below.",
    contactsTitle: "Ask or report to the authorities",
    notOjk: "This site is an independent community tool, not an OJK service. When in doubt, call 157.",
    listTitle: "All licensed online lenders",
    filterLabel: "Filter", filterPlaceholder: "Name or company",
    listCount: "Showing {shown} of {total} · OJK list as of {date}",
    colBrand: "Brand / app", colCompany: "Company",
    assistantTitle: "Ask the registry desk",
    assistantLead: "The registry's AI agent answers from the list and OJK's rules above, in Bahasa Indonesia or English. Other agentic websites can call the same agent.",
    assistantNote: "Your messages and this page's data go to the AI provider you choose in the settings below. Nothing goes to us.",
    devTitle: "For agents and developers",
    devLead: "This desk is a building block. Any open agentic website can call its agent network, which runs in the visitor's own browser, on the visitor's own AI key, after the visitor agrees.",
    devNetwork: "Agent network URL", devManifest: "Manifest", devData: "Plain data (CORS open)", devShared: "Shared with every site",
    devUsedBy: "Used by Pinjam Aman, an assistant that checks loan offers before people borrow.",
    sourcesTitle: "Sources",
    footerNote: "Open source. Not affiliated with OJK. The list changes: always confirm with OJK before you borrow.",
  },
  id: {
    brandTag: "Cek izin OJK untuk pinjaman online",
    eyebrow: "Situs agentik terbuka · meja registri",
    heroTitle: "Apakah pinjol ini berizin OJK?",
    heroLead: "Ketik nama aplikasi atau pemberi pinjaman. Kami mencocokkannya dengan daftar pindar berizin OJK, dan memperingatkan kalau namanya hanya mirip pinjol resmi.",
    searchLabel: "Nama pinjol atau aplikasi",
    searchPlaceholder: "mis. Kredit Pintar, AdaKami Cepat Cair",
    searchButton: "Cek izin",
    snapshot: "Dicocokkan dengan {count} pindar berizin dalam daftar OJK per {date}.",
    licensedTitle: "Berizin: {brand}",
    licensedBody: "{brand} ({company}) ada di daftar OJK. Aplikasi palsu sering meniru nama asli, jadi pasang hanya dari toko aplikasi atau situs resminya, dan cek nama perusahaan di aplikasinya.",
    similarTitle: "Tidak ada di daftar, tapi namanya mirip pinjol resmi",
    similarBody: "\"{name}\" tidak ada di daftar OJK. Namanya mirip {similar}. Pinjol ilegal sering meniru nama yang berizin. Anggap ilegal kecuali OJK (157) memastikan sebaliknya.",
    notListedTitle: "Tidak ada di daftar OJK",
    notListedBody: "\"{name}\" bukan salah satu dari {count} pindar berizin. Anggap ilegal: jangan pasang aplikasinya, jangan kirim KTP, jangan bayar biaya apa pun. Pastikan ke OJK di 157.",
    rulesTitle: "Berapa yang boleh ditagih pindar resmi",
    rulesLead: "OJK membatasi total biaya harian (bunga ditambah biaya lain) sebagai persentase dari pokok pinjaman:",
    colLoan: "Pinjaman", colTenor: "Tenor", colCap: "Maks. per hari",
    cap0: "Konsumtif", cap1: "Konsumtif", cap2: "Produktif, mikro (≤ Rp50 juta)", cap3: "Produktif, mikro (≤ Rp50 juta)", cap4: "Produktif, kecil & menengah",
    tenor0: "sampai 6 bulan", tenor1: "lebih dari 6 bulan", tenor2: "sampai 6 bulan", tenor3: "lebih dari 6 bulan", tenor4: "semua",
    ruleTotal: "Bunga, biaya, dan denda jika dijumlah tidak boleh lebih dari 100% pokok pinjaman.",
    ruleLate: "Denda keterlambatan punya batas harian yang sama.",
    ruleCamilan: "Aplikasi resmi hanya boleh mengakses kamera, mikrofon, dan lokasi (CAMILAN). Minta akses kontak, galeri, atau SMS adalah tanda bahaya.",
    rulesSince: "Berlaku sejak 1 Januari 2025. Sumber di bawah.",
    contactsTitle: "Tanya atau lapor ke pihak berwenang",
    notOjk: "Situs ini alat komunitas independen, bukan layanan OJK. Kalau ragu, telepon 157.",
    listTitle: "Semua pindar berizin",
    filterLabel: "Saring", filterPlaceholder: "Nama atau perusahaan",
    listCount: "Menampilkan {shown} dari {total} · daftar OJK per {date}",
    colBrand: "Merek / aplikasi", colCompany: "Perusahaan",
    assistantTitle: "Tanya meja registri",
    assistantLead: "Agen AI registri menjawab dari daftar dan aturan OJK di atas, dalam Bahasa Indonesia atau Inggris. Situs agentik lain bisa memanggil agen yang sama.",
    assistantNote: "Pesanmu dan data halaman ini dikirim ke penyedia AI yang kamu pilih di pengaturan di bawah. Tidak ada yang dikirim ke kami.",
    devTitle: "Untuk agen dan pengembang",
    devLead: "Meja ini adalah komponen yang bisa dipakai ulang. Situs agentik terbuka mana pun bisa memanggil jaringan agennya, yang berjalan di browser pengunjung, dengan kunci AI milik pengunjung, setelah pengunjung setuju.",
    devNetwork: "URL jaringan agen", devManifest: "Manifest", devData: "Data mentah (CORS terbuka)", devShared: "Dibagikan ke semua situs",
    devUsedBy: "Dipakai oleh Pinjam Aman, asisten yang memeriksa tawaran pinjaman sebelum orang meminjam.",
    sourcesTitle: "Sumber",
    footerNote: "Sumber terbuka. Tidak berafiliasi dengan OJK. Daftar bisa berubah: selalu pastikan ke OJK sebelum meminjam.",
  },
};

/**
 * The registry page: the search form, the rules and the filtered list.
 */
export class RegistryPage {
  /**
   * Find the page's elements and draw the first view.
   *
   * :param doc: The page's document.
   */
  constructor(doc) {
    this.doc = doc;
    this.i18n = new I18n(TEXT, "cek-izin-lang");
    this.lastResult = null;
    this.filter = "";
    this.el = {
      form: doc.getElementById("search-form"),
      name: doc.getElementById("search-name"),
      error: doc.getElementById("search-error"),
      result: doc.getElementById("search-result"),
      snapshot: doc.getElementById("snapshot-line"),
      caps: doc.getElementById("caps-body"),
      contacts: doc.getElementById("contacts"),
      filter: doc.getElementById("list-filter"),
      count: doc.getElementById("list-count"),
      rows: doc.getElementById("lender-rows"),
      sources: doc.getElementById("sources"),
      networkUrl: doc.getElementById("network-url"),
    };
  }

  /**
   * Wire the page's own controls and render everything once.
   */
  start() {
    this.el.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.search(this.el.name.value);
    });
    this.el.filter.addEventListener("input", () => this.filterList(this.el.filter.value));
    for (const button of this.doc.querySelectorAll("[data-lang]")) {
      button.addEventListener("click", () => this.i18n.set(button.dataset.lang));
    }
    this.i18n.onChange(() => this.renderAll());
    this.el.networkUrl.textContent = new URL("cek_izin_pindar", this.doc.baseURI).href;
    this.i18n.apply();
    this.renderAll();
  }

  /**
   * Redraw every part that holds translated or data-driven text.
   */
  renderAll() {
    const t = this.i18n.t.bind(this.i18n);
    this.el.snapshot.textContent = t("snapshot", {count: SNAPSHOT.count, date: SNAPSHOT.asOfLabel});
    this.renderCaps();
    this.renderContacts();
    this.renderSources();
    this.renderList();
    if (this.lastResult) {
      this.renderResult(this.lastResult);
    }
  }

  /**
   * Draw the cost-cap table from RULES.
   */
  renderCaps() {
    const t = this.i18n.t.bind(this.i18n);
    this.el.caps.replaceChildren();
    RULES.dailyCostCaps.forEach((cap, index) => {
      const row = this.doc.createElement("tr");
      for (const text of [t(`cap${index}`), t(`tenor${index}`), `${String(cap.maxPercentPerDay).replace(".", this.i18n.lang === "id" ? "," : ".")}%`]) {
        const cell = this.doc.createElement("td");
        cell.textContent = text;
        row.append(cell);
      }
      this.el.caps.append(row);
    });
  }

  /**
   * Draw the authorities' contacts, with links where they are web addresses.
   */
  renderContacts() {
    this.el.contacts.replaceChildren();
    for (const contact of RULES.contacts) {
      const item = this.doc.createElement("li");
      const label = this.doc.createElement("span");
      label.textContent = contact.name;
      const value = this.doc.createElement(contact.value.startsWith("http") ? "a" : "strong");
      value.textContent = contact.value.replace(/^https:\/\//, "");
      if (contact.value.startsWith("http")) {
        value.href = contact.value;
        value.rel = "noopener";
      }
      item.append(label, value);
      this.el.contacts.append(item);
    }
  }

  /**
   * Draw the list of sources for the data and the rules.
   */
  renderSources() {
    this.el.sources.replaceChildren();
    for (const source of [...SNAPSHOT.sources, ...RULES.sources]) {
      const item = this.doc.createElement("li");
      const link = this.doc.createElement("a");
      link.href = source.url;
      link.rel = "noopener";
      link.textContent = source.label;
      item.append(link);
      this.el.sources.append(item);
    }
  }

  /**
   * Draw the licensed lenders that match the current filter.
   */
  renderList() {
    const listed = Registry.list(this.filter);
    this.el.rows.replaceChildren();
    listed.lenders.forEach((lender, index) => {
      const row = this.doc.createElement("tr");
      for (const text of [String(index + 1), lender.brand, lender.company]) {
        const cell = this.doc.createElement("td");
        cell.textContent = text;
        row.append(cell);
      }
      this.el.rows.append(row);
    });
    this.el.count.textContent = this.i18n.t("listCount", {shown: listed.shown, total: listed.total, date: listed.asOf});
  }

  /**
   * Draw one name check in the result box.
   *
   * :param result: The result of Registry.checkName.
   */
  renderResult(result) {
    const t = this.i18n.t.bind(this.i18n);
    const box = this.el.result;
    box.replaceChildren();
    box.hidden = false;
    box.className = `result result-${result.status}`;
    const title = this.doc.createElement("h2");
    const body = this.doc.createElement("p");
    if (result.status === "licensed") {
      title.textContent = t("licensedTitle", {brand: result.match.brand});
      body.textContent = t("licensedBody", {brand: result.match.brand, company: result.match.company});
    } else if (result.status === "similar_name") {
      title.textContent = t("similarTitle");
      body.textContent = t("similarBody", {name: result.name, similar: result.similarTo.map((lender) => `"${lender.brand}"`).join(", ")});
    } else {
      title.textContent = t("notListedTitle");
      body.textContent = t("notListedBody", {name: result.name, count: SNAPSHOT.count});
    }
    box.append(title, body);
  }

  /**
   * Check a name and show the result on the page. The page's search form calls this.
   *
   * :param name: The lender or app name.
   * :return: The check result, or {ok: false, reason} for a name too short to check.
   */
  search(name) {
    const result = Registry.checkName(name);
    this.el.error.hidden = true;
    if (!result.ok) {
      this.el.error.textContent = result.reason;
      this.el.error.hidden = false;
      return result;
    }
    this.el.name.value = result.name;
    this.lastResult = result;
    this.renderResult(result);
    return result;
  }

  /**
   * Filter the visible list of licensed lenders.
   *
   * :param text: Text to look for in the brand or company name; empty shows all.
   * :return: The listing shown on the page.
   */
  filterList(text) {
    this.filter = String(text || "").trim().slice(0, 60);
    this.el.filter.value = this.filter;
    this.renderList();
    return Registry.list(this.filter);
  }

  /**
   * What the page shows now, as plain data.
   *
   * :return: The snapshot facts, the last check shown and the list filter.
   */
  getState() {
    return {
      list: {count: SNAPSHOT.count, asOf: SNAPSHOT.asOfLabel},
      lastCheckShown: this.lastResult ? structuredClone(this.lastResult) : null,
      listFilter: this.filter,
      pageLanguage: this.i18n.lang,
    };
  }
}

/**
 * Holds the one page object that the page and the assistant share.
 */
export class App {
  static page = null;
}

if (typeof document !== "undefined") {
  App.page = new RegistryPage(document);
  App.page.start();
}
