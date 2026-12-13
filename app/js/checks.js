// Pinjam Aman's checks, with no page code: the warning signs in a loan offer's text and
// the true cost of a loan against OJK's caps. The page, the site actions, the bridge and
// the tests use this one module. OJK's caps come from the registry site (rules.json).

/**
 * Warning signs of illegal online loans and loan scams, each found by plain text rules.
 * The words cover Bahasa Indonesia and English, as offers arrive by SMS and WhatsApp.
 */
export const SIGNS = Object.freeze([
  {
    id: "upfront_fee",
    severity: "high",
    patterns: [/biaya\s+(admin|administrasi|pencairan|asuransi|verifikasi|materai|meterai|registrasi|provisi)[^\n]{0,40}(dulu|di\s*muka|sebelum|transfer|tf)/i, /(transfer|tf|kirim)[^\n]{0,30}(dulu|terlebih\s+dahulu)[^\n]{0,40}(cair|pencairan|dana)/i, /(sebelum|agar|supaya)\s+(dana\s+)?(bisa\s+)?(dicairkan|cair)[^\n]{0,40}(transfer|bayar|tf)/i, /\b(upfront|advance)\s+fee\b/i, /pay[^\n]{0,50}before[^\n]{0,30}(disburse|release|receive)/i],
    en: {title: "Asks for money before the loan is paid out", why: "Licensed lenders deduct fees from the loan; they never ask you to transfer money first. This is the most common loan scam."},
    idn: {title: "Minta uang sebelum pinjaman cair", why: "Pindar resmi memotong biaya dari pinjaman; tidak pernah minta kamu transfer dulu. Ini modus penipuan paling umum."},
  },
  {
    id: "phone_access",
    severity: "high",
    patterns: [/akses\s+(semua\s+|seluruh\s+)?(kontak|galeri|foto|sms|daftar\s+telepon|data\s+ponsel)/i, /(izinkan|izin|aktifkan)[^\n]{0,30}(kontak|galeri|sms)/i, /\baccess\s+(to\s+)?(your\s+)?(contacts|gallery|photos|sms)/i],
    en: {title: "Wants access to contacts, gallery or SMS", why: "A licensed lender's app may only use the camera, microphone and location. Illegal lenders copy your contacts to shame you when you are late."},
    idn: {title: "Minta akses kontak, galeri, atau SMS", why: "Aplikasi pindar resmi hanya boleh akses kamera, mikrofon, dan lokasi. Pinjol ilegal menyalin kontakmu untuk mempermalukanmu saat telat bayar."},
  },
  {
    id: "secret_codes",
    severity: "high",
    patterns: [/\b(kode\s+)?otp\b/i, /\bpin\b[^\n]{0,20}(atm|m-?banking|rekening|kamu|anda)/i, /(kirim|share|bagikan)[^\n]{0,25}(kode\s+verifikasi|password|kata\s+sandi)/i, /(send|share)[^\n]{0,25}(code|password|pin)\b/i],
    en: {title: "Asks for an OTP code, PIN or password", why: "No lender needs your OTP, PIN or password. Whoever has them can empty your account or take loans in your name."},
    idn: {title: "Minta kode OTP, PIN, atau kata sandi", why: "Tidak ada pemberi pinjaman yang butuh OTP, PIN, atau kata sandimu. Siapa pun yang memegangnya bisa menguras rekening atau meminjam atas namamu."},
  },
  {
    id: "apk_link",
    severity: "high",
    patterns: [/\.apk\b/i, /(download|unduh|install|pasang)[^\n]{0,40}(link|tautan|di\s+sini|klik|bit\.ly|s\.id|tinyurl|https?:\/\/)/i, /(klik|click)\s+(link|tautan)[^\n]{0,30}(download|unduh|install|pasang|daftar)/i],
    en: {title: "Asks you to install an app from a link", why: "Apps sent as links or .apk files skip the app store's checks and can read your messages and bank codes. Install only from the official store."},
    idn: {title: "Minta pasang aplikasi dari link", why: "Aplikasi dari link atau file .apk tidak lewat pemeriksaan toko aplikasi dan bisa membaca SMS serta kode bank. Pasang hanya dari toko resmi."},
  },
  {
    id: "too_easy",
    severity: "medium",
    patterns: [/tanpa\s+(bi\s*checking|slik|jaminan|agunan|survei|survey|syarat|ribet)/i, /pasti\s+(cair|acc|disetujui|approve)/i, /(cair|langsung\s+cair)\s+(dalam\s+)?\d+\s*(menit|detik)/i, /(100\s*%|dijamin)\s+(cair|acc|disetujui)/i, /\b(guaranteed|instant)\s+approv/i, /no\s+credit\s+check/i],
    en: {title: "Promises approval with no checks", why: "Licensed lenders must assess whether you can repay. \"Guaranteed approval\" and \"no credit check\" are typical bait of illegal lenders."},
    idn: {title: "Janji pasti cair tanpa syarat", why: "Pindar resmi wajib menilai kemampuan bayarmu. \"Pasti cair\" dan \"tanpa BI checking\" adalah umpan khas pinjol ilegal."},
  },
  {
    id: "personal_channel",
    severity: "medium",
    patterns: [/(wa\.me|whatsapp|\bwa\b|sms|telegram|t\.me)/i, /(hubungi|chat|kontak)\s+(admin|cs|agen|marketing)/i],
    en: {title: "Offer came through a personal chat or SMS", why: "Illegal lenders spread offers by SMS, WhatsApp and Telegram. Check the lender's name before you reply."},
    idn: {title: "Tawaran datang lewat chat pribadi atau SMS", why: "Pinjol ilegal menyebar tawaran lewat SMS, WhatsApp, dan Telegram. Cek nama pemberi pinjaman sebelum membalas."},
  },
  {
    id: "pressure",
    severity: "medium",
    patterns: [/(hari\s+ini\s+saja|terbatas|segera|buruan|cepat\s+daftar|kesempatan\s+terakhir|promo\s+berakhir)/i, /(limited\s+time|today\s+only|act\s+now|last\s+chance)/i],
    en: {title: "Pushes you to decide fast", why: "Time pressure stops people from checking. A real offer will still be there after you call OJK on 157."},
    idn: {title: "Mendesak supaya cepat memutuskan", why: "Desakan waktu membuat orang lupa mengecek. Tawaran resmi tetap ada setelah kamu telepon OJK di 157."},
  },
  {
    id: "id_photos",
    severity: "medium",
    patterns: [/(kirim|foto|upload|unggah)[^\n]{0,25}(ktp|kk|kartu\s+keluarga|selfie)[^\n]{0,25}(wa|whatsapp|chat|sini|nomor)/i, /(send|upload)[^\n]{0,25}(id\s+card|selfie)[^\n]{0,25}(whatsapp|chat)/i],
    en: {title: "Asks for ID photos through chat", why: "ID card and selfie photos sent by chat are used for loans in your name. Licensed lenders collect them only inside their official app."},
    idn: {title: "Minta foto KTP atau selfie lewat chat", why: "Foto KTP dan selfie yang dikirim lewat chat dipakai untuk pinjaman atas namamu. Pindar resmi hanya memintanya di dalam aplikasi resminya."},
  },
  {
    id: "threats",
    severity: "high",
    patterns: [/(sebar|sebarkan|viral|viralkan)[^\n]{0,30}(data|foto|kontak|keluarga|teman)/i, /(teror|ancam|polisikan|dipenjara|penjara)/i, /\b(we\s+will\s+)?(share|spread|post)[^\n]{0,30}(your\s+)?(photos?|contacts?|data)/i],
    en: {title: "Threats to shame you or spread your data", why: "Threatening to spread your data or contact your family is illegal, also for licensed lenders. Keep the messages as evidence and report them."},
    idn: {title: "Ancaman mempermalukan atau menyebar data", why: "Mengancam menyebar data atau menghubungi keluargamu itu melanggar hukum, juga bagi pindar resmi. Simpan pesannya sebagai bukti dan laporkan."},
  },
]);

