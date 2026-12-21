import ExcelJS from "exceljs";

// Data builders for the Kelulusan import (ticket 0016BN). Account numbers are SIAGA accounts that already exist on staging
// (Admin → Pengguna → Akun SIAGA); names and programs are QA-marked so seeded rows are recognisable and searchable.
export const SEED_TAG = "QA0016";

export const SIAGA_ACCOUNTS = [
  "317297001979",
  "317226000998",
  "317143001711",
  "330842000854",
  "317159001888",
  "317166001968",
  "317236002103",
  "317171002027",
  "317214000152",
  "317323000685",
  "317524000330",
  "317551000786",
  "320735000913",
  "117129000439",
  "317560000118",
] as const;

export const JENJANG = ["SD", "SMP", "SMA", "SMK", "SLB"] as const;
export const HEADER = ["No. Akun", "Nama", "Jenjang", "Program", "Mode"] as const;

export interface ImportRow {
  noAkun: string;
  nama: string;
  jenjang: string;
  program: string;
  mode: string;
}

export interface UploadFile {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

const csvCell = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function buildCsv(rows: ImportRow[], opts: { header?: readonly string[] } = {}): UploadFile {
  const head = (opts.header ?? HEADER).map(csvCell).join(",");
  const body = rows.map((r) => [r.noAkun, r.nama, r.jenjang, r.program, r.mode].map(csvCell).join(","));
  return { name: "kelulusan.csv", mimeType: "text/csv", buffer: Buffer.from([head, ...body].join("\r\n") + "\r\n", "utf8") };
}

export async function buildXlsx(rows: ImportRow[]): Promise<UploadFile> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Kelulusan");
  ws.addRow([...HEADER]);
  for (const r of rows) {
    const row = ws.addRow([r.noAkun, r.nama, r.jenjang, r.program, r.mode]);
    row.getCell(1).numFmt = "@"; // keep the account number as text (leading zeros)
  }
  const buffer = Buffer.from(await wb.xlsx.writeBuffer());
  return { name: "kelulusan.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer };
}

/** n valid rows; program = `${programPrefix} <i>` (unique per row so the no-course duplicate key never collides). */
export function validRows(n: number, programPrefix: string, opts: { namePrefix?: string; offset?: number } = {}): ImportRow[] {
  const off = opts.offset ?? 0;
  return Array.from({ length: n }, (_, k) => {
    const i = k + off;
    return {
      noAkun: SIAGA_ACCOUNTS[i % SIAGA_ACCOUNTS.length],
      nama: `${opts.namePrefix ?? `${SEED_TAG} Lulus`} ${String(i + 1).padStart(3, "0")}`,
      jenjang: JENJANG[i % JENJANG.length],
      program: `${programPrefix} ${String(Math.floor(i / SIAGA_ACCOUNTS.length) + 1).padStart(2, "0")}-${String(i + 1).padStart(3, "0")}`,
      mode: i % 2 === 0 ? "Daring" : "Luring",
    };
  });
}

/** Padding text of exactly `bytes` bytes inside the Program column (for the 5 MB limit check). */
export function oversizedCsv(bytes: number): UploadFile {
  const filler = "A".repeat(1000);
  const lines = [HEADER.join(",")];
  let size = lines[0].length;
  let i = 0;
  while (size < bytes) {
    const line = `${SIAGA_ACCOUNTS[0]},QA Besar ${i},SD,${filler},Daring`;
    lines.push(line);
    size += line.length + 2;
    i += 1;
  }
  return { name: "besar.csv", mimeType: "text/csv", buffer: Buffer.from(lines.join("\r\n"), "utf8") };
}
