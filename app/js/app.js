// Page script for Pinjam Aman. It owns the page object, App.page: the page's own form and
// the assistant's site actions call the same methods, so both follow one set of rules.
import { Checks } from "./checks.js";
import { RegistryClient } from "./registry-client.js";
import { I18n } from "./i18n.js";

/**
 * What to do, for people about to borrow and for people already caught by an illegal
 * lender. The agents read these through website_get_help; the page shows them too.
 */
export const HELP = Object.freeze({
  before: {
    en: [
      "Check the lender's exact name on OJK's list (Cek Izin Pindar, or call 157).",
      "Never pay any fee before the money reaches you. Licensed lenders deduct fees from the loan.",
      "Install loan apps only from the official app store, and check that the developer is the licensed company.",
      "Never share an OTP code, PIN or password. Send ID photos only inside a licensed lender's own app.",
      "Compare what you receive with what you must pay back, and borrow only what you can repay.",
    ],
    id: [
      "Cek nama persis pemberi pinjaman di daftar OJK (Cek Izin Pindar, atau telepon 157).",
      "Jangan pernah bayar biaya apa pun sebelum uangnya sampai. Pindar resmi memotong biaya dari pinjaman.",
      "Pasang aplikasi pinjaman hanya dari toko aplikasi resmi, dan cek pengembangnya adalah perusahaan berizin.",
      "Jangan pernah bagikan kode OTP, PIN, atau kata sandi. Kirim foto KTP hanya di dalam aplikasi resmi pindar berizin.",
      "Bandingkan uang yang kamu terima dengan total yang harus dibayar, dan pinjam hanya yang sanggup kamu bayar.",
    ],
  },
  victim: {
    en: [
      "You are not alone, and harassment is illegal. Do not take a new loan to pay the old one.",
      "Keep evidence: screenshots of messages and threats, phone numbers, the app's name and link, and any transfer receipts.",
      "Report the illegal lender to OJK: call 157, WhatsApp 081-157-157-157, or kontak157.ojk.go.id. OJK's Satgas PASTI shuts illegal lenders down.",
      "Report the app or link to Komdigi at aduankonten.id so it gets blocked.",
      "If threats continue or your data is spread, report it to the police with your evidence. In danger, call 110 or 112.",
      "If you sent money to a scammer, tell your bank at once and report it to the Indonesia Anti-Scam Centre (iasc.ojk.go.id).",
      "Uninstall the app, remove its phone permissions, change your passwords, and warn your contacts not to pay anyone on your behalf.",
    ],
    id: [
      "Kamu tidak sendirian, dan teror penagihan itu melanggar hukum. Jangan ambil pinjaman baru untuk menutup yang lama.",
      "Simpan bukti: tangkapan layar pesan dan ancaman, nomor telepon, nama dan link aplikasi, serta bukti transfer.",
      "Laporkan pinjol ilegal ke OJK: telepon 157, WhatsApp 081-157-157-157, atau kontak157.ojk.go.id. Satgas PASTI OJK menutup pinjol ilegal.",
      "Laporkan aplikasi atau link-nya ke Komdigi di aduankonten.id supaya diblokir.",
      "Kalau ancaman berlanjut atau datamu disebar, laporkan ke polisi dengan buktimu. Dalam bahaya, telepon 110 atau 112.",
      "Kalau sudah transfer uang ke penipu, segera hubungi bankmu dan laporkan ke Indonesia Anti-Scam Centre (iasc.ojk.go.id).",
      "Hapus aplikasinya, cabut izin aksesnya, ganti kata sandi, dan minta kontakmu tidak membayar siapa pun atas namamu.",
    ],
  },
});

/**
 * A made-up offer, with the tricks illegal lenders really use, for "Try an example".
 */
export const EXAMPLE = Object.freeze({
  message: "Selamat! Anda dapat pinjaman Rp1.000.000 dari DanaKilat88, pasti cair tanpa BI checking. Transfer biaya admin Rp150.000 dulu sebelum dana dicairkan. Download aplikasi di bit.ly/danakilat88 lalu izinkan akses kontak. Bayar Rp1.300.000 dalam 14 hari. Promo hari ini saja!",
  lender: "DanaKilat88",
  principal: 1000000,
  received: 850000,
  totalRepay: 1300000,
  tenorDays: 14,
  loanType: "consumptive",
});

