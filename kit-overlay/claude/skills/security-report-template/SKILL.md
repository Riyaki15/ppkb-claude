---
name: security-report-template
description: Template laporan security testing markdown standar (security-report.md) yang ditulis ke `./results/securities/<test-name>/`. Pakai saat menjalankan `/imp.security` untuk format report sesuai standar pentesting (CVSS severity + remediation + reproduction).
---

# Security Report Template

Template ini **WAJIB diikuti persis** saat agent generate `./results/securities/<test-name>/security-report.md` lewat `/imp.security`. Format mengikuti standard pentesting deliverable — audience: security team, dev team, management.

## Aturan Strict (WAJIB DIBACA SEBELUM GENERATE)

1. **JANGAN skip section** dari template di bawah, walaupun datanya kosong. Untuk section yang tidak applicable (mis. tidak ada Critical finding), tetap tampilkan section header dengan placeholder `_(tidak ada finding di kategori ini)_`. **Jangan dihapus**.
2. **JANGAN tambah section baru** yang tidak ada di template — meskipun terlihat lebih bagus.
3. **JANGAN ubah format heading atau struktur tabel.**
4. **JANGAN ubah severity scoring** dari yang ditentukan di skill `security-testing-patterns`. CVSS scoring konsisten antar laporan supaya bisa di-compare cross-project.
5. **Boleh ubah konten field** (fill placeholder dengan finding real).
6. **JANGAN copy struktur dari security-report tetangga** di `results/securities/<test-lain>/security-report.md`. Tiap audit boleh punya isi berbeda tapi struktur (header, urutan section, urutan kolom tabel) identik — struktur datang dari skill ini, bukan dari report tetangga.

## Konvensi penting

- **Folder hasil**: `./results/securities/<test-name>/` (sama dengan `/imp.implement`). Filename: `security-report.md` (beda dari `test-report.md` functional testing).
- **Tester name** auto-load dari `.ai-driven-development/qa.md` (key `tester_name`).
- **Test Case ID** format: `SEC<NN>-<OWASP-cat>` (mis. `SEC01-A05`, `SEC02-A07`). NN urut, OWASP-cat = `A01`-`A10` (**OWASP Top 10:2025** — peta dari kode 2021 di skill `security-testing-patterns`).
- **Severity** wajib salah satu dari: `Critical` / `High` / `Medium` / `Low` / `Info` (lihat scoring rubric di bawah).
- **Status**: `Vulnerable` / `Safe` / `Suspicious` (perlu manual verify) / `Not Tested` (out of scope).
- **Reproduction Steps** WAJIB ada untuk setiap Vulnerable finding — supaya dev team bisa reproduce & fix.

## Severity Scoring Rubric

Pakai CVSS-style severity berdasarkan impact:

| Severity | CVSS Range | Kriteria |
|----------|------------|----------|
| **Critical** | 9.0–10.0 | RCE, full DB access, admin takeover, mass data breach |
| **High** | 7.0–8.9 | SQL injection (read), authenticated XSS, privilege escalation, IDOR sensitive data |
| **Medium** | 4.0–6.9 | Reflected XSS, missing security headers, info disclosure, weak auth (no rate limit) |
| **Low** | 0.1–3.9 | Verbose error message, missing best-practice header (Referrer-Policy), version disclosure |
| **Info** | 0.0 | Best practice recommendation, no exploit possible |

## Template lengkap

````markdown
# Security Audit Report

| Field              | Value                                       |
| ------------------ | ------------------------------------------- |
| Title              | Security Audit — {Feature/Endpoint Name}    |
| Tester             | {Tester Name dari .ai-driven-development/qa.md} |
| Audit Date         | {Testing Date}                              |
| Application        | {Application Name}                          |
| Base URL           | {base_url}                                  |
| Scope              | {Scope deskripsi dari user input}           |
| OWASP Standard     | OWASP Top 10:2025                         |
| Authority          | ✅ Izin tertulis ada (verified di /imp.security Langkah 1) |
| Destructive Mode   | {OFF (default) | ON (--destructive flag)}   |
| Spec File          | `tests/security/{test-filename}.spec.ts`    |

---

## Executive Summary