/**
 * Text checks, cost arithmetic and the overall verdict.
 */
export class Checks {
  /**
   * Find the warning signs in an offer's text.
   *
   * :param text: The offer as the visitor received it (SMS, WhatsApp, ad text).
   * :return: {ok, signs: [{id, severity, evidence, en, idn}], links, highCount, mediumCount},
   *   or {ok: false, reason} for text too short to read.
   */
  static scanOffer(text) {
    const message = String(text || "").slice(0, 4000);
    if (message.trim().length < 10) {
      return {ok: false, field: "message", reason: "Paste the offer's text (at least a sentence) to scan it."};
    }
    const signs = [];
    for (const sign of SIGNS) {
      for (const pattern of sign.patterns) {
        const found = message.match(pattern);
        if (found) {
          signs.push({id: sign.id, severity: sign.severity, evidence: Checks.around(message, found.index, found[0].length), en: {...sign.en}, idn: {...sign.idn}});
          break;
        }
      }
    }
    const links = [...new Set(message.match(/\b(?:https?:\/\/|www\.)[^\s)]+|\b[a-z0-9-]+\.(?:apk|ly|me|xyz|top|link|click|id|com)\b(?:\/[^\s)]*)?/gi) || [])].map((link) => link.replace(/[.,;:!?]+$/, "")).slice(0, 10);
    return {
      ok: true,
      signs: signs,
      highCount: signs.filter((sign) => sign.severity === "high").length,
      mediumCount: signs.filter((sign) => sign.severity === "medium").length,
      links: links,
      note: "Signs are found by fixed text rules, not by AI. No signs does not prove an offer is safe: always check the lender's licence too.",
    };
  }

  /**
   * The words around a match, so the visitor sees where a sign was found.
   *
   * :param text: The whole text.
   * :param index: Where the match starts.
   * :param length: The match's length.
   * :return: Up to about 90 characters around the match.
   */
  static around(text, index, length) {
    const start = Math.max(0, index - 25);
    const end = Math.min(text.length, index + length + 25);
    return `${start > 0 ? "…" : ""}${text.slice(start, end).replace(/\s+/g, " ").trim()}${end < text.length ? "…" : ""}`;
  }

  /**
   * Format rupiah the way Indonesians write it, such as "Rp1.500.000".
   *
   * :param amount: A whole number of rupiah.
   * :return: The formatted amount.
   */
  static rupiah(amount) {
    const sign = amount < 0 ? "-" : "";
    return `${sign}Rp${Math.round(Math.abs(amount)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
  }

  /**
   * Pick OJK's daily cap for one loan.
   *
   * :param rules: OJK's rules from the registry (rules.json).
   * :param loanType: "consumptive" or "productive".
   * :param principal: The loan principal in rupiah.
   * :param tenorDays: The loan's length in days.
   * :return: The matching cap entry, or null when the rules do not cover it.
   */
  static capFor(rules, loanType, principal, tenorDays) {
    const caps = rules?.dailyCostCaps || [];
    const short = tenorDays <= 180;
    if (loanType === "consumptive") {
      return caps.find((cap) => cap.loanType === "consumptive" && cap.tenor === (short ? "up to 6 months" : "over 6 months")) || null;
    }
    if (principal <= 50000000) {
      return caps.find((cap) => cap.loanType.startsWith("productive, micro") && cap.tenor === (short ? "up to 6 months" : "over 6 months")) || null;
    }
    return caps.find((cap) => cap.loanType.startsWith("productive, small")) || null;
  }

  /**
   * Work out a loan's true cost and compare it with OJK's caps.
   *
   * :param input: {principal, received, totalRepay, tenorDays, loanType}. principal is the
   *   loan amount in the offer; received is what actually reaches the visitor after
   *   deductions (defaults to principal); totalRepay is everything they must pay back.
   * :param rules: OJK's rules from the registry (rules.json).
   * :return: The cost facts and whether they break a cap, or {ok: false, reason, field}.
   */
  static loanCost(input, rules) {
    const principal = Number(input.principal);
    const received = input.received === undefined || input.received === null || input.received === "" ? principal : Number(input.received);
    const totalRepay = Number(input.totalRepay);
    const tenorDays = Number(input.tenorDays);
    const loanType = input.loanType === "productive" ? "productive" : "consumptive";
    const refuse = (field, reason) => ({ok: false, field: field, reason: reason});
    if (!Number.isFinite(principal) || principal < 50000 || principal > 2000000000) {
      return refuse("principal", "Give the loan amount in rupiah, between Rp50.000 and Rp2.000.000.000.");
    }
    if (!Number.isFinite(received) || received <= 0 || received > principal) {
      return refuse("received", "The amount you receive must be more than 0 and not more than the loan amount.");
    }
    if (!Number.isFinite(totalRepay) || totalRepay < received) {
      return refuse("totalRepay", "Give the total you must pay back, in rupiah. It cannot be less than what you receive.");
    }
    if (!Number.isInteger(tenorDays) || tenorDays < 1 || tenorDays > 1825) {
      return refuse("tenorDays", "Give the loan's length in whole days, from 1 to 1825 (for example 30 for one month).");
    }
    const cap = Checks.capFor(rules, loanType, principal, tenorDays);
    if (!cap) {
      return refuse("rules", "OJK's caps could not be read from the registry, so the cost cannot be compared. Try again later.");
    }
    // OJK's cap covers the lender's whole economic benefit: interest plus every fee,
    // including fees cut from the loan before it is paid out.
    const cost = totalRepay - received;
    const perDay = cost / principal / tenorDays * 100;
    const maxCost = Math.min(principal * cap.maxPercentPerDay / 100 * tenorDays, principal);
    const overDaily = perDay > cap.maxPercentPerDay + 1e-9;
    const overTotal = cost > principal;
    const round = (value, digits) => Math.round(value * 10 ** digits) / 10 ** digits;
    return {
      ok: true,
      loanType: loanType,
      principal: Checks.rupiah(principal),
      received: Checks.rupiah(received),
      totalRepay: Checks.rupiah(totalRepay),
      tenorDays: tenorDays,
      totalCost: Checks.rupiah(cost),
      deductedUpfront: Checks.rupiah(principal - received),
      costPercentOfPrincipal: round(cost / principal * 100, 1),
      costPercentPerDay: round(perDay, 3),
      ojkCap: {loanType: cap.loanType, tenor: cap.tenor, maxPercentPerDay: cap.maxPercentPerDay},
      mostALicensedLenderMayCharge: Checks.rupiah(maxCost),
      overDailyCap: overDaily,
      overTotalCap: overTotal,
      overBy: overDaily ? Checks.rupiah(cost - maxCost) : Checks.rupiah(0),
      verdict: overDaily || overTotal ? "above_ojk_cap" : "within_ojk_cap",
      assumptions: "Cost = everything you pay back minus what you actually receive, so fees cut before payout count. Daily cost = cost ÷ principal ÷ days. Caps from OJK, in force since 1 Jan 2025.",
    };
  }

  /**
   * Combine the licence check, the text scan and the cost check into one verdict.
   *
   * :param parts: {licence, scan, cost}, each a result above or null when not checked.
   * :return: {level, reasons} where level is "danger", "caution" or "no_red_flags".
   */
  static verdict(parts) {
    const reasons = [];
    let level = "no_red_flags";
    const raise = (to) => {
      if (to === "danger" || (to === "caution" && level === "no_red_flags")) {
        level = to;
      }
    };
    const licence = parts.licence;
    if (licence?.ok) {
      if (licence.status === "not_listed") {
        raise("danger");
        reasons.push("licence_not_listed");
      } else if (licence.status === "similar_name") {
        raise("danger");
        reasons.push("licence_lookalike");
      } else {
        reasons.push("licence_ok");
      }
    } else {
      raise("caution");
      reasons.push("licence_unchecked");
    }
    if (parts.scan?.ok) {
      if (parts.scan.highCount) {
        raise("danger");
        reasons.push("signs_high");
      } else if (parts.scan.mediumCount) {
        raise("caution");
        reasons.push("signs_medium");
      }
    }
    if (parts.cost?.ok) {
      if (parts.cost.verdict === "above_ojk_cap") {
        raise("danger");
        reasons.push("cost_over_cap");
      } else {
        reasons.push("cost_ok");
      }
    }
    return {level: level, reasons: reasons};
  }
}
