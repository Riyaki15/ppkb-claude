---
name: dev-phase-security-guide
description: Panduan security saat fase development (shift-left / DevSecOps) sesuai OWASP DevSecOps, SAMM v2, NIST SSDF, ASVS v4, BSIMM v14. Load saat threat modeling di design, setup dev env aman (secret manager, TLS lokal), pre-commit/pre-push hook, security unit/integration test, atau API security testing selama pengembangan.
---

# Dev-Phase Security Guide — Shift-Left / DevSecOps

Router operasional untuk membangun security **sejak dini di SDLC** (sebelum deploy). Detail penuh (template threat model, konfigurasi hook, contoh test) di referensi:

> **Referensi lengkap (bundled):** [reference.md](reference.md)

## Kapan load skill ini

- Menyusun threat model (STRIDE + abuse case) di fase design sebuah fitur.
- Setup lingkungan dev aman: secret manager (Doppler/1Password/Vault), TLS lokal (mkcert), docker-compose dev.
- Menambah pre-commit / pre-push hook (secret scan, SAST cepat, security unit test).
- Menulis security unit/integration test dan API security test saat pengembangan.

## Posisi di SDLC

Design → Code → Commit → Build → Test. Skill ini meng-cover **dari design sampai test lokal/CI**, melengkapi [[codebase-security-guide]] (static) dan sebelum [[security-pentest-guide]] (runtime post-deploy).

## Prinsip

1. **Shift-left:** temukan & perbaiki di titik termurah (sebelum merge/deploy).
2. **Secret tidak pernah masuk VCS**; gunakan secret manager + `.env.example` committed, `.env` gitignored.
3. **Automated gate:** hook & CI mem-block regresi security, bukan mengandalkan review manual saja.

## Peta Section Referensi

| Topik | Lihat di doc |
|---|---|
| Posisi dokumen di SDLC | §1 |
| Prinsip shift-left & DevSecOps | §2 |
| Lingkup development-phase security | §3 |
| Threat modeling di design (STRIDE, abuse case, DFD, trust boundary) | §4 |
| Secure local dev env (Doppler/1Password/Vault, mkcert, docker-compose) | §5 |
| IDE integration & real-time feedback | §6 |
| Pre-commit & pre-push hook (husky, secret scan, SAST) | §7 |
| Security unit testing (Jest/pytest/JUnit tag) | §8 |
| Security integration testing | §9 |
| API security testing saat dev (Spectral, 42Crunch, ZAP daemon) | §10 |
| AuthN & session testing saat dev (jwt_tool, session fixation) | §11 |

## Integrasi QA Kit

- Melengkapi functional test (`/imp.plan` → `/imp.implement`) dengan gate security pre-merge.
- Severity & report via [[security-testing-patterns]] + [[security-report-template]].
- Pendamping: [[codebase-security-guide]], [[logic-security-guide]], [[security-pentest-guide]].