const TEXT = {
  en: {
    brandTag: "Check a loan offer before you borrow",
    eyebrow: "Open agentic website · consumer protection",
    heroTitle: "Got a loan offer? Check it before you borrow.",
    heroLead: "Paste the message you received. A network of AI agents checks the lender's OJK licence on a separate registry website, looks for scam signs, and works out what the loan really costs.",
    ctaChat: "Ask the assistant", ctaForm: "Use the form",
    stat1: "complaints about illegal online loans to OJK, Jan–Sep 2026",
    stat2: "illegal lenders shut down by Satgas PASTI in the same months",
    stat3: "lenders are licensed. Everyone else is illegal.",
    statSource: "Source: Bisnis.com, 6 Oct 2026",
    formTitle: "Check an offer",
    fMessage: "The offer's message (SMS, WhatsApp, ad)", fMessageHint: "Paste the message here",
    fLender: "Lender or app name", fLenderHint: "e.g. DanaKilat88",
    fCostTitle: "Loan numbers (optional, for the cost check)",
    fPrincipal: "Loan amount (Rp)", fReceived: "Money you actually receive (Rp)", fRepay: "Total you must pay back (Rp)", fTenor: "Length (days)",
    fType: "Loan type", fTypeC: "Personal / consumer", fTypeP: "Business / productive",
    fSubmit: "Check this offer", fExample: "Try an example", fClear: "Clear",
    needSomething: "Paste the message, type the lender's name, or fill in the loan numbers.",
    reportTitle: "Report", reportEmpty: "Fill in the form, or ask the assistant below. The report appears here.",
    rLicence: "Licence (from Cek Izin Pindar)", rSigns: "Scam signs in the message", rCost: "True cost vs OJK's cap", rNext: "What to do now",
    vDanger: "Danger: do not borrow here", vCaution: "Caution: check before you continue", vNone: "No red flags found (that is not a guarantee)",
    licOk: "{brand} ({company}) is on OJK's list as of {date}. Fake apps copy real names: install only from the official store.",
    licSimilar: "\"{name}\" is NOT on OJK's list. It only looks like {similar}. Illegal lenders copy licensed names.",
    licNo: "\"{name}\" is NOT one of the {count} licensed lenders (OJK list as of {date}). Treat it as illegal.",
    licSkip: "No lender name given, so the licence was not checked.",
    licFail: "The registry could not be reached, so the licence was not checked. Call OJK on 157.",
    signsNone: "No warning signs found by our rules. Rules cannot catch everything.",
    signsSkip: "No message given.",
    costSkip: "Add the loan amount, the total to pay back and the length to check the cost.",
    costLine: "You receive {received} and pay back {totalRepay} after {days} days: a cost of {totalCost} ({pct}% of the loan), or {perDay}% per day.",
    costCap: "OJK's cap for this loan is {cap}% per day: a licensed lender may charge at most {max} in total.",
    costOver: "This is above OJK's cap by {over}. A licensed lender may not charge this.",
    costOk: "This is within OJK's cap.",
    costOverTotal: "The charges are more than the loan itself, which OJK never allows.",
    nextDanger1: "Do not install the app, send your ID or pay any fee.",
    nextDanger2: "Report the offer to OJK: call 157 or WhatsApp 081-157-157-157.",
    nextCaution1: "Confirm the lender's licence with OJK (157) before you continue.",
    nextCaution2: "Never pay a fee first, and never share an OTP or PIN.",
    nextOk1: "Install only from the official app store and check the company name in the app.",
    nextOk2: "Read the agreement and borrow only what you can repay.",
    nextCostOver: "The price breaks OJK's cap: do not sign, and report it to OJK.",
    helpTitle: "Already caught by an illegal lender?",
    contactsTitle: "Where to ask or report",
    contactsFrom: "Contacts and OJK's rules come live from the Cek Izin Pindar registry.",
    contactsFail: "The registry could not be reached. Call OJK on 157.",
    registryLink: "Open the Cek Izin Pindar registry",
    assistantTitle: "Ask Pinjam Aman",
    assistantLead: "Paste an offer or describe your situation, in Bahasa Indonesia or English. The assistant asks the Cek Izin Pindar registry (after you agree on a card), checks the message and the numbers with this page's own code, and fills in the report above. If an illegal lender is already harassing you, it helps you with the next steps.",
    assistantNote: "Your messages and this page's data go to the AI provider you choose in the settings below, and the registry's agent runs in your browser too. Nothing goes to us. Do not paste your ID number, PIN or OTP.",
    howTitle: "How the agents work together",
    how1t: "Pinjam Aman agent", how1: "reads your message with this page's own scam rules and cost calculator, and fills in the report.",
    how2t: "Victim support agent", how2: "takes over when someone is already being harassed, with steps and contacts.",
    how3t: "Cek Izin Pindar agent (another website)", how3: "answers whether a lender is licensed. It runs in your browser after you agree on a consent card. Any other agentic website can call it too.",
    howKeys: "Everything runs in your browser, on the AI provider and key you choose. The networks are public JSON files, listed in agent-manifest.json.",
    footerNote: "Pinjam Aman is an independent, open-source community tool. It is not OJK and does not lend money. Scam signs are found by fixed rules and cannot catch everything: when in doubt, call OJK on 157.",
  },
  id: {
    brandTag: "Cek tawaran pinjaman sebelum meminjam",
    eyebrow: "Situs agentik terbuka · perlindungan konsumen",
    heroTitle: "Dapat tawaran pinjaman? Cek dulu sebelum meminjam.",
    heroLead: "Tempel pesan yang kamu terima. Jaringan agen AI mengecek izin OJK pemberi pinjaman di situs registri terpisah, mencari tanda penipuan, dan menghitung biaya pinjaman yang sebenarnya.",
    ctaChat: "Tanya asisten", ctaForm: "Pakai formulir",
    stat1: "pengaduan pinjol ilegal ke OJK, Jan–Sep 2026",
    stat2: "pinjol ilegal ditutup Satgas PASTI di bulan yang sama",
    stat3: "pindar yang berizin. Selain itu ilegal.",
    statSource: "Sumber: Bisnis.com, 6 Okt 2026",
    formTitle: "Cek tawaran",
    fMessage: "Pesan tawarannya (SMS, WhatsApp, iklan)", fMessageHint: "Tempel pesannya di sini",
    fLender: "Nama pinjol atau aplikasi", fLenderHint: "mis. DanaKilat88",
    fCostTitle: "Angka pinjaman (opsional, untuk cek biaya)",
    fPrincipal: "Jumlah pinjaman (Rp)", fReceived: "Uang yang benar-benar diterima (Rp)", fRepay: "Total yang harus dibayar (Rp)", fTenor: "Lama (hari)",
    fType: "Jenis pinjaman", fTypeC: "Pribadi / konsumtif", fTypeP: "Usaha / produktif",
    fSubmit: "Cek tawaran ini", fExample: "Coba contoh", fClear: "Hapus",
    needSomething: "Tempel pesannya, ketik nama pinjolnya, atau isi angka pinjamannya.",
    reportTitle: "Laporan", reportEmpty: "Isi formulir, atau tanya asisten di bawah. Laporannya muncul di sini.",
    rLicence: "Izin (dari Cek Izin Pindar)", rSigns: "Tanda penipuan dalam pesan", rCost: "Biaya sebenarnya vs batas OJK", rNext: "Yang perlu dilakukan",
    vDanger: "Bahaya: jangan pinjam di sini", vCaution: "Waspada: cek dulu sebelum lanjut", vNone: "Tidak ditemukan tanda bahaya (bukan jaminan)",
    licOk: "{brand} ({company}) ada di daftar OJK per {date}. Aplikasi palsu meniru nama asli: pasang hanya dari toko resmi.",
    licSimilar: "\"{name}\" TIDAK ada di daftar OJK. Namanya hanya mirip {similar}. Pinjol ilegal meniru nama yang berizin.",
    licNo: "\"{name}\" BUKAN salah satu dari {count} pindar berizin (daftar OJK per {date}). Anggap ilegal.",
    licSkip: "Nama pemberi pinjaman tidak diisi, jadi izinnya tidak dicek.",
    licFail: "Registri tidak bisa dihubungi, jadi izinnya belum dicek. Telepon OJK di 157.",
    signsNone: "Aturan kami tidak menemukan tanda bahaya. Aturan tidak bisa menangkap semuanya.",
    signsSkip: "Pesan tidak diisi.",
    costSkip: "Isi jumlah pinjaman, total yang harus dibayar, dan lamanya untuk cek biaya.",
    costLine: "Kamu terima {received} dan bayar {totalRepay} setelah {days} hari: biaya {totalCost} ({pct}% dari pinjaman), atau {perDay}% per hari.",
    costCap: "Batas OJK untuk pinjaman ini {cap}% per hari: pindar resmi paling banyak boleh menagih {max} secara total.",
    costOver: "Ini melebihi batas OJK sebesar {over}. Pindar resmi tidak boleh menagih sebesar ini.",
    costOk: "Ini masih di dalam batas OJK.",
    costOverTotal: "Total biayanya lebih besar dari pinjamannya sendiri, dan itu tidak pernah diizinkan OJK.",
    nextDanger1: "Jangan pasang aplikasinya, jangan kirim KTP, jangan bayar biaya apa pun.",
    nextDanger2: "Laporkan tawaran ini ke OJK: telepon 157 atau WhatsApp 081-157-157-157.",
    nextCaution1: "Pastikan izin pemberi pinjaman ke OJK (157) sebelum lanjut.",
    nextCaution2: "Jangan pernah bayar biaya di muka, dan jangan bagikan OTP atau PIN.",
    nextOk1: "Pasang hanya dari toko aplikasi resmi dan cek nama perusahaan di aplikasinya.",
    nextOk2: "Baca perjanjiannya dan pinjam hanya yang sanggup kamu bayar.",
    nextCostOver: "Harganya melanggar batas OJK: jangan tanda tangan, dan laporkan ke OJK.",
    helpTitle: "Sudah terjerat pinjol ilegal?",
    contactsTitle: "Tempat bertanya atau melapor",
    contactsFrom: "Kontak dan aturan OJK diambil langsung dari registri Cek Izin Pindar.",
    contactsFail: "Registri tidak bisa dihubungi. Telepon OJK di 157.",
    registryLink: "Buka registri Cek Izin Pindar",
    assistantTitle: "Tanya Pinjam Aman",
    assistantLead: "Tempel tawarannya atau ceritakan situasimu, dalam Bahasa Indonesia atau Inggris. Asisten bertanya ke registri Cek Izin Pindar (setelah kamu setuju di kartu), memeriksa pesan dan angkanya dengan kode halaman ini, lalu mengisi laporan di atas. Kalau pinjol ilegal sudah meneror kamu, asisten membantu langkah berikutnya.",
    assistantNote: "Pesanmu dan data halaman ini dikirim ke penyedia AI yang kamu pilih di pengaturan di bawah, dan agen registri juga berjalan di browsermu. Tidak ada yang dikirim ke kami. Jangan tempel NIK, PIN, atau OTP.",
    howTitle: "Cara para agen bekerja sama",
    how1t: "Agen Pinjam Aman", how1: "membaca pesanmu dengan aturan penipuan dan kalkulator biaya milik halaman ini, lalu mengisi laporan.",
    how2t: "Agen pendamping korban", how2: "mengambil alih saat seseorang sudah diteror, dengan langkah dan kontak.",
    how3t: "Agen Cek Izin Pindar (situs lain)", how3: "menjawab apakah pemberi pinjaman berizin. Agen ini berjalan di browsermu setelah kamu setuju di kartu persetujuan. Situs agentik lain juga bisa memanggilnya.",
    howKeys: "Semuanya berjalan di browsermu, dengan penyedia AI dan kunci pilihanmu. Jaringan agennya berupa file JSON publik, terdaftar di agent-manifest.json.",
    footerNote: "Pinjam Aman adalah alat komunitas independen dan sumber terbuka. Bukan OJK dan tidak meminjamkan uang. Tanda penipuan dicari dengan aturan tetap dan tidak bisa menangkap semuanya: kalau ragu, telepon OJK di 157.",
  },
};

