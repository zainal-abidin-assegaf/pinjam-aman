// Reads the public data of the Cek Izin Pindar registry site: OJK's licensed lenders and
// OJK's rules. The registry owns this data; Pinjam Aman never keeps its own copy, so an
// update on the registry reaches this site at once.
import { NameMatcher } from "./name-match.js";

/**
 * The registry's public data, fetched once per page load.
 */
export class RegistryClient {
  /**
   * The registry's address. A page served on this machine uses a registry served on
   * localhost:8081 (see README), so a local check never reads the live site.
   */
  static BASE = RegistryClient.pickBase();

  /**
   * Test hook: replaces fetch with a function that returns the parsed JSON for a URL.
   */
  static loader = null;

  static cache = new Map();

  /**
   * Choose the registry's address for this page.
   *
   * :return: The registry's base URL, ending in "/".
   */
  static pickBase() {
    const host = globalThis.location?.hostname || "";
    if (host === "127.0.0.1" || host === "localhost" || host === "[::1]") {
      return "http://localhost:8081/";
    }
    return "https://cek-izin-pindar.vercel.app/";
  }

  /**
   * Read one of the registry's JSON files.
   *
   * :param path: The file's path under the registry, such as "data/rules.json".
   * :return: A promise of the parsed JSON.
   * :raises Error: When the registry cannot be read.
   */
  static async json(path) {
    const url = new URL(path, RegistryClient.BASE).href;
    if (!RegistryClient.cache.has(url)) {
      const load = RegistryClient.loader
        ? RegistryClient.loader(url)
        : fetch(url, {credentials: "omit"}).then((response) => {
          if (!response.ok) {
            throw new Error(`The registry answered ${response.status} for ${path}.`);
          }
          return response.json();
        });
      // Forget a failed read, so the next check tries again.
      RegistryClient.cache.set(url, load.catch((error) => {
        RegistryClient.cache.delete(url);
        throw error;
      }));
    }
    return RegistryClient.cache.get(url);
  }

  /**
   * OJK's rules, from the registry.
   *
   * :return: A promise of the rules.
   */
  static rules() {
    return RegistryClient.json("data/rules.json");
  }

  /**
   * Check a lender's name with the registry's list and its matcher.
   *
   * :param name: The lender or app name.
   * :return: A promise of the NameMatcher result, plus the registry's page address.
   */
  static async checkName(name) {
    const data = await RegistryClient.json("data/lenders.json");
    return {...NameMatcher.check(name, data.lenders, data.snapshot), registryPage: RegistryClient.BASE};
  }
}
