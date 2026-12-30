import type { Browser } from "@playwright/test";
import { AdminPaketSoalListPage } from "../pages/moderation/paket-soal/AdminPaketSoalListPage";
import { clearQaSections, K_DASMEN, K_FASIL, K_SEMUA } from "./kompetensi-course";
import { asRole, PREFIX } from "./kompetensi-data";

// Removes what spec 0021 wrote into the test courses and the paket soal list.
export async function cleanupConsumers(browser: Browser): Promise<void> {
  const steps: [string, () => Promise<unknown>][] = [
    ["sections admin", () => asRole(browser, "admin", async (page) => {
      await clearQaSections(page, K_DASMEN);
      await clearQaSections(page, K_SEMUA);
    })],
    ["sections fasilitator", () => asRole(browser, "fasilitator", (page) => clearQaSections(page, K_FASIL))],
    ["paket soal", () => asRole(browser, "admin", async (page) => {
      const list = new AdminPaketSoalListPage(page);
      await list.search(PREFIX);
      for (const row of (await list.readRows()).filter((r) => r.code.startsWith(PREFIX))) {
        await list.deleteByCode(row.code);
      }
    })],
  ];
  for (const [label, step] of steps) {
    try {
      await step();
    } catch (error) {
      console.warn(`cleanup ${label} gagal: ${(error as Error).message}`);
    }
  }
}