{1-2 paragraf singkat untuk management/non-technical audience. Sebutkan:
- Berapa total finding & severity breakdown
- Risiko utama (high-level, no jargon)
- Recommendation prioritas
}

Contoh:
> Audit security pada fitur Login dan endpoint `/api/users` mendeteksi **3 vulnerability** (1 Critical, 1 High, 1 Medium). Issue terpenting adalah **SQL injection** di form login yang memungkinkan attacker bypass autentikasi tanpa kredensial valid. Disarankan **patch immediate** sebelum deploy ke production.

---

## Findings Summary

| Severity | Count |
|----------|-------|
| Critical | {N} |
| High     | {N} |
| Medium   | {N} |
| Low      | {N} |
| Info     | {N} |
| **Total**| **{N}** |

**Status keseluruhan**: {Vulnerable / Mostly Safe / Safe / Needs Review}

---

## Findings Detail

Group by severity (Critical → Low). Setiap finding punya:

### Critical Findings

#### SEC{NN}-{OWASP-cat}: {Finding Title}

| Field            | Value                                       |
| ---------------- | ------------------------------------------- |
| ID               | SEC{NN}-{OWASP-cat}                         |
| OWASP Category   | {A01-A10} — {Category Name}                 |
| Severity         | Critical                                    |
| CVSS Score       | {9.0-10.0}                                  |
| Status           | Vulnerable                                  |
| Affected Component | {URL/endpoint/form}                       |

**Description**:
{Penjelasan teknis tentang vulnerability — apa yang salah, kenapa berbahaya.}

**Reproduction Steps**:
1. {Step 1}
2. {Step 2}
3. {Expected behavior vs Actual behavior}

**Payload Used**:
```
{payload yang dipakai}
```

**Impact**:
{Dampak kalau vuln di-exploit di production: data breach, account takeover, finance loss, dll.}

**Evidence**:
- Screenshot: {kalau ada — URL S3 dari screenshots.json}
- HTTP Request/Response: {sample request + response yang menunjukkan exploit sukses}

**Remediation**:
{Saran fix konkret untuk dev team. Contoh: "Pakai parameterized query (prepared statement). Jangan concat user input ke SQL string."}

**References**:
- OWASP: {link ke OWASP guide untuk kategori ini}
- CWE: {CWE-XX kalau ada}
- CVE: {kalau related ke known CVE}

---

### High Findings

{Format sama dengan Critical, group per finding.}

_(Kalau tidak ada High finding → tampilkan: "_(tidak ada finding di kategori ini)_")_

---

### Medium Findings

{Format sama.}

---

### Low Findings

{Format sama.}

---

### Info / Best Practice Recommendations

{Format sama, tapi tanpa "Impact" (no exploit possible). Cuma recommendation.}

---

## Out-of-Scope

Section ini list area yang **TIDAK** di-test, supaya pembaca tidak salah asumsi cakupan audit.

- **A09 Logging & Alerting**: out of scope untuk black-box testing — butuh log review internal dengan ops team.
- **TLS/SSL configuration**: butuh tools eksternal (testssl.sh, nmap). Recommendation: jalankan di terminal terpisah.
- **Dependency vulnerability scan**: di kit ini disediakan oleh `imp-claude-kit` `/imp.security` (kit dev), bukan QA black-box.
- **Infrastructure security** (network, server hardening, firewall): out of scope.
- **Social engineering, physical security**: out of scope.
- {Tambahkan area lain yang user request skip atau tidak applicable}

---

## Test Coverage

Section ini menyebut OWASP categories yang **berhasil di-test**, dengan status hasil.

| OWASP Category | Tested? | Findings |
|----------------|---------|----------|
| A01 — Broken Access Control (termasuk SSRF) | ✅ Yes | {N} findings |
| A02 — Security Misconfiguration | ✅ Yes | {N} findings |
| A03 — Software Supply Chain Failures | ⚠️ Partial | {N} findings (SRI & header versi saja; SCA/SBOM di luar black-box) |
| A04 — Cryptographic Failures | ✅ Yes | {N} findings |
| A05 — Injection | ✅ Yes | {N} findings |
| A06 — Insecure Design | ⚠️ Partial | {N} findings (manual review needed) |
| A07 — Authentication Failures | ✅ Yes | {N} findings |
| A08 — Software or Data Integrity Failures (CSRF) | ✅ Yes | {N} findings |
| A09 — Security Logging & Alerting Failures | ❌ Not Tested | (out of scope) |
| A10 — Mishandling of Exceptional Conditions | ✅ Yes | {N} findings |

