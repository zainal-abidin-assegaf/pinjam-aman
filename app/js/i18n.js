// A small two-language switch (Bahasa Indonesia and English) for the page's own text.
// Elements carry data-i18n="key"; the page's dictionary gives each key in both languages.
// The assistant answers in the language the visitor writes in, whatever this is set to.

/**
 * Switches the page's text between Indonesian and English.
 */
export class I18n {
  /**
   * Make a switch for one page.
   *
   * :param dictionary: {id: {key: text}, en: {key: text}}.
   * :param storageKey: Where the visitor's choice is kept in localStorage.
   */
  constructor(dictionary, storageKey) {
    this.dictionary = dictionary;
    this.storageKey = storageKey;
    this.listeners = [];
    this.lang = I18n.initialLang(storageKey);
  }

  /**
   * The visitor's saved choice, then ?lang=, then the browser's language.
   *
   * :param storageKey: The localStorage key.
   * :return: "id" or "en".
   */
  static initialLang(storageKey) {
    try {
      const fromUrl = new URL(globalThis.location?.href || "http://x/").searchParams.get("lang");
      if (fromUrl === "id" || fromUrl === "en") {
        return fromUrl;
      }
      const saved = globalThis.localStorage?.getItem(storageKey);
      if (saved === "id" || saved === "en") {
        return saved;
      }
    } catch (error) {
      // Storage can be blocked; fall back to the browser's language.
    }
    const browser = String(globalThis.navigator?.language || "en").toLowerCase();
    return browser.startsWith("id") || browser.startsWith("ms") ? "id" : "en";
  }

  /**
   * One text in the current language, with {name} placeholders filled in.
   *
   * :param key: The dictionary key.
   * :param values: Values for the placeholders.
   * :return: The text, or the key when it is missing.
   */
  t(key, values = {}) {
    const text = this.dictionary[this.lang]?.[key] ?? this.dictionary.en?.[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (whole, name) => (name in values ? String(values[name]) : whole));
  }

  /**
   * Set the language, save it and update the page.
   *
   * :param lang: "id" or "en".
   */
  set(lang) {
    this.lang = lang === "id" ? "id" : "en";
    try {
      globalThis.localStorage?.setItem(this.storageKey, this.lang);
    } catch (error) {
      // The page still switches; the choice is just not remembered.
    }
    this.apply();
    for (const listener of this.listeners) {
      listener(this.lang);
    }
  }

  /**
   * Call a function after every language change.
   *
   * :param listener: Receives the new language.
   */
  onChange(listener) {
    this.listeners.push(listener);
  }

  /**
   * Put the current language's text into every element marked with data-i18n, and
   * placeholders into data-i18n-placeholder.
   */
  apply() {
    if (typeof document === "undefined" || !document.querySelectorAll) {
      return;
    }
    if (document.documentElement) {
      document.documentElement.lang = this.lang;
    }
    for (const element of document.querySelectorAll("[data-i18n]")) {
      element.textContent = this.t(element.dataset.i18n);
    }
    for (const element of document.querySelectorAll("[data-i18n-placeholder]")) {
      element.setAttribute("placeholder", this.t(element.dataset.i18nPlaceholder));
    }
    for (const button of document.querySelectorAll("[data-lang]")) {
      button.setAttribute("aria-pressed", String(button.dataset.lang === this.lang));
    }
  }
}
