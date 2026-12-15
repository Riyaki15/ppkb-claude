---
name: logic-security-guide
description: Panduan pengujian business-logic security (abuse case, workflow/state bypass, race condition, price/quota manipulation, multi-tenancy isolation) sesuai OWASP WSTG Business Logic, OWASP API Top 10 2023, threat modeling. Load saat menguji celah logika bisnis yang lolos dari scanner otomatis — alur approval, financial/decimal, idempotency, replay, mass assignment.
---

# Logic Security Guide — Business Logic Testing

Router operasional untuk menguji **celah logika bisnis** yang tidak terdeteksi scanner otomatis (butuh pemahaman domain). Detail penuh (abuse case pattern, contoh skrip) di referensi:

> **Referensi lengkap (bundled):** [reference.md](reference.md)

## Kapan load skill ini

- Menguji alur yang punya aturan bisnis: approval multi-step, workflow/state machine, kuota, harga/diskon, pembayaran, multi-tenant.
- Mencari bug yang lolos dari SAST/DAST: workflow skip, race condition, mass-assignment privilege, cross-tenant leak, replay.
- Menyusun abuse case threat-driven berbasis domain, bukan payload generik.

## Kenapa berbeda

Logic flaw = fitur dipakai dengan cara yang tidak diantisipasi, **bukan** input malformed. Scanner tidak paham "harga negatif menghasilkan refund" atau "lompat ke state final tanpa approval". Butuh pemahaman domain + abuse case manual.

## Metodologi

1. **Pahami domain dulu** (§6) — aktor, state, aturan, invariant.
2. Susun **abuse case** per aturan (template §31).
3. Eksekusi terkontrol di staging terotorisasi.
4. Nilai severity berbasis **business impact** (§27), bukan hanya teknis.

## Peta Section Referensi

| Topik | Lihat di doc |
|---|---|
| Kenapa logic testing berbeda | §1 |
| Kategori business-logic vuln | §3 |
| Metodologi threat-driven + abuse case | §4 |
| Pahami business domain dulu | §6 |
| AuthN / AuthZ logic flaw (beyond IDOR) | §7–8 |
| Workflow / state-machine bypass | §9 |
| Input logic & business rule manipulation | §10 |
| Price / quantity / financial logic | §11, §20 |
| Time-based & temporal logic | §12 |
| Race condition & concurrency (Turbo Intruder) | §13 |
| Quota / rate / resource abuse | §14 |
| Coupon / discount / promotion | §15 |
| Identity & account workflow abuse | §16–17 |
| Multi-tenancy & data isolation | §18 |
| Idempotency & replay | §19 |
| File upload/download, search/filter logic | §23–24 |
| AI/ML abuse (jika ada) | §25 |
| Severity (business-impact heavy) | §27 |
| Template report & checklist | §28–29 |
| Abuse case pattern catalog | §31 |

## Aturan

- Hanya di staging/dev terotorisasi; financial/state manipulation = berpotensi destruktif → butuh sign-off.
- Pulihkan state uji; jangan tinggalkan data korup/transaksi palsu.

## Integrasi QA Kit

- Severity & report via [[security-testing-patterns]] + [[security-report-template]].
- Pendamping: [[security-pentest-guide]], [[codebase-security-guide]], [[dev-phase-security-guide]], [[network-security-guide]], [[server-security-guide]].
