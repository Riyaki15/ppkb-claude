---
name: codebase-security-guide
description: Panduan audit security source code / repository (SAST + SCA + secret scanning) sesuai OWASP Code Review Guide, ASVS v4, SAMM v2, CWE/SANS Top 25, NIST SSDF, SLSA. Load saat mengaudit kode untuk pola rawan (SQLi, deserialization, hardcoded secret, injection), memilih tool SAST/SCA per bahasa, atau me-review dependency & supply chain.
---

# Codebase Security Guide — Static Code / Repo Audit

Router operasional untuk security review **white-box** pada source code & repository (bukan runtime). Detail penuh (contoh VULN vs SECURE per bahasa, perintah tool) di referensi:

> **Referensi lengkap (bundled):** [reference.md](reference.md)

## Kapan load skill ini

- Me-review diff/PR atau seluruh repo untuk pola kode rawan sebelum merge.
- Setup SAST, SCA (dependency audit), dan secret scanning di repo atau CI.
- Menilai supply-chain risk (dependency, lockfile, SLSA provenance).

## Lingkup: Code vs Runtime

- **Skill ini (static):** baca kode & konfigurasi tanpa menjalankan serangan — pola injection, crypto lemah, secret ter-hardcode, dependency rentan.
- **Pendamping (runtime):** [[security-pentest-guide]] untuk black-box; [[dev-phase-security-guide]] untuk pengujian saat dev.

## Aturan

1. Audit hanya pada repo yang Anda berwenang akses.
2. Secret yang ditemukan **jangan di-paste ke report/log**; rujuk lokasi (file:line) + rotasi, jangan reproduksi nilainya.
3. Finding kode dipetakan ke CWE + severity konsisten (lihat [[security-report-template]]).

## Kategori Audit

- Input handling & injection (SQL/command/template/deserialization).
- AuthN/AuthZ di kode, session & token handling.
- Kriptografi (algoritma, RNG, key management).
- Secret & config management (hardcoded credential, `.env` ter-commit).
- Dependency / SCA & supply chain.

## Peta Section Referensi

| Topik | Lihat di doc |
|---|---|
| Lingkup code vs runtime pentest | §2 |
| Kategori code security testing | §3 |
| Tools matrix quick reference | §4 |
| Pengujian per bahasa (JS/TS, Python, Java/Kotlin, PHP, Go, dll) — pola VULN vs SECURE | §5 |
| SAST: ESLint-security, Semgrep, Bandit, SpotBugs/FindSecBugs, gosec, PHPStan/Psalm | §5 |
| SCA: npm/pnpm audit, Snyk, OSV-Scanner, pip-audit, OWASP Dependency-Check | §5 |
| Secret scanning & supply chain / SLSA | §4–5 |

## Integrasi QA Kit

- Dipakai saat review kode pendukung temuan `/imp.security`.
- Severity & report via [[security-testing-patterns]] + [[security-report-template]].
- Pendamping: [[dev-phase-security-guide]], [[logic-security-guide]], [[network-security-guide]], [[server-security-guide]].