---

## Authority & Compliance

- **Izin tertulis**: ✅ Confirmed di Langkah 1 `/imp.security` (user konfirm authority).
- **Target**: {staging|dev|localhost} — bukan production. ✅ Verified.
- **Destructive testing**: {OFF | ON} — kalau ON, sebut payload destructive yang dipakai dan data yang ter-affect.
- **Test data**: pakai akun test (`tester_name` dari state file), bukan akun real users.

---

## Recommendations Prioritas

1. **Immediate fix** (Critical & High):
   - {Finding #1} — fix sebelum deploy production
   - {Finding #2} — ...

2. **Short-term** (Medium):
   - {Finding #3} — fix dalam 1-2 sprint

3. **Long-term** (Low & Info):
   - {Finding #4} — best practice improvement

---

## Test Execution Summary

| Metric              | Value                                       |
| ------------------- | ------------------------------------------- |
| Total Test Cases    | {N} (per OWASP category)                    |
| Vulnerable          | {N}                                         |
| Safe                | {N}                                         |
| Suspicious          | {N} (manual verify needed)                  |
| Duration            | {duration}                                  |
| Browser             | Chromium (Desktop Chrome)                   |
| Playwright Version  | {playwright_version}                        |
| Audit Date          | {execution_date}                            |

---

## Appendix A — Payload Library Used

List payload yang dipakai (sebagian dari skill `security-testing-patterns`). Untuk audit transparency.

### A05 Injection — SQL

```
'
" 
' OR '1'='1
admin'--
' UNION SELECT NULL--
{kalau --destructive: tambahkan list destructive payload yang dipakai}
```

### A05 Injection — XSS

```
<script>alert(1)</script>
<img src=x onerror=alert(1)>
{...}
```

{Lanjut per kategori OWASP.}

---

## Appendix B — Full HTTP Logs

Untuk Critical & High findings, sertakan **full request/response** untuk reproduction.

#### SEC{NN}-{OWASP-cat}

**Request**:
```
POST /api/login HTTP/1.1
Host: staging.example.com
Content-Type: application/x-www-form-urlencoded

email=admin'--&password=anything
```

**Response**:
```
HTTP/1.1 200 OK
Set-Cookie: session=<token>; HttpOnly

{"user": {"role": "admin"}, "redirect": "/dashboard"}
```

**Analysis**: SQL comment `--` mengabaikan password check, login sukses sebagai admin tanpa kredensial valid.

---

## Conclusion

{1-2 paragraph kesimpulan teknis untuk dev/security team. Sebutkan:
- Apakah aplikasi siap deploy production? (Ya/Tidak/Conditional)
- Risk highest yang harus prioritas
- Estimasi effort fix (rough)
- Suggestion next audit (mis. setelah fix, re-audit untuk verify; atau audit area lain)
}

---

**Test File Location**: `tests/security/{test-filename}.spec.ts`
**Report Generated**: {report_date}
**Auditor**: {tester_name}
**Methodology**: OWASP Top 10:2025 — black-box testing
````

## Auto-load tester name

Sama dengan skill `test-report-template`:

1. Baca `.ai-driven-development/qa.md` (path relatif ke project root)
2. Cari key `tester_name`
3. Jika ada → pakai langsung tanpa prompt
4. Jika tidak ada → arahkan user ke `/imp.setup`

## Aturan Penting

- **Confidentiality**: report ini berisi vulnerability — handle as **confidential**. Jangan share via channel public (Slack public, email tanpa encryption). Recommend simpan di repo private + share encrypted PDF kalau perlu external.
- **Patch first, disclose later**: kalau finding di-share ke audience luas (vendor, klien), **patch dulu sebelum disclose detail** (responsible disclosure).
- **No real PII**: kalau capture HTTP log untuk Appendix B, **mask** sensitive data (mis. real user email → `user@example.com`, password → `<REDACTED>`).