/**
 * The Pinjam Aman page: the check form, the report and the help panels.
 */
export class PinjamPage {
  /**
   * Find the page's elements.
   *
   * :param doc: The page's document.
   */
  constructor(doc) {
    this.doc = doc;
    this.i18n = new I18n(TEXT, "pinjam-aman-lang");
    this.report = null;
    this.version = 0;
    const byId = (id) => doc.getElementById(id);
    this.el = {
      form: byId("check-form"),
      message: byId("f-message"),
      lender: byId("f-lender"),
      principal: byId("f-principal"),
      received: byId("f-received"),
      totalRepay: byId("f-repay"),
      tenorDays: byId("f-tenor"),
      loanType: byId("f-type"),
      error: byId("form-error"),
      example: byId("example-button"),
      clear: byId("clear-button"),
      empty: byId("report-empty"),
      body: byId("report-body"),
      verdict: byId("verdict"),
      licence: byId("r-licence"),
      signs: byId("r-signs"),
      cost: byId("r-cost"),
      next: byId("r-next"),
      help: byId("help-steps"),
      contacts: byId("contacts"),
      registryLink: byId("registry-link"),
    };
  }

  /**
   * Wire the page's own controls and draw the help panels.
   */
  start() {
    this.el.form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const result = await this.check(this.readForm());
      if (result.ok === false) {
        this.showError(result.reason);
      }
    });
    this.el.example.addEventListener("click", async () => {
      await this.fillAndCheck({...EXAMPLE});
    });
    this.el.clear.addEventListener("click", () => this.clear());
    for (const button of this.doc.querySelectorAll("[data-lang]")) {
      button.addEventListener("click", () => this.i18n.set(button.dataset.lang));
    }
    this.i18n.onChange(() => this.redraw());
    this.el.registryLink.href = RegistryClient.BASE;
    this.i18n.apply();
    this.redraw();
  }

  /**
   * Redraw everything that holds translated text.
   */
  redraw() {
    this.renderHelp();
    void this.renderContacts();
    if (this.report) {
      this.renderReport(this.report);
    }
  }

  /**
   * Read the form's fields as plain values.
   *
   * :return: The fields; empty number fields are left out.
   */
  readForm() {
    const fields = {
      message: this.el.message.value,
      lender: this.el.lender.value,
      loanType: this.el.loanType.value || "consumptive",
    };
    for (const key of ["principal", "received", "totalRepay", "tenorDays"]) {
      const raw = String(this.el[key].value || "").replace(/[^\d]/g, "");
      if (raw) {
        fields[key] = Number(raw);
      }
    }
    return fields;
  }

  /**
   * Put values into the form's fields. Fields that are not given are emptied, so the
   * form always shows exactly what was checked.
   *
   * :param fields: The values to show.
   */
  writeForm(fields) {
    this.el.message.value = fields.message || "";
    this.el.lender.value = fields.lender || "";
    for (const key of ["principal", "received", "totalRepay", "tenorDays"]) {
      this.el[key].value = fields[key] === undefined || fields[key] === null ? "" : String(fields[key]);
    }
    this.el.loanType.value = fields.loanType === "productive" ? "productive" : "consumptive";
  }

  /**
   * Show the form's error line.
   *
   * :param reason: The message, or "" to hide it.
   */
  showError(reason) {
    this.el.error.textContent = reason || "";
    this.el.error.hidden = !reason;
  }

  /**
   * Run every check the fields allow and show the report. The page's form, "Try an
   * example" and the assistant's fill_check_form all end here.
   *
   * :param fields: {message, lender, principal, received, totalRepay, tenorDays, loanType};
   *   any may be missing, but at least one of message, lender or the loan numbers is needed.
   * :return: A promise of the report, or {ok: false, reason, field}. Changes nothing when
   *   it refuses.
   */
  async check(fields) {
    const hasMessage = String(fields.message || "").trim().length > 0;
    const hasLender = String(fields.lender || "").trim().length > 0;
    const hasNumbers = ["principal", "totalRepay", "tenorDays"].some((key) => fields[key] !== undefined && fields[key] !== null && fields[key] !== "");
    if (!hasMessage && !hasLender && !hasNumbers) {
      return {ok: false, field: "message", reason: this.i18n.t("needSomething")};
    }
    const scan = hasMessage ? Checks.scanOffer(fields.message) : null;
    if (scan && !scan.ok) {
      return scan;
    }
    let rules = null;
    let cost = null;
    if (hasNumbers) {
      try {
        rules = await RegistryClient.rules();
      } catch (error) {
        console.error("Could not read OJK's rules from the registry", error);
      }
      cost = Checks.loanCost(fields, rules);
      if (!cost.ok && cost.field !== "rules") {
        return cost;
      }
    }
    let licence = null;
    if (hasLender) {
      try {
        licence = await RegistryClient.checkName(fields.lender);
      } catch (error) {
        console.error("Could not read the registry", error);
        licence = {ok: false, unreachable: true, reason: "The Cek Izin Pindar registry could not be reached."};
      }
      if (!licence.ok && !licence.unreachable) {
        return {...licence, field: "lender"};
      }
    }
    this.version += 1;
    this.report = {
      ok: true,
      version: this.version,
      checked: {
        message: hasMessage,
        lender: hasLender ? String(fields.lender).trim() : null,
        loanNumbers: hasNumbers,
      },
      verdict: Checks.verdict({licence: licence, scan: scan, cost: cost}),
      licence: licence,
      scan: scan,
      cost: cost,
    };
    this.showError("");
    this.renderReport(this.report);
    return structuredClone(this.report);
  }

  /**
   * Fill the form with the given values and run the check, as if the visitor had typed
   * them and pressed the button.
   *
   * :param fields: The values, as for check().
   * :return: A promise of the report, or {ok: false, reason, field} with the form unchanged.
   */
  async fillAndCheck(fields) {
    const before = this.readForm();
    this.writeForm(fields);
    const result = await this.check(this.readForm());
    if (result.ok === false) {
      this.writeForm(before);
    }
    return result;
  }

  /**
   * Empty the form and the report.
   */
  clear() {
    this.writeForm({});
    this.report = null;
    this.version += 1;
    this.showError("");
    this.el.body.hidden = true;
    this.el.empty.hidden = false;
  }

  /**
   * Draw the report.
   *
   * :param report: The report from check().
   */
  renderReport(report) {
    const t = this.i18n.t.bind(this.i18n);
    const doc = this.doc;
    this.el.empty.hidden = true;
    this.el.body.hidden = false;
    const level = report.verdict.level;
    this.el.verdict.className = `verdict verdict-${level}`;
    this.el.verdict.textContent = t(level === "danger" ? "vDanger" : level === "caution" ? "vCaution" : "vNone");

    const licence = report.licence;
    if (!report.checked.lender) {
      this.el.licence.textContent = t("licSkip");
    } else if (!licence?.ok) {
      this.el.licence.textContent = t("licFail");
    } else if (licence.status === "licensed") {
      this.el.licence.textContent = t("licOk", {brand: licence.match.brand, company: licence.match.company, date: licence.listDate});
    } else if (licence.status === "similar_name") {
      this.el.licence.textContent = t("licSimilar", {name: licence.name, similar: licence.similarTo.map((lender) => `"${lender.brand}"`).join(", ")});
    } else {
      this.el.licence.textContent = t("licNo", {name: licence.name, count: licence.listCount, date: licence.listDate});
    }
    this.el.licence.className = licence?.ok ? `lic lic-${licence.status}` : "lic";

    this.el.signs.replaceChildren();
    if (!report.scan) {
      this.el.signs.append(this.item(t("signsSkip")));
    } else if (!report.scan.signs.length) {
      this.el.signs.append(this.item(t("signsNone")));
    } else {
      for (const sign of report.scan.signs) {
        const text = this.i18n.lang === "id" ? sign.idn : sign.en;
        const li = doc.createElement("li");
        li.className = `sign sign-${sign.severity}`;
        const title = doc.createElement("strong");
        title.textContent = text.title;
        const why = doc.createElement("span");
        why.textContent = text.why;
        const evidence = doc.createElement("q");
        evidence.textContent = sign.evidence;
        li.append(title, why, evidence);
        this.el.signs.append(li);
      }
    }

    this.el.cost.replaceChildren();
    const cost = report.cost;
    const comma = (value) => (this.i18n.lang === "id" ? String(value).replace(".", ",") : String(value));
    if (!cost) {
      this.el.cost.append(this.paragraph(t("costSkip")));
    } else if (!cost.ok) {
      this.el.cost.append(this.paragraph(t("contactsFail")));
    } else {
      this.el.cost.append(this.paragraph(t("costLine", {received: cost.received, totalRepay: cost.totalRepay, days: cost.tenorDays, totalCost: cost.totalCost, pct: comma(cost.costPercentOfPrincipal), perDay: comma(cost.costPercentPerDay)})));
      this.el.cost.append(this.paragraph(t("costCap", {cap: comma(cost.ojkCap.maxPercentPerDay), max: cost.mostALicensedLenderMayCharge})));
      const verdict = this.paragraph(cost.overDailyCap ? t("costOver", {over: cost.overBy}) : t("costOk"));
      verdict.className = cost.overDailyCap ? "cost-bad" : "cost-ok";
      this.el.cost.append(verdict);
      if (cost.overTotalCap) {
        const total = this.paragraph(t("costOverTotal"));
        total.className = "cost-bad";
        this.el.cost.append(total);
      }
    }

    this.el.next.replaceChildren();
    const steps = level === "danger" ? ["nextDanger1", "nextDanger2"] : level === "caution" ? ["nextCaution1", "nextCaution2"] : ["nextOk1", "nextOk2"];
    if (cost?.ok && cost.verdict === "above_ojk_cap") {
      steps.push("nextCostOver");
    }
    for (const key of steps) {
      this.el.next.append(this.item(t(key)));
    }
  }

  /**
   * Make a list item with plain text.
   *
   * :param text: The text.
   * :return: The element.
   */
  item(text) {
    const li = this.doc.createElement("li");
    li.textContent = text;
    return li;
  }

  /**
   * Make a paragraph with plain text.
   *
   * :param text: The text.
   * :return: The element.
   */
  paragraph(text) {
    const p = this.doc.createElement("p");
    p.textContent = text;
    return p;
  }

  /**
   * Draw the steps for people already caught by an illegal lender.
   */
  renderHelp() {
    this.el.help.replaceChildren();
    for (const step of HELP.victim[this.i18n.lang] || HELP.victim.en) {
      this.el.help.append(this.item(step));
    }
  }

  /**
   * Draw the authorities' contacts, read from the registry.
   */
  async renderContacts() {
    let rules = null;
    try {
      rules = await RegistryClient.rules();
    } catch (error) {
      console.error("Could not read the registry's contacts", error);
    }
    this.el.contacts.replaceChildren();
    if (!rules) {
      this.el.contacts.append(this.item(this.i18n.t("contactsFail")));
      return;
    }
    for (const contact of rules.contacts) {
      const li = this.doc.createElement("li");
      const label = this.doc.createElement("span");
      label.textContent = contact.name;
      const isLink = contact.value.startsWith("http");
      const value = this.doc.createElement(isLink ? "a" : "strong");
      value.textContent = contact.value.replace(/^https:\/\//, "");
      if (isLink) {
        value.href = contact.value;
        value.rel = "noopener";
      }
      li.append(label, value);
      this.el.contacts.append(li);
    }
  }

  /**
   * What to tell people, from HELP, in English for the agents.
   *
   * :param situation: "before" (about to borrow) or "victim" (already caught).
   * :return: The steps, the registry's page and its contacts.
   */
  async help(situation) {
    let contacts = [];
    try {
      contacts = (await RegistryClient.rules()).contacts;
    } catch (error) {
      contacts = [{name: "OJK consumer service (phone)", value: "157"}];
    }
    return {
      ok: true,
      situation: situation,
      steps: [...HELP[situation === "victim" ? "victim" : "before"].en],
      contacts: contacts,
      registryPage: RegistryClient.BASE,
      thisPage: this.doc.URL,
    };
  }

  /**
   * What the page shows now, as plain data.
   *
   * :return: The form's values, the latest report and the page's language.
   */
  getState() {
    return {
      form: this.readForm(),
      report: this.report ? structuredClone(this.report) : null,
      pageLanguage: this.i18n.lang,
      registryPage: RegistryClient.BASE,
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
  App.page = new PinjamPage(document);
  App.page.start();
}
