import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
import {
  runTC01P,
  runTC02P,
  runTC03N,
  runTC04N,
  runTC05N,
  runTC06N,
  runTC07N,
  runTC08E,
} from "../support/flows/guard-sertifikat.flows";

// CLEANUP: not needed, no TC is expected to create data.

test.describe("Positive — Guard sertifikat (0016GU)", () => {
  test.use({ storageState: authStatePath("admin") });

  test(
    "TC01-P Peserta lulus melihat status sertifikat dalam proses",
    { tag: "@p2" },
    async ({ page, browser }) => {
      await runTC01P({ page, browser });
    },
  );
  test(
    "TC02-P Peserta lulus masuk daftar eligible",
    { tag: "@p2" },
    async ({ page, browser }) => {
      await runTC02P({ page, browser });
    },
  );
});

test.describe("Negative — Guard sertifikat (0016GU)", () => {
  test.describe("sesi peserta Tidak Lulus", () => {
    test.use({ storageState: authStatePath("peserta2") });

    test(
      "TC03-N Progres 100% Tidak Lulus tanpa status sertifikat dalam proses",
      { tag: "@p1" },
      async ({ page, browser }) => {
        await runTC03N({ page, browser });
      },
    );
    test(
      "TC04-N Peserta Tidak Lulus tidak mendapat sertifikat",
      { tag: "@p1" },
      async ({ page, browser }) => {
        await runTC04N({ page, browser });
      },
    );
  });

  test(
    "TC05-N Peserta Tidak Lulus tidak masuk daftar eligible",
    { tag: "@p1" },
    async ({ page, browser }) => {
      await runTC05N({ page, browser });
    },
  );
  test(
    "TC06-N Progres 83% dengan Quiz gagal ditolak",
    { tag: "@p1" },
    async ({ page, browser }) => {
      await runTC06N({ page, browser });
    },
  );
  test(
    "TC07-N Belum ada attempt final ditolak",
    { tag: "@p1" },
    async ({ page, browser }) => {
      await runTC07N({ page, browser });
    },
  );
});

// Run last: a leaking guard would issue a permanent certificate and spoil the data above.
test.describe("Edge Case — Guard sertifikat (0016GU)", () => {
  test.use({ storageState: authStatePath("admin") });

  test(
    "TC08-E Penerbitan lewat request langsung ditolak",
    { tag: "@p1" },
    async ({ page, browser }) => {
      await runTC08E({ page, browser });
    },
  );
});
