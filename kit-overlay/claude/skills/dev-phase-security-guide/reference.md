# Panduan Lengkap Pengujian Security Aplikasi pada Fase Development

> **Versi:** 1.0
> **Tanggal:** 2026-06-12
> **Author:** QA Security Team — Mochamad Fajar (Senior QA Pentest)
> **Acuan:** OWASP DevSecOps Guideline, OWASP SAMM v2, NIST SSDF (SP 800-218), OWASP ASVS v4.0, BSIMM v14, ISO/IEC 27001:2022 A.8.25–A.8.32
> **Dokumen pendamping:**
> - [security-pentest-guide.md](security-pentest-guide.md) — runtime/black-box pentest (post-deploy)
> - [codebase-security-guide.md](codebase-security-guide.md) — static code/repo audit

---

## Daftar Isi

1. [Pendahuluan & Posisi Dokumen ini di SDLC](#1-pendahuluan--posisi-dokumen-ini-di-sdlc)
2. [Prinsip Shift-Left & DevSecOps](#2-prinsip-shift-left--devsecops)
3. [Lingkup: Development Phase Security](#3-lingkup-development-phase-security)
4. [Threat Modeling di Fase Design](#4-threat-modeling-di-fase-design)
5. [Local Development Environment Setup (Secure)](#5-local-development-environment-setup-secure)
6. [IDE Integration & Real-time Security Feedback](#6-ide-integration--real-time-security-feedback)
7. [Pre-commit & Pre-push Hook](#7-pre-commit--pre-push-hook)
8. [Security Unit Testing](#8-security-unit-testing)
9. [Security Integration Testing](#9-security-integration-testing)
10. [API Security Testing during Development](#10-api-security-testing-during-development)
11. [Authentication & Session Testing during Dev](#11-authentication--session-testing-during-dev)
12. [Frontend Security Testing during Dev](#12-frontend-security-testing-during-dev)
13. [Backend Security Testing during Dev](#13-backend-security-testing-during-dev)
14. [Database Security Testing during Dev](#14-database-security-testing-during-dev)
15. [Container & Dev Environment Security](#15-container--dev-environment-security)
16. [Protocol-Specific Security Testing](#16-protocol-specific-security-testing)
17. [Mobile App Security Testing during Dev](#17-mobile-app-security-testing-during-dev)
18. [Manual Browser-based Security Testing](#18-manual-browser-based-security-testing)
19. [Mocking, Test Data & Security Fixture](#19-mocking-test-data--security-fixture)
20. [Security Regression in Dev Branch](#20-security-regression-in-dev-branch)
21. [Internal Bug Bash & Mini Red Team](#21-internal-bug-bash--mini-red-team)
22. [CI/CD Feedback Loop untuk Developer](#22-cicd-feedback-loop-untuk-developer)
23. [Workflow Kolaborasi Dev ↔ QA Security](#23-workflow-kolaborasi-dev--qa-security)
24. [Template Report Dev-Phase Security Testing](#24-template-report-dev-phase-security-testing)
25. [Checklist Dev-Phase Security](#25-checklist-dev-phase-security)
26. [Aturan Etis & Hard Block](#26-aturan-etis--hard-block)
27. [Lampiran A — Quick Reference Tools per Fase Dev](#27-lampiran-a--quick-reference-tools-per-fase-dev)
28. [Lampiran B — Referensi](#28-lampiran-b--referensi)

---

## 1. Pendahuluan & Posisi Dokumen ini di SDLC

### 1.1 Posisi di Antara 3 Dokumen Security

Project ini sekarang punya 3 dokumen security yang saling melengkapi:

```
┌────────────────────────────────────────────────────────────────┐
│                      SOFTWARE DEVELOPMENT LIFECYCLE             │
└────────────────────────────────────────────────────────────────┘

   Plan ──► Design ──► Develop ──► Test ──► Deploy ──► Operate
              │           │          │         │           │
              ▼           ▼          ▼         ▼           ▼
       ┌──────────┐  ┌─────────────────────┐  ┌──────────────────┐
       │ Threat   │  │   DEV-PHASE         │  │ RUNTIME PENTEST  │
       │ Modeling │  │   (dokumen ini)     │  │ (security-       │
       └──────────┘  │                     │  │  pentest-guide)  │
                     │   + Code Security   │  └──────────────────┘
                     │   (codebase-        │
                     │    security-guide)  │
                     └─────────────────────┘
```

| Dokumen | Fase | Object | Approach |
|---------|------|--------|----------|
| [codebase-security-guide.md](codebase-security-guide.md) | Develop → Test | Source code, dependency, IaC, container | Static — analisa tanpa eksekusi |
| **dev-phase-security-guide.md** (ini) | **Develop → Test** | **Aplikasi running di local/dev environment** | **Interactive — kolaborasi dev ↔ QA, fast feedback** |
| [security-pentest-guide.md](security-pentest-guide.md) | Test → Deploy | Aplikasi running di staging | Black-box — final pentest |

### 1.2 Tujuan Dokumen ini

Dokumen ini fokus pada **security testing aktif saat aplikasi masih dalam development** — bukan kode statis (sudah ada di codebase-security-guide), bukan juga aplikasi sudah deploy ke staging (security-pentest-guide). Tujuan utama:

1. **Catch vulnerability sedini mungkin** — saat developer masih nulis code, lebih murah & cepat fix.
2. **Collaborative testing** — QA Security ↔ Developer ↔ DevOps bekerja sama.
3. **Fast feedback loop** — finding di-report dalam menit, bukan minggu.
4. **Test partial features** — feature branch yang belum complete bisa di-test.
5. **Real-time guidance** — IDE plugin, pre-commit hook, pair-pentesting session.
6. **Security as Quality** — security test jadi bagian dari unit/integration test suite.

### 1.3 Beda dengan Pentest Tradisional

| Aspek | Pentest Tradisional | Dev-Phase Security (ini) |
|-------|--------------------|-----------------------|
| Kapan | Pre-release / Quarterly | Setiap commit / PR / sprint |
| Durasi | 2–4 minggu | 5 menit – beberapa jam per session |
| Target | Aplikasi lengkap di staging | Feature branch, local dev, partial feature |
| Tester | Eksternal / dedicated security team | Internal dev + QA Security pair |
| Output | Big report 50+ halaman | Quick finding di PR / Jira / Slack |
| Reproduction | Manual replay | Automated test case |
| Approach | Black-box / Grey-box | White-box (tester punya akses code + design doc) |
| Coverage | Sample endpoint | Per-feature systematic |
| False positive | Low (sudah validated) | Higher (early stage) |
| Cost per finding | High | Low |
| Time-to-fix | 1–4 minggu | Hari yang sama / 1–2 hari |

### 1.4 Audience

| Role | Section relevan |
|------|-----------------|
| **Developer** | 4–13, 18–20, 23 |
| **QA Security Engineer** | All sections |
| **DevSecOps Engineer** | 5–7, 15, 22 |
| **Tech Lead** | 2–4, 21, 23 |
| **Scrum Master / PM** | 2, 23, 25 |

---

## 2. Prinsip Shift-Left & DevSecOps

### 2.1 Cost of Fixing Vulnerability per Fase

Berdasarkan IBM Systems Sciences Institute & Ponemon studies:

| Fase Ditemukan | Relative Cost | Time to Fix |
|----------------|---------------|-------------|
| Design / Requirement | 1x | Hours |
| Development (code) | 6.5x | Hours – 1 day |
| **Testing (dev-phase)** | **15x** | **1–3 days** |
| QA / Pentest pre-release | 40x | 1–2 weeks |
| Production / Post-deploy | 100–640x | Weeks – months |
| Post-breach (regulatory + reputational) | 1000x+ | Months – years |

**Insight:** dev-phase security catch vuln dengan cost 15× — masih jauh lebih murah daripada catch di pentest pre-release (40×) atau production (100×+).

### 2.2 Prinsip Inti

| Prinsip | Penjelasan |
|---------|------------|
| **Shift Left** | Security check di pindah ke fase lebih awal — design, code, dev |
| **Shift Right** | Tetap monitor runtime (observability, RASP) — komplemen, bukan ganti |
| **Security as Code** | Policy & test ditulis sebagai code (versioned, reviewed) |
| **Fast Feedback** | Developer dapat security feedback dalam < 5 menit (idealnya seconds di IDE) |
| **Automation First** | Manual hanya untuk hal yang tidak bisa auto-detect (business logic) |
| **Defense in Depth** | Multiple layer — pre-commit + CI + runtime monitoring |
| **Fail Securely** | Default: deny / safe state kalau ada error |
| **Least Privilege** | Tester & dev env pakai minimum permission |
| **No Production Data in Dev** | Pakai synthetic data — kebocoran dev env tidak expose user real |
| **Reproducible Build** | Build deterministic — security finding mudah replicate |

### 2.3 DevSecOps Loop (continuous)

```
    ┌──────────────────────────────────────────────────────────┐
    │                                                          │
    │  PLAN ──► CODE ──► BUILD ──► TEST ──► RELEASE ──► DEPLOY │
    │   ▲                                                  │   │
    │   │                                                  │   │
    │   └────── OPERATE ◄────── MONITOR ◄──────────────────┘   │
    │                                                          │
    │  Security ditanam di SETIAP step, bukan satu fase        │
    └──────────────────────────────────────────────────────────┘
```

### 2.4 Anti-Pattern yang Harus Dihindari

⛔ **Don't:**
- Security gate yang block dev tanpa feedback yang clear & actionable
- Security tool tanpa documentation cara fix (developer frustrated)
- Manual security review di akhir sprint (terlalu late)
- Security team yang silo, tidak ngobrol dengan dev
- Compliance-driven (checkbox) tanpa real risk understanding
- "Security is somebody else's problem" mindset
- Security finding tanpa severity context (semua = critical = noise)
- Tool sprawl — 20 security tools yang tidak di-correlate

✅ **Do:**
- Provide auto-fix kalau mungkin (Snyk, Dependabot)
- Documentation per finding dengan code example
- Security champion per team (dev yang volunteer)
- Pair security session — QA + dev sit together
- Risk-based prioritization
- Threat model bersama saat design
- Metric-driven (mean time to fix, finding per sprint)

---

## 3. Lingkup: Development Phase Security

### 3.1 Aktivitas yang Ter-cover

| Kategori | Aktivitas |
|----------|-----------|
| **Pre-coding** | Threat modeling, security requirement, design review |
| **During coding** | IDE plugin feedback, pair pentest, security code snippet |
| **Pre-commit** | Lint security, secret scan, format |
| **Post-commit** | Local SAST/DAST quick scan |
| **Pre-merge** | PR security check, manual code review, feature branch test |
| **Pre-release** | Security regression suite, smoke test |

### 3.2 Environment Coverage

| Env | Karakteristik | Yang Boleh Di-test |
|-----|---------------|-------------------|
| **Local dev** (laptop developer) | Volatile, mock data | Full test (destructive OK kalau pakai mock DB) |
| **Feature branch CI env** | Spinup per branch, ephemeral | Full test (env akan teardown) |
| **Dev shared env** | Shared antar dev, data semi-real | Non-destructive, no DoS |
| **QA env** | Stable, integration test | Full security test (destructive OK kalau backup) |
| **Staging** | Production-like | Pentest formal — lihat [security-pentest-guide.md](security-pentest-guide.md) |
| **Production** | ⛔ JANGAN test | Hanya monitoring + WAF |

### 3.3 Yang TIDAK di-cover Dokumen Ini

- Static code analysis (lihat [codebase-security-guide.md](codebase-security-guide.md))
- Final pentest staging (lihat [security-pentest-guide.md](security-pentest-guide.md))
- Production monitoring & incident response (dokumen ops separate)
- Compliance audit (dokumen GRC separate)
- Physical security
- HR / training program

---

## 4. Threat Modeling di Fase Design

### 4.1 Kapan Lakukan Threat Modeling

Idealnya **setiap fitur baru / refactor besar** di-threat-model **sebelum coding**. Effort 30 menit – 2 jam tergantung complexity. Output: list potensi threat + mitigasi planned.

### 4.2 Tools

| Tool | Use Case |
|------|----------|
| **OWASP Threat Dragon** | Free, web-based, STRIDE |
| **Microsoft Threat Modeling Tool** | Free Windows tool, STRIDE |
| **IriusRisk** | Enterprise, auto-generate threat dari diagram |
| **ThreatModeler** | Enterprise |
| **pytm** | Threat model as code (Python) |
| **Markdown + Mermaid** | Lightweight, versioned di repo |

### 4.3 Lightweight Threat Model — Template

Simpan di `docs/threat-models/<feature>.md` per fitur:

```markdown
# Threat Model: <Feature Name>

## Context
**Feature:** <deskripsi singkat>
**Sprint:** <sprint number>
**Stakeholder:** <PO name>
**Designer:** <author>
**Date:** YYYY-MM-DD

## Data Flow Diagram
```mermaid
graph LR
    User[User Browser] -->|HTTPS| LB[Load Balancer]
    LB --> API[REST API]
    API --> DB[(PostgreSQL)]
    API --> Redis[(Redis Cache)]
    API --> S3[S3 Storage]
```

## Assets
| Asset | Sensitivity | Owner |
|-------|-------------|-------|
| User PII | High | User |
| Auth token | High | System |
| Audit log | Medium | Compliance |

## Trust Boundaries
1. Internet ↔ LB
2. LB ↔ API (internal network)
3. API ↔ DB (internal VPC)

## STRIDE Analysis

### Spoofing
- **T1**: User identity bisa dipalsukan via stolen session
  - Mitigation: HttpOnly + Secure cookie, session rotate post-login, IP binding optional

### Tampering
- **T2**: Request body bisa dimodifikasi attacker
  - Mitigation: HTTPS, server-side validation, signed payload untuk sensitive op

### Repudiation
- **T3**: User deny transaction
  - Mitigation: Audit log immutable, signed action confirmation

### Information Disclosure
- **T4**: Error stack trace expose internal info
  - Mitigation: Generic error response, full log only di server

### Denial of Service
- **T5**: API di-flood request
  - Mitigation: Rate limit (100 req/min/IP), CAPTCHA pada login, circuit breaker

### Elevation of Privilege
- **T6**: User biasa akses endpoint admin
  - Mitigation: RBAC server-side check, JWT claim verification

## Abuse Case
- **A1**: Attacker pakai stolen token untuk akses data user lain
  - Detection: anomaly login (geo, device fingerprint)
  - Response: force logout all session, password reset

## Test Plan
- [ ] Test session fixation (T1)
- [ ] Test mass assignment di POST `/api/users` (T2)
- [ ] Test audit log existence per action (T3)
- [ ] Test error response untuk SQL injection input (T4)
- [ ] Test rate limit login endpoint (T5)
- [ ] Test endpoint admin dengan token user biasa (T6)
```

### 4.4 STRIDE Quick Reference

Lihat detail di [codebase-security-guide.md Section 14.3](codebase-security-guide.md#143-threat-modeling-stride). STRIDE = Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege.

---

## 5. Local Development Environment Setup (Secure)

### 5.1 Komponen Dev Environment

```
┌────────────────────────────────────────────────────────────────┐
│              SECURE LOCAL DEV STACK                            │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  [Dev Laptop]                                                  │
│   ├─ IDE + Security Plugin (Snyk, SonarLint, Semgrep)          │
│   ├─ pre-commit hook (gitleaks, lint, format)                  │
│   ├─ Local secret manager (doppler, 1Password CLI, Vault)      │
│   │                                                            │
│   ├─ Containerized stack (docker-compose / kind / minikube)    │
│   │   ├─ App container (hot reload)                            │
│   │   ├─ DB container (synthetic data)                         │
│   │   ├─ Redis / Cache                                         │
│   │   ├─ Mock external API (WireMock / MockServer)             │
│   │   └─ Proxy (Burp / mitmproxy) — opt in                     │
│   │                                                            │
│   ├─ Security testing tools                                    │
│   │   ├─ Browser DevTools (Lighthouse, Security panel)         │
│   │   ├─ Postman / Insomnia + security tests                   │
│   │   ├─ OWASP ZAP Daemon mode                                 │
│   │   └─ Playwright security spec                              │
│   │                                                            │
│   └─ Observability                                             │
│       └─ Local log viewer (Grafana, console)                   │
└────────────────────────────────────────────────────────────────┘
```

### 5.2 Secret Management di Local

⛔ **JANGAN:**
- `.env` di-commit ke repo (walaupun .env.example OK)
- Hardcode secret di IDE config / launch.json
- Pass secret via command argument (history)
- Pakai password sama untuk dev & prod
- Share dev secret di Slack/email plain text

✅ **DO:**

**Option 1 — Local Secret Manager:**
```bash
# Doppler
doppler login
doppler setup
doppler run -- npm start

# 1Password CLI
op signin
op run --env-file=.env.template -- npm start

# HashiCorp Vault (local dev mode)
vault server -dev
export VAULT_ADDR=http://127.0.0.1:8200
vault kv put secret/myapp jwt_secret=xxx
```

**Option 2 — .env yang generated dari template:**
```bash
# .env.example (committed)
JWT_SECRET=<from-vault>
DATABASE_URL=postgres://dev:dev@localhost:5432/myapp_dev

# Script generate .env dari Vault
./scripts/gen-env.sh > .env  # gitignored
```

**Option 3 — Direnv:**
```bash
# .envrc (gitignored)
export JWT_SECRET=$(op read "op://Dev/JWT/secret")
export DATABASE_URL="postgres://dev:dev@localhost:5432/dev"
```

### 5.3 Dev Environment via docker-compose

```yaml
# docker-compose.dev.yml
version: '3.8'
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile.dev
    environment:
      - NODE_ENV=development
      - JWT_SECRET=${JWT_SECRET}  # dari .env atau direnv
      - DATABASE_URL=postgres://app:app@db:5432/appdb
    volumes:
      - .:/app
      - /app/node_modules  # exclude
    ports:
      - "3000:3000"
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_healthy }

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: app
      POSTGRES_USER: app
      POSTGRES_DB: appdb
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
    volumes:
      - ./scripts/init-db.sql:/docker-entrypoint-initdb.d/init.sql

  redis:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]

  # Mock external service
  mock-api:
    image: wiremock/wiremock:latest
    ports:
      - "8089:8080"
    volumes:
      - ./mocks:/home/wiremock

  # Optional — security testing proxy
  zap:
    image: zaproxy/zap-stable
    profiles: ["security-test"]  # only spin up when needed
    command: zap.sh -daemon -host 0.0.0.0 -port 8090 -config api.disablekey=true
    ports:
      - "8090:8090"
```

Run normal:
```bash
docker compose -f docker-compose.dev.yml up
```

Run dengan security proxy aktif:
```bash
docker compose -f docker-compose.dev.yml --profile security-test up
```

### 5.4 Host File Manipulation untuk Realistic Dev

```bash
# /etc/hosts (Mac/Linux) atau C:\Windows\System32\drivers\etc\hosts (Win)
127.0.0.1   app.local
127.0.0.1   api.app.local
127.0.0.1   admin.app.local
```

Lalu setup local TLS dengan **mkcert**:
```bash
mkcert -install
mkcert app.local api.app.local admin.app.local
# Generate: app.local+2.pem, app.local+2-key.pem
```

Sekarang test HTTPS-only behavior (HSTS, secure cookie) di local.

---

## 6. IDE Integration & Real-time Security Feedback

### 6.1 IDE Plugin Recommended

| IDE | Plugin / Extension | Function |
|-----|--------------------|----------|
| **VS Code** | Snyk Security | SAST + SCA real-time |
| **VS Code** | Semgrep | Custom rule SAST |
| **VS Code** | SonarLint | SonarQube rules |
| **VS Code** | gitleaks (extension) | Secret detect saat save |
| **VS Code** | Bearer | Sensitive data flow |
| **VS Code** | CodeQL | Microsoft research-grade analysis |
| **VS Code** | OWASP Top 10 (Snyk) | Educational + scan |
| **VS Code** | Better Comments + TODO Tree | Tag `// SECURITY:` |
| **JetBrains** | Snyk Plugin | SAST + SCA |
| **JetBrains** | Qodana | SonarQube alternative |
| **JetBrains** | Built-in inspections | Default enable security |
| **JetBrains** | SecurityCodeScan (.NET) | .NET SAST |
| **Vim/Neovim** | ALE + LSP | Linter integration |
| **Vim/Neovim** | coc-snyk | Snyk untuk Vim |

### 6.2 Setup VS Code untuk Security

`.vscode/extensions.json` (committed ke repo):
```json
{
  "recommendations": [
    "snyk-security.snyk-vulnerability-scanner",
    "semgrep.semgrep",
    "sonarsource.sonarlint-vscode",
    "redhat.vscode-yaml",
    "ms-azuretools.vscode-docker",
    "bearer.bearer-vscode",
    "github.vscode-github-actions"
  ]
}
```

`.vscode/settings.json`:
```json
{
  "snyk.advanced.autoScanOpenSourceSecurity": true,
  "snyk.codeSecurityEnabled": true,
  "snyk.iacEnabled": true,
  "semgrep.scan.autoRunOnSave": true,
  "sonarlint.rules": {
    "javascript:S5852": { "level": "on" },
    "javascript:S2068": { "level": "on" }
  },
  "files.watcherExclude": {
    "**/node_modules/**": true
  },
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}
```

### 6.3 Live Sample — Developer Workflow

**Developer write code:**
```typescript
// File: src/api/users.ts
app.get('/api/users/:id', async (req, res) => {
  const user = await db.query(
    `SELECT * FROM users WHERE id = ${req.params.id}`  // ⚠️
  );
  res.json(user);
});
```

**Saat save (`Ctrl+S`):**
- Snyk highlight line dengan red squiggle
- Hover → "SQL Injection (CWE-89): user input concatenated into SQL query"
- Quick fix → "Convert to parameterized query"
- Code action menerapkan fix:

```typescript
app.get('/api/users/:id', async (req, res) => {
  const user = await db.query(
    'SELECT * FROM users WHERE id = $1',
    [req.params.id]
  );
  res.json(user);
});
```

### 6.4 Editor Snippet untuk Security

Tambahkan ke `.vscode/snippets/security.code-snippets`:

```json
{
  "Parameterized Query (Node Postgres)": {
    "prefix": "sec-pgquery",
    "body": [
      "await db.query('SELECT * FROM ${1:table} WHERE ${2:column} = \\$1', [${3:param}]);"
    ]
  },
  "Bcrypt Hash Password": {
    "prefix": "sec-bcrypt",
    "body": [
      "import bcrypt from 'bcrypt';",
      "const hash = await bcrypt.hash(${1:password}, 12);"
    ]
  },
  "Validate URL (SSRF Protection)": {
    "prefix": "sec-urlvalidate",
    "body": [
      "import { URL } from 'url';",
      "const allowed = ${1:['api.partner.com']};",
      "const parsed = new URL(${2:userUrl});",
      "if (!allowed.includes(parsed.hostname)) throw new Error('Not allowed');",
      "if (/^(127\\.|10\\.|172\\.(1[6-9]|2[0-9]|3[01])\\.|192\\.168\\.)/.test(parsed.hostname))",
      "  throw new Error('Internal IP blocked');"
    ]
  }
}
```

Developer ngetik `sec-pgquery` + Tab → auto-expand.

---

## 7. Pre-commit & Pre-push Hook

### 7.1 Tujuan

- **Pre-commit**: catch issue sebelum bahkan masuk git history (cheapest)
- **Pre-push**: full check sebelum upload ke remote
- **Commit-msg**: enforce convention

### 7.2 Setup pre-commit (Universal)

Install `pre-commit` framework:
```bash
pip install pre-commit
pre-commit install                # install hook
pre-commit install --hook-type pre-push
pre-commit install --hook-type commit-msg
```

`.pre-commit-config.yaml` lengkap:
```yaml
default_install_hook_types: [pre-commit, pre-push, commit-msg]
repos:
  # === Universal hygiene ===
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v4.5.0
    hooks:
      - id: check-merge-conflict
      - id: check-added-large-files
        args: ['--maxkb=500']
      - id: detect-private-key
      - id: check-yaml
      - id: check-json
      - id: end-of-file-fixer
      - id: trailing-whitespace

  # === Secret scanning ===
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.18.0
    hooks:
      - id: gitleaks

  - repo: https://github.com/Yelp/detect-secrets
    rev: v1.4.0
    hooks:
      - id: detect-secrets
        args: ['--baseline', '.secrets.baseline']
        exclude: package-lock.json|pnpm-lock.yaml

  # === SAST (fast — pre-commit) ===
  - repo: https://github.com/returntocorp/semgrep
    rev: v1.50.0
    hooks:
      - id: semgrep
        args: ['--config=p/secrets', '--config=p/owasp-top-ten', '--error', '--quiet']

  # === Linter (security ruleset) ===
  - repo: https://github.com/pre-commit/mirrors-eslint
    rev: v9.0.0
    hooks:
      - id: eslint
        files: \.(js|jsx|ts|tsx)$
        additional_dependencies:
          - eslint@9
          - eslint-plugin-security
          - '@typescript-eslint/parser'
          - '@typescript-eslint/eslint-plugin'

  # === Bahasa-spesifik ===
  # Python
  - repo: https://github.com/PyCQA/bandit
    rev: 1.7.5
    hooks:
      - id: bandit
        args: ['-r', 'src', '-ll']

  # Dockerfile
  - repo: https://github.com/hadolint/hadolint
    rev: v2.12.0
    hooks:
      - id: hadolint-docker

  # === Pre-push (full check) ===
  - repo: local
    hooks:
      - id: full-sast
        name: Full SAST scan
        entry: semgrep --config=auto --error
        language: system
        stages: [pre-push]
        pass_filenames: false

      - id: sca-check
        name: Dependency CVE check
        entry: pnpm audit --audit-level=high
        language: system
        stages: [pre-push]
        pass_filenames: false

  # === Commit msg ===
  - repo: https://github.com/commitizen-tools/commitizen
    rev: v3.13.0
    hooks:
      - id: commitizen
        stages: [commit-msg]
```

### 7.3 Husky + lint-staged (Node project)

```json
// package.json
{
  "scripts": {
    "prepare": "husky"
  },
  "lint-staged": {
    "*.{js,ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{json,md,yml}": [
      "prettier --write"
    ]
  }
}
```

```bash
# .husky/pre-commit
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

# Secret scan
gitleaks protect --staged --verbose

# Lint staged files
npx lint-staged

# Quick SAST (only staged)
npx semgrep --config=p/owasp-top-ten --error
```

```bash
# .husky/pre-push
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

# Full SCA
pnpm audit --audit-level=moderate

# Full SAST
npx semgrep ci

# Run security unit tests
pnpm test:security
```

### 7.4 Bypass Hook — Aturan

⛔ **JANGAN bypass `--no-verify`** kecuali:
1. Emergency hotfix yang signed-off security manager
2. False positive yang documented di `.gitleaks.toml` / `.semgrepignore`
3. Tool itself broken (rare)

Kalau bypass, **wajib** create ticket follow-up.

---

## 8. Security Unit Testing

### 8.1 Konsep

Security unit test = test yang **memverifikasi behavior security per function/method** secara isolated. Sama seperti unit test normal, tapi assert pada security property.

### 8.2 Apa yang Di-test

| Property | Contoh Assert |
|----------|---------------|
| Input validation | `expect(() => fn(MALICIOUS_INPUT)).toThrow()` |
| Output sanitization | `expect(escape(xssPayload)).not.toContain('<script>')` |
| Authorization check | `expect(canAccess(userRole, resource)).toBe(false)` |
| Crypto correctness | `expect(hash).not.toBe(plaintext)` |
| Secret not leaked | `expect(serialized).not.toContain(password)` |
| Default deny | `expect(checkPermission(unknown)).toBe(false)` |
| Constant-time comparison | mock timing → expect uniform |

### 8.3 Contoh — Node.js (Jest)

```typescript
// src/utils/sanitize.ts
import DOMPurify from 'isomorphic-dompurify';
export const sanitizeHtml = (input: string) => DOMPurify.sanitize(input);

// src/utils/sanitize.security.spec.ts
import { sanitizeHtml } from './sanitize';

describe('sanitizeHtml — XSS prevention', () => {
  const XSS_PAYLOADS = [
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '<svg onload=alert(1)>',
    'javascript:alert(1)',
    '<iframe src="javascript:alert(1)">',
    '"><script>alert(1)</script>',
  ];

  test.each(XSS_PAYLOADS)('strips XSS payload: %s', (payload) => {
    const result = sanitizeHtml(payload);
    expect(result).not.toMatch(/<script/i);
    expect(result).not.toMatch(/onerror=/i);
    expect(result).not.toMatch(/onload=/i);
    expect(result).not.toMatch(/javascript:/i);
  });

  test('preserves safe HTML', () => {
    expect(sanitizeHtml('<b>bold</b> text')).toContain('<b>bold</b>');
  });
});
```

### 8.4 Contoh — Authorization (RBAC)

```typescript
// src/auth/rbac.ts
const POLICY = {
  admin: ['read:*', 'write:*', 'delete:*'],
  user: ['read:own', 'write:own'],
  guest: [],
};

export const can = (role: string, action: string, resource: string, owner?: string, requester?: string) => {
  const perms = POLICY[role] ?? [];
  if (perms.includes(`${action}:*`)) return true;
  if (perms.includes(`${action}:own`) && owner === requester) return true;
  return false;
};

// src/auth/rbac.security.spec.ts
describe('RBAC — least privilege', () => {
  test('admin can do everything', () => {
    expect(can('admin', 'delete', 'users', 'u1', 'admin1')).toBe(true);
  });

  test('user CANNOT delete', () => {
    expect(can('user', 'delete', 'users', 'u1', 'u1')).toBe(false);
  });

  test('user can read OWN data', () => {
    expect(can('user', 'read', 'profile', 'u1', 'u1')).toBe(true);
  });

  test('user CANNOT read OTHER user data', () => {
    expect(can('user', 'read', 'profile', 'u1', 'u2')).toBe(false);
  });

  test('guest CANNOT do anything', () => {
    expect(can('guest', 'read', 'anything')).toBe(false);
  });

  test('unknown role CANNOT do anything (default deny)', () => {
    expect(can('hacker' as any, 'read', 'anything')).toBe(false);
  });

  test('SQL injection in role string = default deny', () => {
    expect(can("admin' OR '1'='1", 'delete', 'users')).toBe(false);
  });
});
```

### 8.5 Contoh — Crypto

```typescript
// src/crypto/password.ts
import bcrypt from 'bcrypt';
export const hashPassword = (plain: string) => bcrypt.hash(plain, 12);
export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);

// src/crypto/password.security.spec.ts
describe('password hashing', () => {
  test('hash is NOT plaintext', async () => {
    const hash = await hashPassword('secret123');
    expect(hash).not.toBe('secret123');
    expect(hash).not.toContain('secret123');
  });

  test('hash starts with bcrypt prefix', async () => {
    const hash = await hashPassword('secret123');
    expect(hash).toMatch(/^\$2[aby]\$/);
  });

  test('different salt → different hash for same password', async () => {
    const h1 = await hashPassword('secret');
    const h2 = await hashPassword('secret');
    expect(h1).not.toBe(h2);
  });

  test('verify correct password', async () => {
    const hash = await hashPassword('secret');
    expect(await verifyPassword('secret', hash)).toBe(true);
  });

  test('reject wrong password', async () => {
    const hash = await hashPassword('secret');
    expect(await verifyPassword('wrong', hash)).toBe(false);
  });

  test('reject SQL injection input', async () => {
    const hash = await hashPassword("admin' OR '1'='1");
    expect(await verifyPassword('anything', hash)).toBe(false);
  });
});
```

### 8.6 Contoh — Python (pytest)

```python
# tests/security/test_input_validation.py
import pytest
from app.validators import validate_email, validate_url

SQL_INJECTION = [
    "admin' OR '1'='1",
    "'; DROP TABLE users--",
    "1' UNION SELECT NULL--",
]

XSS = [
    "<script>alert(1)</script>",
    "javascript:alert(1)",
    "<img src=x onerror=alert(1)>",
]

SSRF = [
    "http://localhost",
    "http://127.0.0.1",
    "http://169.254.169.254/",
    "file:///etc/passwd",
]

class TestEmailValidation:
    @pytest.mark.parametrize("payload", SQL_INJECTION + XSS)
    def test_rejects_malicious_input(self, payload):
        with pytest.raises(ValueError):
            validate_email(payload)

    def test_accepts_valid_email(self):
        assert validate_email("user@example.com") is True

class TestURLValidation:
    @pytest.mark.parametrize("payload", SSRF)
    def test_rejects_ssrf(self, payload):
        with pytest.raises(SecurityError):
            validate_url(payload)
```

### 8.7 Contoh — Java (JUnit)

```java
// src/test/java/security/AuthorizationTest.java
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class AuthorizationTest {
    @Test
    void userCannotAccessAdminResource() {
        User user = new User("u1", Role.USER);
        Resource adminPanel = new Resource("/admin");
        assertThrows(AccessDeniedException.class,
            () -> authService.checkAccess(user, adminPanel));
    }

    @Test
    void defaultDenyForUnknownRole() {
        User hacker = new User("h1", null);
        assertFalse(authService.canAccess(hacker, new Resource("/")));
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "admin' OR '1'='1",
        "../../../etc/passwd",
        "<script>alert(1)</script>"
    })
    void rejectMaliciousInput(String input) {
        assertThrows(ValidationException.class,
            () -> userService.findByUsername(input));
    }
}
```

### 8.8 Run Security Test Terpisah

```bash
# Tag security test untuk dijalankan terpisah
# Jest
pnpm test --testPathPattern='.*\.security\.spec\.ts$'

# pytest
pytest tests/security/

# JUnit (tag-based)
mvn test -Dgroups="security"
```

---

## 9. Security Integration Testing

### 9.1 Konsep

Integration test = beberapa unit di-test bersama dengan dependency real (atau realistic mock). Security integration test = verify behavior security di **boundary integration** (controller ↔ service ↔ DB, atau API client ↔ external service).

### 9.2 Yang Di-test

| Boundary | Test Case |
|----------|-----------|
| **HTTP ↔ Controller** | CORS, CSRF token, security headers |
| **Controller ↔ Service** | Authorization propagation, audit log |
| **Service ↔ DB** | Parameterized query, transaction isolation, SQL injection |
| **API ↔ External** | URL whitelist, TLS verify, timeout |
| **App ↔ Cache** | Cache poisoning, key isolation per tenant |
| **App ↔ Queue** | Message validation, replay protection |
| **App ↔ File system** | Path traversal, permission, quota |

### 9.3 Contoh — Express + SuperTest

```typescript
// tests/integration/auth.security.spec.ts
import request from 'supertest';
import { app } from '../../src/app';
import { db } from '../../src/db';

describe('Auth endpoint — security', () => {
  beforeEach(async () => {
    await db.query('DELETE FROM users');
    await db.query(
      `INSERT INTO users (username, password_hash) VALUES ($1, $2)`,
      ['admin', await bcrypt.hash('correct_pass', 12)]
    );
  });

  test('rate limit: 6th login attempt blocked', async () => {
    for (let i = 0; i < 5; i++) {
      await request(app).post('/login').send({ username: 'admin', password: 'wrong' });
    }
    const res = await request(app).post('/login').send({ username: 'admin', password: 'wrong' });
    expect(res.status).toBe(429);
  });

  test('SQL injection in username — fails safely', async () => {
    const res = await request(app)
      .post('/login')
      .send({ username: "admin' OR '1'='1", password: 'any' });
    expect(res.status).toBe(401);
    expect(res.body).not.toContain('SQL'); // no error leak
  });

  test('security headers present', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-frame-options']).toBeDefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['strict-transport-security']).toMatch(/max-age=\d+/);
    expect(res.headers['content-security-policy']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined(); // hide framework
  });

  test('CSRF token validation', async () => {
    const res = await request(app)
      .post('/api/users/update')
      .set('Cookie', 'session=valid-session-token')
      .send({ name: 'new' });
    // tanpa CSRF token → reject
    expect(res.status).toBe(403);
  });

  test('CORS — block disallowed origin', async () => {
    const res = await request(app)
      .options('/api/users')
      .set('Origin', 'https://evil.com');
    expect(res.headers['access-control-allow-origin']).not.toBe('https://evil.com');
  });

  test('session cookie attributes', async () => {
    const res = await request(app)
      .post('/login')
      .send({ username: 'admin', password: 'correct_pass' });
    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Secure/);
    expect(cookie).toMatch(/SameSite=Strict|Lax/);
  });

  test('IDOR — user A cannot access user B data', async () => {
    const tokenA = await login('userA');
    const userBId = await createUser('userB');
    const res = await request(app)
      .get(`/api/users/${userBId}/profile`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(403);
  });
});
```

### 9.4 Contoh — Spring Boot Integration

```java
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
class UserApiSecurityTest {
    @Autowired MockMvc mvc;

    @Test
    @WithMockUser(roles = "USER")
    void user_cannot_access_admin_endpoint() throws Exception {
        mvc.perform(get("/api/admin/users"))
           .andExpect(status().isForbidden());
    }

    @Test
    @WithAnonymousUser
    void unauthenticated_request_redirects_to_login() throws Exception {
        mvc.perform(get("/api/users/me"))
           .andExpect(status().isUnauthorized());
    }

    @Test
    void security_headers_present() throws Exception {
        mvc.perform(get("/"))
           .andExpect(header().exists("X-Content-Type-Options"))
           .andExpect(header().string("X-Frame-Options", "DENY"))
           .andExpect(header().exists("Strict-Transport-Security"));
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "admin' OR '1'='1",
        "'; DROP TABLE users--",
        "../../../etc/passwd"
    })
    void malicious_input_safely_handled(String payload) throws Exception {
        mvc.perform(post("/api/search")
              .param("q", payload))
           .andExpect(status().isBadRequest())
           .andExpect(jsonPath("$.error").doesNotExist()); // no leak
    }
}
```

### 9.5 Setup Test Database Aman

```typescript
// tests/setup.ts
import { execSync } from 'child_process';

beforeAll(async () => {
  // Pakai test DB terpisah
  process.env.DATABASE_URL = 'postgres://test:test@localhost:5433/test_db';

  // Reset & seed
  execSync('npx prisma migrate reset --force --skip-seed');
  await seedTestData();
});

afterAll(async () => {
  await db.end();
});

// Pastikan NO production data
beforeEach(async () => {
  const isTest = await db.query("SELECT current_database()");
  if (!isTest.rows[0].current_database.includes('test')) {
    throw new Error('SAFETY: Refusing to run on non-test DB');
  }
});
```

---

## 10. API Security Testing during Development

### 10.1 Tools

| Tool | Use Case | License |
|------|----------|---------|
| **Postman** | Manual API + automated tests | Free + Paid |
| **Insomnia** | API client + scripting | Free + Paid |
| **Bruno** | Git-friendly API client | Free OSS |
| **Hoppscotch** | Browser-based API client | Free OSS |
| **Newman** | Postman CLI runner | Free OSS |
| **HTTPie** | CLI API client | Free OSS |
| **curl** | Universal CLI | Free |
| **Burp Suite (Community)** | Manual proxy intercept | Free + Paid |
| **OWASP ZAP** | Automated DAST + manual proxy | Free OSS |
| **mitmproxy** | Programmable proxy | Free OSS |
| **Charles Proxy** | GUI proxy (Mac) | Paid |
| **OWASP ZAP API Daemon** | Scriptable in CI | Free OSS |
| **APIsec / Salt Security** | API-focused scanner | Paid |
| **42Crunch** | API security platform | Paid |
| **Kiterunner** | API discovery | Free OSS |
| **ffuf** | API endpoint fuzzing | Free OSS |
| **arjun** | Parameter discovery | Free OSS |
| **GraphQL Voyager** | GraphQL schema viewer | Free OSS |
| **InQL** | GraphQL audit tool | Free OSS |
| **graphw00f** | GraphQL fingerprint | Free OSS |
| **RestAssured** (Java) | API test framework | Free OSS |
| **Pact** | Contract testing | Free OSS |

### 10.2 OWASP API Security Top 10 (2023)

| Kode | Risk |
|------|------|
| **API1:2023** | Broken Object Level Authorization (BOLA / IDOR) |
| **API2:2023** | Broken Authentication |
| **API3:2023** | Broken Object Property Level Authorization (mass assignment) |
| **API4:2023** | Unrestricted Resource Consumption (DoS via large payload) |
| **API5:2023** | Broken Function Level Authorization |
| **API6:2023** | Unrestricted Access to Sensitive Business Flow |
| **API7:2023** | Server Side Request Forgery (SSRF) |
| **API8:2023** | Security Misconfiguration |
| **API9:2023** | Improper Inventory Management (shadow API, old version) |
| **API10:2023** | Unsafe Consumption of APIs (trust external API blindly) |

### 10.3 Postman — Security Test Snippet

Di Postman "Tests" tab per request:

```javascript
// Test: response time reasonable (DoS detection)
pm.test("Response < 2000ms", () => {
  pm.expect(pm.response.responseTime).to.be.below(2000);
});

// Test: rate limiting active
pm.test("Rate limit header present", () => {
  pm.response.to.have.header("X-RateLimit-Limit");
  pm.response.to.have.header("X-RateLimit-Remaining");
});

// Test: no sensitive data in response
pm.test("Password not in response", () => {
  pm.expect(pm.response.text()).to.not.match(/password/i);
  pm.expect(pm.response.text()).to.not.match(/\$2[aby]\$/); // bcrypt hash
});

// Test: security headers
pm.test("Security headers", () => {
  pm.response.to.have.header("X-Content-Type-Options");
  pm.expect(pm.response.headers.get("X-Content-Type-Options")).to.equal("nosniff");
  pm.expect(pm.response.headers.get("X-Frame-Options")).to.be.oneOf(["DENY", "SAMEORIGIN"]);
});

// Test: no verbose error
pm.test("No stack trace in error response", () => {
  if (pm.response.code >= 500) {
    pm.expect(pm.response.text()).to.not.match(/at \w+\.\w+ \(.*\.js:\d+/);
    pm.expect(pm.response.text()).to.not.match(/Traceback/);
    pm.expect(pm.response.text()).to.not.match(/Exception/);
  }
});

// Test: CORS strict
pm.test("CORS not wildcard for credentialed API", () => {
  const cors = pm.response.headers.get("Access-Control-Allow-Origin");
  if (pm.response.headers.get("Access-Control-Allow-Credentials") === "true") {
    pm.expect(cors).to.not.equal("*");
  }
});

// IDOR test — sequential ID
pm.test("Cannot access other user's resource", () => {
  pm.expect(pm.response.code).to.be.oneOf([403, 404]);
});
```

### 10.4 Postman Collection — Security Suite Pattern

Buat collection `Security Tests` dengan structure:

```
Security Tests Collection
├── 1. Auth
│   ├── Login (positive)
│   ├── Login (SQL injection payload)
│   ├── Login (brute force x10)
│   ├── Login (XSS payload)
│   └── Session — check cookie attributes
├── 2. Authorization
│   ├── Access admin endpoint as user
│   ├── IDOR — sequential ID
│   ├── IDOR — UUID guess (low confidence)
│   └── Mass assignment — extra field
├── 3. Input Validation
│   ├── SQL injection — every param
│   ├── XSS — reflected
│   ├── Command injection
│   ├── Path traversal
│   └── XXE
├── 4. Rate Limiting
│   ├── Burst 100 req/sec
│   └── Sustained load
├── 5. Headers & Config
│   ├── Security headers check
│   ├── CORS preflight
│   ├── HTTP methods enumeration (OPTIONS, TRACE)
│   └── Server header disclosure
└── 6. Business Logic
    ├── Negative value boundary
    ├── Race condition (parallel)
    └── Workflow skip
```

Run dengan Newman CLI di CI:
```bash
newman run security-tests.postman_collection.json \
  -e dev.postman_environment.json \
  --reporters cli,htmlextra \
  --reporter-htmlextra-export results/security-report.html
```

### 10.5 OpenAPI / Swagger — Security Audit

Audit API spec sebelum implement:

```bash
# OpenAPI linter — Spectral (Stoplight)
npm i -g @stoplight/spectral-cli
spectral lint openapi.yaml --ruleset .spectral.yml

# 42Crunch CLI
42c-conformance-scan --api openapi.yaml
```

`.spectral.yml` custom rule:
```yaml
extends: ["spectral:oas"]
rules:
  # Setiap endpoint wajib punya security definition
  operation-security-defined:
    severity: error
    given: "$.paths[*][*]"
    then:
      field: security
      function: truthy

  # Tidak boleh ada API key di query string
  no-apikey-in-query:
    severity: error
    given: "$.components.securitySchemes[*]"
    then:
      function: pattern
      functionOptions:
        notMatch: "{in: query}"
```

### 10.6 OWASP ZAP API — Daemon Mode untuk Dev

ZAP berjalan sebagai daemon, dipanggil dari script test:

```bash
# Run ZAP daemon
zap.sh -daemon -port 8090 -config api.disablekey=true &

# Tunggu ZAP ready
until curl -s http://localhost:8090/JSON/core/view/version/ | grep -q version; do sleep 1; done

# Spider target
curl "http://localhost:8090/JSON/spider/action/scan/?url=http://localhost:3000"

# Active scan
curl "http://localhost:8090/JSON/ascan/action/scan/?url=http://localhost:3000"

# Wait for finish
while [ "$(curl -s http://localhost:8090/JSON/ascan/view/status/ | jq -r .status)" != "100" ]; do
  sleep 5
done

# Get alerts
curl http://localhost:8090/JSON/core/view/alerts/ > zap-alerts.json
```

### 10.7 ZAP Baseline Scan — Docker

Quick scan tiap PR (cocok untuk feature branch):
```bash
docker run -v $(pwd):/zap/wrk/:rw \
  -t zaproxy/zap-stable zap-baseline.py \
  -t http://host.docker.internal:3000 \
  -r zap-baseline-report.html \
  -m 5 \
  -T 60
```

### 10.8 mitmproxy — Programmable Interception

Powerful untuk dev: write Python script untuk modify request/response on-the-fly.

```python
# scripts/inject_security_headers_check.py
from mitmproxy import http

REQUIRED_HEADERS = [
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Strict-Transport-Security',
    'Content-Security-Policy',
]

def response(flow: http.HTTPFlow) -> None:
    missing = [h for h in REQUIRED_HEADERS if h not in flow.response.headers]
    if missing:
        print(f"[MISSING] {flow.request.url} → {missing}")

    # Inject XSS test ke response (untuk verify escape)
    # flow.response.text = flow.response.text.replace('PLACEHOLDER', '<script>alert(1)</script>')
```

```bash
mitmproxy -s scripts/inject_security_headers_check.py --mode reverse:http://localhost:3000
```

---

## 11. Authentication & Session Testing during Dev

### 11.1 Test Case Wajib (per Sprint Fitur Auth)

| ID | Test | Tools |
|----|------|-------|
| AUTH-D1 | Login dengan credential valid | Postman / curl |
| AUTH-D2 | Login dengan credential salah | Postman |
| AUTH-D3 | Rate limit aktif (10x salah → 429) | Newman script |
| AUTH-D4 | Account lockout setelah brute force | Manual |
| AUTH-D5 | Username enumeration (compare error msg) | Burp Comparer |
| AUTH-D6 | Session cookie attributes (Secure, HttpOnly, SameSite) | Browser DevTools |
| AUTH-D7 | Session rotate post-login (no fixation) | Burp / curl |
| AUTH-D8 | Session timeout berlaku | Manual + timer |
| AUTH-D9 | Logout invalidate session | curl test ulang |
| AUTH-D10 | Password reset token expiry & single-use | Postman |
| AUTH-D11 | JWT signature verification | jwt.io + curl |
| AUTH-D12 | JWT `alg: none` attack ditolak | jwt_tool |
| AUTH-D13 | MFA bypass attempt | Manual |
| AUTH-D14 | OAuth state parameter validation | Browser intercept |
| AUTH-D15 | Concurrent session policy consistent | Multi-browser |

### 11.2 Tools Khusus Auth

| Tool | Use Case |
|------|----------|
| **jwt.io** | Decode/encode JWT online |
| **jwt_tool** | JWT attack CLI tool |
| **Burp JWT Editor** | Burp extension for JWT |
| **OAuth Debugger** | https://oauthdebugger.com/ |
| **OAuth 2.0 Authorization Server** | local test IdP |
| **Keycloak** | Self-hosted OAuth/OIDC |
| **Authlogic** | OAuth testing |
| **Hydra** (Ory) | OAuth2 + OIDC provider |
| **mitmproxy** | Intercept OAuth flow |

### 11.3 JWT Attack Test

```bash
# Install jwt_tool
git clone https://github.com/ticarpi/jwt_tool && cd jwt_tool
pip install -r requirements.txt

# Decode token
python jwt_tool.py <token>

# Test alg:none attack
python jwt_tool.py <token> -X a

# Test known key (HS256 brute force)
python jwt_tool.py <token> -C -d /path/to/wordlist.txt

# Inject payload
python jwt_tool.py <token> -T

# Run all attack mode (test environment only!)
python jwt_tool.py <token> -M at -t http://localhost:3000/api/me \
  -rh "Authorization: Bearer <token>"
```

**Expected:** server reject semua tampered token.

### 11.4 Session Fixation Test (curl)

```bash
# 1. Get session cookie BEFORE login
PRE_COOKIE=$(curl -i http://localhost:3000/ | grep 'Set-Cookie' | head -1)
echo "Pre-login: $PRE_COOKIE"

# 2. Login (kirim cookie tadi)
curl -i -c cookies.txt -b cookies.txt \
  http://localhost:3000/login \
  -d 'username=admin&password=pass'

# 3. Check cookie setelah login
POST_COOKIE=$(grep 'session' cookies.txt | awk '{print $7}')
echo "Post-login: $POST_COOKIE"

# Verify: session ID HARUS BERBEDA antara pre & post
```

### 11.5 Cookie Audit (Browser DevTools)

```javascript
// Run di Console
document.cookie.split(';').forEach(c => {
  console.log(c.trim());
});

// Via Application tab → Cookies → check column:
// - Secure: ✅
// - HttpOnly: ✅
// - SameSite: Strict / Lax
// - Expires: reasonable
```

### 11.6 OAuth/OIDC Flow Test

```bash
# 1. Initiate auth flow
open "http://localhost:3000/auth/oauth?state=RANDOMSTATE123"

# 2. Setelah callback, verify:
#    - state parameter sama dengan yang dikirim (CSRF protection)
#    - code di-exchange via POST (bukan GET)
#    - access_token tidak muncul di URL (implicit flow deprecated)

# 3. Inspect via mitmproxy untuk lihat full flow
mitmproxy --mode reverse:http://localhost:3000
```

---

## 12. Frontend Security Testing during Dev

### 12.1 Tools

| Tool | Use Case |
|------|----------|
| **Browser DevTools** | Built-in security panel |
| **Lighthouse** | Audit security + perf |
| **CSP Evaluator** | https://csp-evaluator.withgoogle.com/ |
| **SecurityHeaders.com** | Header audit |
| **Mozilla Observatory** | https://observatory.mozilla.org/ |
| **Retire.js** | Frontend lib CVE |
| **DOMPurify** | Sanitization library + test |
| **CSP Wizard** | CSP builder |
| **WebGoat / Juice Shop** | Practice target |
| **DOMParser** | Test parsing safely |

### 12.2 CSP (Content Security Policy) Testing

```html
<!-- ❌ VULN — unsafe-inline + unsafe-eval -->
<meta http-equiv="Content-Security-Policy"
      content="default-src 'self' 'unsafe-inline' 'unsafe-eval'">

<!-- ✅ SECURE — strict with nonce -->
<meta http-equiv="Content-Security-Policy"
      content="default-src 'self';
               script-src 'self' 'nonce-RANDOM123';
               style-src 'self' 'nonce-RANDOM123';
               img-src 'self' data: https:;
               connect-src 'self' https://api.example.com;
               frame-ancestors 'none';
               base-uri 'self';
               form-action 'self';
               upgrade-insecure-requests;">
```

**Test CSP:**
```bash
# Online: copy CSP → paste ke https://csp-evaluator.withgoogle.com/
# CLI dengan csp-evaluator-cli
npm i -g csp-evaluator-cli
csp-evaluator --policy "default-src 'self'; ..."
```

**Test report-only mode dulu sebelum enforce:**
```html
<meta http-equiv="Content-Security-Policy-Report-Only" content="...">
```

Browser akan kirim violation report ke `report-uri` tanpa block — bagus untuk dev catch issue tanpa break feature.

### 12.3 Subresource Integrity (SRI)

```html
<!-- ❌ VULN — script CDN tanpa SRI -->
<script src="https://cdn.example.com/lib.js"></script>

<!-- ✅ SECURE — SRI hash -->
<script src="https://cdn.example.com/lib.js"
        integrity="sha384-abc123..."
        crossorigin="anonymous"></script>
```

**Generate SRI hash:**
```bash
# Online: https://www.srihash.org/
# CLI
curl -s https://cdn.example.com/lib.js | openssl dgst -sha384 -binary | openssl base64 -A
```

### 12.4 Lighthouse Security Audit

```bash
# CLI
npm i -g lighthouse
lighthouse http://localhost:3000 --only-categories=best-practices --output=html --output-path=./lighthouse.html

# Programmatic (Node)
const lighthouse = require('lighthouse');
const result = await lighthouse('http://localhost:3000', {
  onlyCategories: ['best-practices'],
});
```

Check di laporan section "Best Practices":
- HTTPS ✅
- No `target="_blank"` tanpa `rel="noopener"`
- No vulnerable JS lib
- CSP set
- Source maps tidak expose di production

### 12.5 Browser Security Panel (DevTools)

Chrome/Edge DevTools → **Security** tab:
- Cert validity
- Mixed content
- TLS version

DevTools → **Application** → **Cookies**:
- Verify Secure, HttpOnly, SameSite flags

DevTools → **Network** → click request → **Headers**:
- Verify CSP, HSTS, X-Frame-Options

DevTools → **Console** filter `CSP`:
- Lihat CSP violation di dev

### 12.6 React/Vue/Angular — Common Anti-Pattern

**React `dangerouslySetInnerHTML`:**
```jsx
// ❌ VULN
<div dangerouslySetInnerHTML={{ __html: userContent }} />

// ✅ SECURE — sanitize dulu
import DOMPurify from 'dompurify';
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userContent) }} />

// ✅ BEST — render as text
<div>{userContent}</div>
```

**Vue `v-html`:**
```vue
<!-- ❌ VULN -->
<div v-html="userContent"></div>

<!-- ✅ SECURE -->
<div>{{ userContent }}</div>
<!-- atau sanitize -->
<div v-html="sanitize(userContent)"></div>
```

**Angular `[innerHTML]`:**
```typescript
// Angular auto-sanitize, tapi DomSanitizer.bypassSecurityTrustHtml BAHAYA
// ❌ VULN
this.html = this.sanitizer.bypassSecurityTrustHtml(userInput);

// ✅ SECURE — let Angular sanitize default
this.html = userInput;
```

### 12.7 Frontend Routing Security

```javascript
// React Router
<Route path="/admin" element={
  <RequireRole role="admin">  // ✅ Check role
    <AdminPanel />
  </RequireRole>
} />

// ⚠️ Tapi frontend check = UI guard saja, BUKAN security
// Server-side check tetap MANDATORY
```

### 12.8 Local Storage / IndexedDB Security

```javascript
// ❌ VULN — JWT di localStorage rentan XSS
localStorage.setItem('token', jwt);

// ✅ SECURE — pakai HttpOnly cookie (set dari server)
// JWT tetap aman dari JS, di-handle browser
```

### 12.9 Browser Extension untuk QA Security

| Extension | Use Case |
|-----------|----------|
| **Wappalyzer** | Tech stack detection |
| **Cookie-Editor** | Edit cookie cepat |
| **EditThisCookie** | Cookie management |
| **Modify Header Value** | Inject custom header |
| **Tamper Data** | Modify request |
| **HackBar** | Web security toolbar |
| **Web Developer** | Disable JS, view cookies, etc |
| **CSP Evaluator** | Live CSP analysis |
| **HTTPS Everywhere** | Force HTTPS (deprecated, built-in browser sekarang) |
| **OWASP Penetration Testing Kit** | OWASP-curated extension |

---

## 13. Backend Security Testing during Dev

### 13.1 Local Backend Test Workflow

```
┌──────────────────────────────────────────┐
│ Dev start backend (npm run dev)          │
│   ↓                                      │
│ Backend exposes :3000                    │
│   ↓                                      │
│ Run security smoke test                  │
│   ↓                                      │
│ Iteration: fix → re-run                  │
└──────────────────────────────────────────┘
```

### 13.2 Smoke Test Script (Bash)

`scripts/security-smoke.sh`:
```bash
#!/bin/bash
set -e
BASE_URL=${BASE_URL:-http://localhost:3000}

echo "== Security Smoke Test =="

# 1. Security headers
echo "[1/6] Headers"
HEADERS=$(curl -sI "$BASE_URL")
for h in "X-Content-Type-Options" "X-Frame-Options" "Strict-Transport-Security"; do
  if echo "$HEADERS" | grep -qi "$h"; then
    echo "  ✅ $h present"
  else
    echo "  ❌ $h MISSING"
    EXIT=1
  fi
done

# 2. SQL injection (login)
echo "[2/6] SQL Injection — login"
RES=$(curl -s -X POST "$BASE_URL/login" \
  -d "username=admin' OR '1'='1&password=any" \
  -o /dev/null -w "%{http_code}")
if [ "$RES" = "401" ]; then
  echo "  ✅ Rejected (401)"
else
  echo "  ❌ Unexpected: $RES"
  EXIT=1
fi

# 3. Rate limit
echo "[3/6] Rate Limit — login burst"
for i in {1..15}; do
  CODE=$(curl -s -o /dev/null -w "%{http_code}" \
    -X POST "$BASE_URL/login" -d "username=a&password=b")
done
if [ "$CODE" = "429" ]; then
  echo "  ✅ Rate limit kick in (429)"
else
  echo "  ⚠️  No rate limit (last: $CODE)"
fi

# 4. Verbose error
echo "[4/6] Error Disclosure"
RES=$(curl -s "$BASE_URL/api/nonexistent")
if echo "$RES" | grep -qiE "stack|trace|at \w+\.\w+ \("; then
  echo "  ❌ Stack trace leaked"
  EXIT=1
else
  echo "  ✅ No stack trace"
fi

# 5. CORS
echo "[5/6] CORS"
CORS=$(curl -sI -H "Origin: https://evil.com" "$BASE_URL/api/users" | grep -i "access-control-allow-origin")
if echo "$CORS" | grep -q "evil.com"; then
  echo "  ❌ CORS allows evil.com"
  EXIT=1
else
  echo "  ✅ CORS strict"
fi

# 6. Default credential
echo "[6/6] Default Credentials"
for cred in "admin:admin" "admin:password" "root:root"; do
  CODE=$(curl -s -o /dev/null -w "%{http_code}" \
    -X POST "$BASE_URL/login" -d "username=${cred%:*}&password=${cred#*:}")
  if [ "$CODE" = "200" ]; then
    echo "  ❌ Default credential WORKS: $cred"
    EXIT=1
  fi
done
echo "  ✅ No default credential works"

exit ${EXIT:-0}
```

Run sebelum push:
```bash
chmod +x scripts/security-smoke.sh
./scripts/security-smoke.sh
```

### 13.3 Backend Logging Audit

Sensitive data **TIDAK BOLEH** di-log:
- Password (plain atau hashed)
- Credit card number
- JWT token / API key full
- Session ID
- PII detail (NIK, KK, alamat lengkap)
- Authorization header full

```javascript
// ❌ VULN
logger.info(`Login attempt: ${JSON.stringify(req.body)}`);
// → password masuk log

// ✅ SECURE
const { password, ...safe } = req.body;
logger.info('Login attempt', { ...safe, password: '[REDACTED]' });
```

### 13.4 Background Job Security

```javascript
// Background queue (Bull, BullMQ, Sidekiq)
// ❌ VULN — eksekusi job dengan input user tanpa validation
queue.add('processFile', { filename: req.body.filename });
// Worker: exec(`process ${data.filename}`)

// ✅ SECURE
const sanitized = path.basename(req.body.filename);
if (!/^[a-zA-Z0-9_.-]+$/.test(sanitized)) throw new Error();
queue.add('processFile', { filename: sanitized });
```

---

## 14. Database Security Testing during Dev

### 14.1 Local DB Hardening

```yaml
# docker-compose.dev.yml
db:
  image: postgres:16-alpine
  environment:
    POSTGRES_PASSWORD: ${DB_PASSWORD}    # bukan plaintext
    POSTGRES_USER: app_dev
    POSTGRES_DB: app_dev
    POSTGRES_INITDB_ARGS: "--auth-host=scram-sha-256"  # modern auth
  ports:
    - "127.0.0.1:5432:5432"  # bind localhost only (not 0.0.0.0)
  volumes:
    - ./scripts/init-db.sql:/docker-entrypoint-initdb.d/init.sql
    - ./scripts/dev-data.sql:/docker-entrypoint-initdb.d/seed.sql
```

`init-db.sql` — minimum privilege user:
```sql
-- Create role app dengan minimum privilege
CREATE ROLE app_user WITH LOGIN PASSWORD 'dev-pass';
GRANT CONNECT ON DATABASE app_dev TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;

-- App TIDAK boleh DROP/CREATE TABLE
REVOKE CREATE ON SCHEMA public FROM app_user;

-- App TIDAK boleh access pg_catalog secara intim
REVOKE ALL ON pg_user, pg_authid FROM app_user;
```

### 14.2 Test Query Logging (Catch SQLi pattern)

PostgreSQL config dev:
```conf
# postgresql.conf
log_statement = 'all'
log_min_duration_statement = 0
log_line_prefix = '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h '
```

Lalu inspect log:
```bash
docker exec db tail -f /var/lib/postgresql/data/pg_log/postgresql.log
```

Cari pattern berbahaya:
- Query tanpa parameter (`WHERE id = 123` literal, bukan `WHERE id = $1`)
- Query dengan UNION dari input user
- DROP/ALTER dari app user

### 14.3 Synthetic Test Data (Bukan Production Dump)

⛔ **NEVER** pakai dump production di dev. Gunakan synthetic data generator.

```typescript
// scripts/seed-dev.ts
import { faker } from '@faker-js/faker';
faker.locale = 'id_ID';

const users = Array.from({ length: 100 }, () => ({
  username: faker.internet.userName(),
  email: faker.internet.email(),
  password_hash: bcrypt.hashSync('dev_password', 12),
  nik: faker.string.numeric(16),  // synthetic NIK
  phone: faker.phone.number('+62 8##-####-####'),
  address: faker.location.streetAddress(),
}));

await db.insert(users).into('users');
```

### 14.4 Database Migration Audit

Setiap migration di-review:

| Check | Risiko |
|-------|--------|
| `DROP TABLE` / `DROP COLUMN` | Data loss |
| `ALTER TABLE` tanpa transaction | Inconsistent state |
| Default password di seed | Auth bypass |
| Missing `NOT NULL` | NULL bypass |
| Missing FK constraint | Orphan record, integrity |
| Missing UNIQUE constraint di email/username | Duplicate user |
| Index missing pada kolom WHERE | DoS via slow query |

### 14.5 Row Level Security (PostgreSQL)

```sql
-- Enable RLS — multi-tenant safety net
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY user_orders ON orders
  FOR ALL
  USING (user_id = current_setting('app.user_id')::int);

-- App set per request:
SET app.user_id = 123;
SELECT * FROM orders;  -- hanya return order user 123
```

Test RLS:
```sql
SET app.user_id = 1;
SELECT * FROM orders;  -- expect: hanya order user 1
SET app.user_id = 999;
SELECT * FROM orders;  -- expect: kosong (atau hanya order user 999)
```

---

## 15. Container & Dev Environment Security

### 15.1 Dockerfile Dev — Best Practice

```dockerfile
# Dockerfile.dev
FROM node:20-alpine@sha256:abc...  # pin digest

# Non-root user
RUN addgroup -g 1001 app && adduser -D -u 1001 -G app app

WORKDIR /app

# Install dep as root (cache layer)
COPY --chown=app:app package*.json pnpm-lock.yaml ./
RUN npm i -g pnpm@8 && pnpm install --frozen-lockfile

# Switch to non-root
USER app

COPY --chown=app:app . .

EXPOSE 3000
CMD ["pnpm", "dev"]
```

### 15.2 Scan Dev Image

```bash
# Build dev image
docker build -f Dockerfile.dev -t myapp:dev .

# Scan dengan Trivy
trivy image --severity HIGH,CRITICAL myapp:dev

# Hadolint Dockerfile
hadolint Dockerfile.dev

# Dockle (CIS)
dockle myapp:dev
```

### 15.3 Docker Compose Security

```yaml
# docker-compose.dev.yml
services:
  app:
    # ✅ Resource limit (prevent runaway)
    deploy:
      resources:
        limits: { memory: 1G, cpus: '1.0' }

    # ✅ Read-only filesystem
    read_only: true
    tmpfs:
      - /tmp
      - /app/node_modules/.cache

    # ✅ Drop capabilities
    cap_drop: [ALL]

    # ✅ No privileged
    privileged: false

    # ✅ Security options
    security_opt:
      - no-new-privileges:true

    # ✅ User non-root
    user: "1001:1001"

    # ✅ Network isolation
    networks:
      - internal

networks:
  internal:
    internal: true   # tidak bisa akses internet
  public:
    # ada untuk service yang perlu egress
```

### 15.4 Kubernetes Dev Cluster (kind/minikube)

```yaml
# kind-config.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
    kubeadmConfigPatches:
      - |
        kind: ClusterConfiguration
        apiServer:
          extraArgs:
            audit-log-path: "/var/log/audit.log"
            audit-policy-file: "/etc/kubernetes/audit-policy.yaml"
```

```bash
# Spin up local cluster
kind create cluster --config kind-config.yaml

# Apply manifest dengan PodSecurityStandard restricted
kubectl label namespace default pod-security.kubernetes.io/enforce=restricted

# Scan manifest
kubectl-score score k8s/*.yaml
kubesec scan k8s/deployment.yaml
trivy config k8s/
```

### 15.5 Devcontainer (VS Code)

`.devcontainer/devcontainer.json`:
```json
{
  "name": "Secure Node Dev",
  "image": "mcr.microsoft.com/devcontainers/typescript-node:20",
  "features": {
    "ghcr.io/devcontainers-contrib/features/gitleaks": {},
    "ghcr.io/devcontainers-contrib/features/semgrep": {},
    "ghcr.io/devcontainers-contrib/features/trivy": {}
  },
  "postCreateCommand": "pre-commit install && pnpm install",
  "remoteUser": "node",
  "runArgs": [
    "--cap-drop=ALL",
    "--security-opt=no-new-privileges:true"
  ],
  "mounts": [
    "source=${localEnv:HOME}/.gitconfig,target=/home/node/.gitconfig,type=bind,readonly"
  ]
}
```

### 15.6 Network Isolation untuk Dev

```bash
# Custom network — block egress kecuali registry
docker network create --internal app-internal

# Container hanya bisa komunikasi internal
docker run --network app-internal ...

# Untuk akses internet selektif, pakai proxy
docker run --env HTTPS_PROXY=http://corporate-proxy:8080 ...
```

---

## 16. Protocol-Specific Security Testing

### 16.1 REST API

Sudah covered di [Section 10](#10-api-security-testing-during-development).

### 16.2 GraphQL

**Risiko khusus GraphQL:**
- Introspection leak schema
- Query depth DoS
- Field-level authorization bypass
- Batching attack (mass query)
- Resource exhaustion (alias overload)

**Tools:**

| Tool | Use Case |
|------|----------|
| **InQL** (Burp ext) | GraphQL audit |
| **GraphQL Voyager** | Visualize schema |
| **graphw00f** | Fingerprint GraphQL server |
| **clairvoyance** | Recover schema even saat introspection disabled |
| **GraphQL Cop** | Audit tool |
| **gqlAttack** | Pentest framework |

**Test:**
```bash
# Detect introspection enabled
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ __schema { types { name } } }"}'
# Expect production: disabled. Dev: OK enabled.

# Query depth DoS test
DEPTH=$(printf 'a { %.0s' {1..100})'a'$(printf '} %.0s' {1..100})
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d "{\"query\":\"{ user { friends { $DEPTH } } }\"}"
# Expect: reject (max depth limit)

# Alias overload
curl -X POST ... -d '{"query":"{ a1:user(id:1){name} a2:user(id:1){name} ... a1000:... }"}'
# Expect: rate limit / max query complexity
```

**Mitigation di code:**
```javascript
// Apollo Server
import depthLimit from 'graphql-depth-limit';
import { costAnalysis } from 'graphql-cost-analysis';

new ApolloServer({
  schema,
  validationRules: [
    depthLimit(7),
    costAnalysis({ maximumCost: 1000 }),
  ],
  introspection: process.env.NODE_ENV !== 'production',
});
```

### 16.3 WebSocket

**Risiko:**
- Origin check missing (CSWSH — Cross-Site WebSocket Hijacking)
- No auth on connect
- Message injection
- DoS via flood

**Test:**
```javascript
// Test CSWSH — buka WS dari origin attacker
// browser console di evil.com:
const ws = new WebSocket('wss://target.com/ws');
ws.onopen = () => ws.send('cmd:delete_account');
// Expect: server reject (origin check)
```

**Mitigation:**
```javascript
// ws (Node)
import { WebSocketServer } from 'ws';
const wss = new WebSocketServer({
  port: 8080,
  verifyClient: (info, cb) => {
    const origin = info.origin;
    const allowed = ['https://app.example.com'];
    if (!allowed.includes(origin)) return cb(false, 403);
    // Verify auth token dari cookie/header
    if (!verifyToken(info.req.headers.cookie)) return cb(false, 401);
    cb(true);
  }
});

wss.on('connection', (ws, req) => {
  // Rate limit per connection
  let msgCount = 0;
  setInterval(() => msgCount = 0, 1000);
  ws.on('message', (data) => {
    if (++msgCount > 10) return ws.close(1008, 'rate limit');
    // Validate message schema
    const parsed = schema.validate(JSON.parse(data));
    if (parsed.error) return ws.close(1003, 'invalid');
    // ... handle
  });
});
```

### 16.4 gRPC

**Risiko:**
- TLS missing (mTLS recommended internal)
- Reflection enabled production (schema leak)
- No auth interceptor
- Message size unlimited (DoS)

**Test:**
```bash
# grpcurl — list services (reflection)
grpcurl -plaintext localhost:50051 list
# Production: should fail. Dev: OK.

# Call without auth
grpcurl -plaintext -d '{"id":"1"}' localhost:50051 user.UserService/Get
# Expect: PERMISSION_DENIED

# Send huge payload (DoS)
grpcurl -plaintext -d "$(python -c 'print(\"{\\\"data\\\":\\\"\"+\"A\"*100000000+\"\\\"}\")')" \
  localhost:50051 ... 
# Expect: server reject (max message size)
```

**Mitigation (Go):**
```go
server := grpc.NewServer(
    grpc.UnaryInterceptor(authInterceptor),
    grpc.MaxRecvMsgSize(4 * 1024 * 1024), // 4MB max
    grpc.Creds(credentials.NewTLS(tlsConfig)), // TLS mandatory
)
// Don't register reflection in production
if os.Getenv("ENV") != "production" {
    reflection.Register(server)
}
```

### 16.5 SOAP / XML

Risiko utama: XXE. Lihat [codebase-security-guide.md Section 5.3](codebase-security-guide.md).

```bash
# SoapUI — security scan
# Atau wsdler (Burp extension)
```

### 16.6 Message Queue (RabbitMQ, Kafka)

**Test:**
- Producer dari source tidak trusted? → validate schema
- Consumer trust message blindly? → re-validate
- Tidak ada auth di queue level? → enable
- Message replay attack? → idempotency token

---

## 17. Mobile App Security Testing during Dev

### 17.1 Android Dev Testing

**Tools dev-time:**

| Tool | Use Case |
|------|----------|
| **Android Studio Lint** | Built-in |
| **Detekt** | Kotlin SAST |
| **MobSF** (local) | APK analysis |
| **Frida** + **objection** | Runtime instrumentation |
| **Drozer** | Dynamic analysis |
| **Burp / mitmproxy** | Network intercept |
| **adb** | Device control |
| **apktool** | Decompile |
| **jadx** | Java decompiler |

**Setup proxy untuk emulator:**
```bash
# Start emulator dengan proxy
emulator -avd Pixel_API_30 -http-proxy http://localhost:8080

# Install Burp CA ke emulator
adb push burp-ca.crt /sdcard/
# Di emulator: Settings → Security → Install from SD card
```

**Test cert pinning (kalau di-bypass):**
```bash
# Frida script untuk bypass pinning (DEV TEST ONLY)
frida -U -f com.example.app -l universal-android-ssl-pinning-bypass.js
```

### 17.2 iOS Dev Testing

**Tools:**

| Tool | Use Case |
|------|----------|
| **Xcode Static Analyzer** | Built-in |
| **SwiftLint** | Linter |
| **MobSF** | IPA analysis |
| **Frida** + **objection** | Runtime |
| **Charles Proxy** | Network |
| **class-dump** | Header dump |

**Test app di simulator:**
```bash
# Simulator dengan proxy
defaults write com.apple.iphonesimulator HTTPProxy "localhost:8080"
defaults write com.apple.iphonesimulator HTTPSProxy "localhost:8080"

# Inspect via Burp
```

### 17.3 React Native / Flutter / Ionic

Hybrid framework — security test combo dari web + native:
- Web view security (CSP, XSS prevention)
- Native bridge invocation validation
- Asset bundle obfuscation
- Storage encryption

---

## 18. Manual Browser-based Security Testing

### 18.1 Daily Checklist (Developer Self-Test)

Setiap kali develop fitur baru, dev self-test pakai browser:

- [ ] **DevTools → Network** — semua HTTPS, no mixed content
- [ ] **DevTools → Application → Cookies** — Secure/HttpOnly/SameSite OK
- [ ] **DevTools → Console** — no CSP violation warning
- [ ] **DevTools → Network → request headers** — no sensitive data di URL
- [ ] **DevTools → Network → response headers** — security headers present
- [ ] **Source map** — tidak deploy ke production
- [ ] **View source** — no API key / secret di JS bundle
- [ ] **Logout** — back button setelah logout tidak akses halaman protected

### 18.2 Burp Suite — Daily Use untuk Dev

Setup sekali:
1. Install Burp Community
2. Configure browser proxy ke `127.0.0.1:8080`
3. Install Burp CA

Daily use:
- **Proxy → HTTP History** — audit semua request browser
- **Repeater** — modify request untuk test edge case
- **Comparer** — bandingkan response 2 user (IDOR detection)
- **Decoder** — encode/decode payload

### 18.3 Common Test Pattern via Burp

**Pattern 1 — IDOR cepat:**
1. Login as User A → browse fitur "Profile"
2. Burp catat request `GET /api/users/123`
3. Send to Repeater
4. Ubah `123` → `124`
5. Send → kalau dapat data User B = IDOR

**Pattern 2 — Mass assignment:**
1. Submit form profile update
2. Burp catat body `{"name": "x"}`
3. Send to Repeater
4. Modify body: `{"name": "x", "role": "admin", "isVerified": true}`
5. Send → check response & DB

**Pattern 3 — Method tampering:**
1. Browse GET endpoint
2. Change to DELETE/PUT
3. Check response

### 18.4 Manual Test untuk Race Condition

```bash
# Generate 10 parallel request dengan curl
seq 10 | xargs -P 10 -I{} curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/claim-voucher \
  -d '{"voucher_id": "V001"}'

# Expect: hanya 1 yang sukses claim, sisanya reject
```

---

## 19. Mocking, Test Data & Security Fixture

### 19.1 Mock External Service

Jangan call API external real saat test. Pakai mock:

**WireMock (Java/general):**
```bash
docker run -p 8089:8080 wiremock/wiremock --verbose
```

```bash
# Stub response
curl -X POST http://localhost:8089/__admin/mappings \
  -d '{
    "request": { "method": "GET", "url": "/api/payment/status" },
    "response": { "status": 200, "body": "{\"status\":\"paid\"}" }
  }'
```

**MockServer:**
```bash
docker run -p 1080:1080 mockserver/mockserver
```

**msw (Mock Service Worker) — Frontend:**
```typescript
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';

const server = setupServer(
  http.get('https://api.partner.com/data', () => {
    return HttpResponse.json({ data: 'mocked' });
  }),
);
beforeAll(() => server.listen());
afterAll(() => server.close());
```

### 19.2 Synthetic Test Data dengan Faker

```typescript
// tests/fixtures/users.ts
import { faker } from '@faker-js/faker';
faker.locale = 'id_ID';

export const fakeUser = (overrides = {}) => ({
  id: faker.string.uuid(),
  username: faker.internet.userName(),
  email: faker.internet.email(),
  fullName: faker.person.fullName(),
  phone: faker.phone.number('+62 8##-####-####'),
  nik: faker.string.numeric(16),
  address: faker.location.streetAddress(),
  birthDate: faker.date.birthdate(),
  role: 'user',
  ...overrides,
});

// Test
const admin = fakeUser({ role: 'admin' });
const ptk = fakeUser({ role: 'ptk' });
```

### 19.3 Malicious Payload Fixture

```typescript
// tests/fixtures/security-payloads.ts
export const SQL_INJECTION = [
  "' OR '1'='1",
  "admin'--",
  "'; DROP TABLE users--",
  "1' UNION SELECT NULL--",
  "1' AND SLEEP(5)--",
];

export const XSS_PAYLOADS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '<svg onload=alert(1)>',
  'javascript:alert(1)',
];

export const COMMAND_INJECTION = [
  '; cat /etc/passwd',
  '| whoami',
  '$(whoami)',
  '`whoami`',
];

export const PATH_TRAVERSAL = [
  '../../../etc/passwd',
  '..%2f..%2f..%2fetc%2fpasswd',
  '....//....//etc/passwd',
];

export const SSRF_PAYLOADS = [
  'http://localhost:22',
  'http://127.0.0.1',
  'http://169.254.169.254/',
  'file:///etc/passwd',
];

export const ALL_INJECTION = [
  ...SQL_INJECTION,
  ...XSS_PAYLOADS,
  ...COMMAND_INJECTION,
  ...PATH_TRAVERSAL,
];
```

Pakai di test:
```typescript
import { SQL_INJECTION, XSS_PAYLOADS } from '@/tests/fixtures/security-payloads';

describe.each(SQL_INJECTION)('SQL injection: %s', (payload) => {
  test('safely handled', async () => {
    const res = await request(app).post('/login').send({ username: payload });
    expect(res.status).toBe(401);
  });
});
```

### 19.4 Test User per Role

```typescript
// tests/fixtures/credentials.ts (project ini sudah ada)
export const TEST_USERS = {
  super_admin: { username: 'sa.test', password: 'pass' },
  admin_kanwil: { username: 'kw.test', password: 'pass' },
  admin_kabupaten: { username: 'kb.test', password: 'pass' },
  pengawas: { username: 'pg.test', password: 'pass' },
  admin_madrasah: { username: 'am.test', password: 'pass' },
  ptk: { username: 'ptk.test', password: 'pass' },
};
```

> ⚠️ File ini **wajib gitignored** — verify dengan `git check-ignore tests/fixtures/credentials.ts`.

---

## 20. Security Regression in Dev Branch

### 20.1 Konsep

Saat fix vulnerability, **wajib** buat regression test supaya:
1. Vuln tidak balik (regression)
2. Confirm fix bekerja
3. Dokumentasi finding

### 20.2 Workflow Fix Vuln

```
Vuln ditemukan (di dev/staging/production)
  │
  ▼
Reproduce di local (PoC)
  │
  ▼
Tulis FAILING test (red)
  │
  ▼
Fix code
  │
  ▼
Test pass (green)
  │
  ▼
Commit dengan test + fix dalam 1 commit
  │
  ▼
Add ke security regression suite
```

### 20.3 Contoh — TDD Security

**Step 1: Reproduce — tulis failing test**
```typescript
// tests/security/regression/idor-user-profile.spec.ts
import request from 'supertest';

describe('Regression — IDOR user profile (issue #1234)', () => {
  test('User A cannot access User B profile', async () => {
    const tokenA = await loginAs('userA');
    const userBId = 999;

    const res = await request(app)
      .get(`/api/users/${userBId}/profile`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(403);  // 🔴 currently FAIL — returns 200 + data
  });
});
```

Run test: ❌ fail (vuln reproduced).

**Step 2: Fix code**
```typescript
// src/routes/users.ts
app.get('/api/users/:id/profile', requireAuth, async (req, res) => {
  if (req.params.id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'forbidden' });
  }
  const profile = await db.getProfile(req.params.id);
  res.json(profile);
});
```

Run test: ✅ pass.

**Step 3: Commit**
```bash
git add tests/security/regression/idor-user-profile.spec.ts src/routes/users.ts
git commit -m "fix(security): IDOR di GET /users/:id/profile (#1234)"
```

### 20.4 Security Regression Suite Structure

```
tests/security/
├── regression/                    # historical fix
│   ├── README.md                  # list issue & link
│   ├── 1234-idor-user-profile.spec.ts
│   ├── 1235-xss-search.spec.ts
│   ├── 1236-sql-injection-login.spec.ts
│   └── ...
├── owasp/                          # systematic per OWASP cat
│   ├── a01-broken-access-control.spec.ts
│   ├── a02-crypto-failures.spec.ts
│   ├── a03-injection.spec.ts
│   ├── a07-auth-failures.spec.ts
│   └── ...
└── fixtures/
    ├── security-payloads.ts
    └── credentials.ts
```

Jalankan terpisah:
```bash
pnpm test:security
pnpm test:security:regression
pnpm test:security:owasp
```

### 20.5 Tag Issue → Test Mapping

Setiap issue/CVE wajib reference test file:

```typescript
/**
 * @issue #1234
 * @cwe CWE-639 (Authorization Bypass via Direct Reference)
 * @cvss 6.5 (MEDIUM)
 * @fixed-in commit abc123 (2026-06-10)
 */
describe('IDOR — GET /users/:id/profile', () => {
  // ...
});
```

---

## 21. Internal Bug Bash & Mini Red Team

### 21.1 Konsep

Bug bash = sesi terstruktur dimana tim (developer, QA, PM) bersama-sama hunting bug/security issue di fitur baru sebelum release. Mini red team = security-focused bug bash.

### 21.2 Format

| Aspek | Detail |
|-------|--------|
| **Durasi** | 1–3 jam |
| **Frekuensi** | Per sprint / pre-release major feature |
| **Participant** | Dev, QA, PM, optional security champion |
| **Setup** | Stable env (QA env), test user per role siap |
| **Output** | List finding di shared doc, ticket per issue |

### 21.3 Setup

**Pre-session:**
- Confirm scope feature
- Confirm env URL + credential matrix
- Siapkan list potensi vuln (threat model)
- Siapkan tools: Burp, Postman, curl, browser
- Open shared doc (Google Docs, Notion, etc) untuk capture finding live

**During session:**
- Setiap participant punya focus area:
  - Frontend: XSS, CSRF, CSP
  - Backend: SQLi, IDOR, auth bypass
  - API: rate limit, validation
  - Mobile: storage, network
- Time-boxed: 45 min testing + 15 min report
- Finding di-capture format pendek

**Post-session:**
- Triage: severity per finding
- Assign ticket
- Schedule fix sprint terdekat

### 21.4 Bug Bash Form Template

```markdown
## Bug Bash Session — <Feature> — <Date>

### Participant
- @dev1 (BE)
- @dev2 (FE)
- @qa1 (Security)
- @pm

### Scope
- Feature: <name>
- Env: https://feature-xyz.dev.example.com
- Credentials: see #credentials channel

### Findings

#### F-001 — IDOR di GET /api/orders/:id
- **Severity**: HIGH (estimated)
- **Reporter**: @qa1
- **Description**: User A bisa akses order User B via ID increment
- **Repro**: 
  1. Login as userA
  2. GET /api/orders/123 → return order userB
- **Screenshot**: <link>
- **Status**: To verify

#### F-002 — XSS di Search bar
...

### Action Items
- [ ] @dev1 fix F-001 (SLA: 24h, critical)
- [ ] @qa1 verify F-001 fix
...
```

### 21.5 Gamification (Optional)

- Leaderboard finding per session
- Badge "Security Champion" untuk top finder
- Bonus untuk finding HIGH/CRITICAL pre-release

---

## 22. CI/CD Feedback Loop untuk Developer

### 22.1 Goal: Fast Feedback < 5 menit per PR

Pipeline harus cepat — kalau scan butuh 30+ menit, developer akan skip / merge tanpa wait.

**Strategi optimasi:**

| Strategi | Reduce Time | Cara |
|----------|-------------|------|
| **Parallel job** | 50% | Run SAST, SCA, Secret scan paralel |
| **Cache dependency** | 70% | Cache `node_modules`, `~/.m2`, dll |
| **Incremental scan** | 60% | Hanya scan file yang berubah |
| **Skip on docs-only** | 100% | Path filter `paths-ignore: ['**.md', 'docs/**']` |
| **Self-hosted runner** | 30% | Faster spin up |
| **Pre-built scan image** | 40% | Tools pre-installed |

### 22.2 PR Comment yang Actionable

Buruk:
```
❌ Semgrep found 142 issues
```

Bagus:
```
## 🛡️ Security Scan Result

### 🔴 Critical (must fix)
- **SQL Injection** at [`src/api/users.ts:42`](link)
  ```typescript
  db.query(`SELECT * FROM users WHERE id = ${userId}`);
  ```
  **Fix**: parameterized query
  ```typescript
  db.query('SELECT * FROM users WHERE id = $1', [userId]);
  ```
  **Why**: CWE-89, CVSS 9.8 — full DB access possible

### 🟡 Medium
- **Missing CSRF token** at `src/forms/contact.tsx:15`
  **Fix**: tambahkan `<input type="hidden" name="_csrf" value={csrfToken}>`

### ✅ Passed (147 file scanned)
SAST, SCA, Secret scan all green.

[Learn more](docs/dev-phase-security-guide.md)
```

### 22.3 GitHub Actions — PR Comment

```yaml
name: Security Review
on: [pull_request]

jobs:
  scan:
    runs-on: ubuntu-latest
    permissions: { pull-requests: write, contents: read }
    steps:
      - uses: actions/checkout@v4
      - run: pip install semgrep
      - id: scan
        run: |
          semgrep --config=p/security-audit --json -o semgrep.json
          python scripts/format-pr-comment.py semgrep.json > comment.md
      - uses: marocchino/sticky-pull-request-comment@v2
        with:
          path: comment.md
```

### 22.4 Block Merge — Quality Gate

```yaml
# Branch protection rule (UI atau gh CLI)
required_status_checks:
  - "Security/SAST"
  - "Security/SCA"
  - "Security/Secret"
strict: true   # branch harus up-to-date
```

```bash
# Setup via CLI
gh api repos/OWNER/REPO/branches/main/protection \
  -X PUT \
  -F required_status_checks='{"contexts":["Security/SAST","Security/SCA","Security/Secret"],"strict":true}'
```

### 22.5 Bypass Procedure

Kalau benar-benar perlu bypass (emergency):
1. Wajib justifikasi tertulis (issue/PR comment)
2. Approval dari Tech Lead + Security Champion
3. Follow-up ticket dengan SLA <48h
4. Audit trail di-log

```bash
# Override status check (admin only)
gh pr merge <PR> --admin --squash
```

---

## 23. Workflow Kolaborasi Dev ↔ QA Security

### 23.1 Tipe Kolaborasi

| Tipe | Frekuensi | Format |
|------|-----------|--------|
| **Pair pentesting** | Per fitur major | 1–2 jam session, dev + QA pair |
| **Security review meeting** | Weekly / per sprint | 30 min, semua finding minggu lalu |
| **Threat modeling session** | Per fitur baru | 1 jam saat design |
| **Bug bash** | Per release | 2–3 jam |
| **Office hour** | Daily | QA Security available 1 jam/hari untuk konsultasi |
| **Async review** | Per PR | QA Security review PR security-sensitive |

### 23.2 RACI Matrix

| Aktivitas | Dev | QA Sec | Tech Lead | Security Mgr |
|-----------|-----|--------|-----------|--------------|
| Write code + security unit test | **R/A** | C | C | I |
| Threat modeling design | R | **R** | A | I |
| Pre-commit hook setup | R | C | A | I |
| SAST setup di CI | C | **R** | A | I |
| Security regression suite | C | **R/A** | C | I |
| Code review (security lens) | C | **R** | A | I |
| Bug bash | R | **R/A** | C | I |
| Pre-release pentest | I | **R** | C | A |
| Vuln triage | C | **R** | A | C |
| Vuln fix | **R/A** | C | A | I |
| Incident response (security) | C | C | C | **R/A** |

R = Responsible, A = Accountable, C = Consulted, I = Informed.

### 23.3 Security Champion Program

Designate 1 developer per team sebagai "Security Champion":
- Volunteer, bukan extra title
- Attend security training
- Jadi liaison dev team ↔ QA Security
- Tugas: review PR security-sensitive di teamnya
- Reward: training budget, conference ticket

### 23.4 Communication Channel

| Channel | Use Case |
|---------|----------|
| **Slack `#security-questions`** | Dev tanya QA Security |
| **Slack `#security-alerts`** | Auto-alert dari CI |
| **Jira / Linear `SEC-` project** | Track vuln finding |
| **Wiki / Confluence** | Standards & playbook |
| **GitHub Discussions** | Long-form discussion |
| **Email / mailing list** | External communication |

### 23.5 Definition of Done (DoD) — Security

Sebelum task / story di-mark Done:

- [ ] Code review oleh peer
- [ ] Security review (kalau security-sensitive)
- [ ] Unit test + security unit test passing
- [ ] Integration test passing
- [ ] CI security scan green
- [ ] No new CRITICAL/HIGH finding
- [ ] Documentation updated
- [ ] Threat model updated (kalau ada change architecture)

---

## 24. Template Report Dev-Phase Security Testing

```markdown
# Dev-Phase Security Test Report — <Feature / Sprint>

## Metadata
- Sprint: <number>
- Period: YYYY-MM-DD to YYYY-MM-DD
- Feature: <name>
- Tester: <name>
- Developer(s): <list>
- Env tested: local / feature-branch CI / dev-shared
- Status: DRAFT | FINAL

## Executive Summary

### Findings Statistic
| Severity | Count |
|----------|-------|
| 🔴 Critical | 0 |
| 🟠 High | 2 |
| 🟡 Medium | 5 |
| 🟢 Low | 8 |
| ⚪ Info | 12 |
| **Total** | 27 |

### Fix Status
| Status | Count |
|--------|-------|
| ✅ Fixed in sprint | 18 |
| ⚠️ Carry over | 7 |
| 📋 Accepted risk | 2 |

### Sprint Security Posture
[GOOD | NEEDS IMPROVEMENT | POOR]

---

## Threat Model Reference
Link ke `docs/threat-models/<feature>.md` updated.

## Test Coverage
| Test Type | Coverage |
|-----------|----------|
| Security unit test | XX cases |
| Security integration test | YY cases |
| Manual exploratory test | ZZ hours |
| Bug bash session | 1x (3 hour) |

---

## Detail Finding

### DSF-001 — <Title>
| Field | Value |
|-------|-------|
| Severity | 🟠 HIGH |
| OWASP | A05 — Injection |
| CWE | CWE-89 |
| File | `src/api/users.ts:42` |
| Found by | Pair session |
| Status | ✅ Fixed in PR #123 |
| Regression test | `tests/security/regression/1234-sqli.spec.ts` |

#### Description
[Penjelasan]

#### Vulnerable Code (BEFORE)
```typescript
[code]
```

#### Fixed Code (AFTER)
```typescript
[code]
```

#### Impact
[Penjelasan]

#### PoC
[Step]

---

## Sprint Retrospective — Security Lens

### What went well
- [...]

### What can improve
- [...]

### Action items next sprint
- [...]

## Carry-over to Next Sprint
| Finding | Severity | Owner | Target |
|---------|----------|-------|--------|
| DSF-XXX | MEDIUM | @dev1 | Sprint N+1 |

## Sign-Off
| Role | Name | Date |
|------|------|------|
| Tester | Mochamad Fajar | YYYY-MM-DD |
| Tech Lead | <name> | |
| QA Lead | <name> | |
| PM | <name> | |
```

---

## 25. Checklist Dev-Phase Security

### 25.1 Per Sprint Planning

- [ ] Threat model fitur baru diupdate / dibuat
- [ ] Security requirement masuk acceptance criteria
- [ ] Security test scenario didefinisikan
- [ ] Effort security testing di-estimate (story point)

### 25.2 Per Developer (Daily)

- [ ] IDE plugin (Snyk/SonarLint) running real-time
- [ ] Pre-commit hook active
- [ ] Secret tidak ada di code (.env masuk .gitignore)
- [ ] Security unit test untuk code baru
- [ ] No new CRITICAL/HIGH di pre-push
- [ ] Manual self-test via browser DevTools

### 25.3 Per PR

- [ ] CI security scan all green
- [ ] Code review oleh peer dengan security lens
- [ ] Security regression test added (kalau fix vuln)
- [ ] Threat model updated (kalau change architecture)
- [ ] No secret/key di diff
- [ ] No `--no-verify` / bypass

### 25.4 Per Sprint (QA Security)

- [ ] Pair pentest session min 1x per sprint
- [ ] Bug bash pre-release fitur major
- [ ] Security regression suite ditambah dari finding sprint
- [ ] Carry-over finding di-track
- [ ] Sprint security report ditulis
- [ ] Threat model audited (sesuai code aktual?)

### 25.5 Per Release

- [ ] Full security regression suite passing
- [ ] No CRITICAL open
- [ ] HIGH < 3 (atau accepted risk dengan justifikasi)
- [ ] Container image scanned & signed
- [ ] SBOM generated
- [ ] Pentest staging done (lihat security-pentest-guide.md)
- [ ] Release notes mention security fix (CVE kalau ada)

---

## 26. Aturan Etis & Hard Block

### 26.1 Etika

1. ✅ **Production data NEVER di dev/test** — pakai synthetic
2. ✅ **No real PII** di seed/fixture
3. ✅ **No secret di repo** (hardcode atau commit accident)
4. ✅ **Responsible disclosure** internal — finding dilaporkan ke security/dev sebelum public
5. ✅ **No personal testing tools** di company asset (laptop) tanpa approve

### 26.2 Hard Block di Project Ini

- ⛔ Edit langsung di branch `main`, `master`, `develop`
- ⛔ Commit dengan `Co-Authored-By` tag
- ⛔ Run security test di production target
- ⛔ Push secret ke remote
- ⛔ Skip pre-commit hook tanpa justifikasi

### 26.3 Escalation

| Scenario | Escalate to |
|----------|-------------|
| Critical vuln di dev branch | Tech Lead + QA Security |
| Secret leaked ke remote | Security Manager (urgent) |
| Production data ada di dev | Compliance + Security Manager |
| Suspicious activity (insider) | Security Manager + HR |
| Disagree pada severity finding | Tech Lead → Security Manager |

---

## 27. Lampiran A — Quick Reference Tools per Fase Dev

### 27.1 Per Fase

| Fase | Tools |
|------|-------|
| **Plan** | Threat Dragon, pytm, draw.io |
| **Design** | Markdown threat model template, ASVS checklist |
| **Code (IDE)** | Snyk, SonarLint, Semgrep ext, gitleaks ext |
| **Pre-commit** | pre-commit framework, gitleaks, detect-secrets, husky+lint-staged |
| **Local test** | Burp Community, Postman, curl, Browser DevTools, mitmproxy, ZAP |
| **CI** | Semgrep, Trivy, Snyk, gitleaks, Checkov, npm audit, etc |
| **PR review** | GitHub PR checks, Reviewdog, Danger.js |
| **Feature branch DAST** | ZAP Baseline, Burp Suite Enterprise |
| **Mock external** | WireMock, MockServer, msw |
| **Test data** | faker, mockaroo, custom factory |
| **Container dev** | docker-compose, kind, k3d, devcontainer |

### 27.2 Decision Tree — Pemilihan Tool

```
Aktivitas: developer write code
  → IDE plugin (Snyk Code, Semgrep ext)

Aktivitas: developer commit
  → pre-commit (gitleaks, semgrep, lint)

Aktivitas: developer push
  → husky pre-push (full SCA, security test)

Aktivitas: PR opened
  → CI (Semgrep CI, Snyk, Trivy, ZAP Baseline)

Aktivitas: dev test API local
  → Postman/Insomnia + Burp Suite

Aktivitas: dev test web local
  → Browser DevTools + Lighthouse + Burp

Aktivitas: integration test
  → Supertest/RestAssured + security payload fixture

Aktivitas: bug bash
  → Burp + browser + Postman, semua manual
```

### 27.3 Cost Reference (Open Source First)

| Need | Free OSS | Paid Alt |
|------|----------|----------|
| SAST | Semgrep CE, Bandit, gosec | Snyk, SonarQube Dev, Checkmarx |
| SCA | Trivy, OSV-Scanner | Snyk Open Source, Mend |
| Secret | gitleaks, TruffleHog | GitGuardian, Bridgecrew |
| IaC | Checkov, tfsec | Snyk IaC, Bridgecrew |
| Container | Trivy, Grype | Snyk Container, Aqua |
| API DAST | OWASP ZAP | Burp Suite Pro, 42Crunch |
| Threat model | OWASP Threat Dragon, pytm | IriusRisk, ThreatModeler |

**Saran:** Mulai dari OSS — sudah cukup 80% kasus. Upgrade ke paid kalau butuh enterprise feature (centralized dashboard, SLA support, integration tertentu).

---

## 28. Lampiran B — Referensi

### 28.1 Framework / Standard

| Resource | URL |
|----------|-----|
| OWASP DevSecOps Guideline | https://owasp.org/www-project-devsecops-guideline/ |
| OWASP SAMM v2 | https://owaspsamm.org/ |
| OWASP ASVS v4.0 | https://owasp.org/www-project-application-security-verification-standard/ |
| OWASP Proactive Controls | https://owasp.org/www-project-proactive-controls/ |
| OWASP API Security Top 10 (2023) | https://owasp.org/API-Security/ |
| OWASP Cheat Sheets | https://cheatsheetseries.owasp.org/ |
| OWASP DevSecOps Maturity Model | https://dsomm.owasp.org/ |
| NIST SSDF SP 800-218 | https://csrc.nist.gov/publications/detail/sp/800-218/final |
| BSIMM v14 | https://www.bsimm.com/ |
| Microsoft SDL | https://www.microsoft.com/securityengineering/sdl |
| Google BeyondProd | https://cloud.google.com/security/beyondprod |
| ISO/IEC 27001:2022 | https://www.iso.org/standard/27001 |
| CWE Top 25 | https://cwe.mitre.org/top25/ |

### 28.2 Tools — Quick Link

| Tool | URL |
|------|-----|
| Snyk | https://snyk.io/ |
| Semgrep | https://semgrep.dev/ |
| SonarLint | https://www.sonarsource.com/products/sonarlint/ |
| OWASP ZAP | https://www.zaproxy.org/ |
| Burp Suite | https://portswigger.net/burp |
| Postman | https://www.postman.com/ |
| Bruno | https://www.usebruno.com/ |
| mitmproxy | https://mitmproxy.org/ |
| gitleaks | https://github.com/gitleaks/gitleaks |
| pre-commit | https://pre-commit.com/ |
| Husky | https://typicode.github.io/husky/ |
| lint-staged | https://github.com/lint-staged/lint-staged |
| WireMock | https://wiremock.org/ |
| MockServer | https://www.mock-server.com/ |
| MSW | https://mswjs.io/ |
| Faker.js | https://fakerjs.dev/ |
| OWASP Threat Dragon | https://owasp.org/www-project-threat-dragon/ |
| pytm | https://github.com/izar/pytm |
| Spectral | https://stoplight.io/open-source/spectral |
| 42Crunch | https://42crunch.com/ |
| jwt_tool | https://github.com/ticarpi/jwt_tool |
| jwt.io | https://jwt.io/ |
| CSP Evaluator | https://csp-evaluator.withgoogle.com/ |
| Security Headers | https://securityheaders.com/ |
| Mozilla Observatory | https://observatory.mozilla.org/ |

### 28.3 Learning

| Resource | URL |
|----------|-----|
| PortSwigger Web Security Academy | https://portswigger.net/web-security |
| Snyk Learn | https://learn.snyk.io/ |
| Semgrep Academy | https://semgrep.dev/learn |
| OWASP Juice Shop | https://owasp.org/www-project-juice-shop/ |
| HackTheBox | https://www.hackthebox.com/ |
| TryHackMe | https://tryhackme.com/ |
| Secure Code Warrior | https://www.securecodewarrior.com/ |
| GitHub Security Lab | https://securitylab.github.com/ |
| Real World CTF | https://realworldctf.com/ |

### 28.4 Indonesia Context

- **UU ITE Pasal 30** — Akses tanpa otorisasi adalah pidana
- **UU PDP No. 27/2022** — Perlindungan Data Pribadi
- **PP 71/2019** — Penyelenggaraan Sistem dan Transaksi Elektronik
- **Permenkominfo 5/2020** — Penyelenggara Sistem Elektronik

---

## Changelog

| Versi | Tanggal | Author | Perubahan |
|-------|---------|--------|-----------|
| 1.0 | 2026-06-12 | Mochamad Fajar | Initial — full dev-phase security guide |

---

## Dokumen Terkait

Dokumen ini adalah **bagian dari trilogi security testing** di project ini:

| # | Dokumen | Fase di SDLC | Object |
|---|---------|--------------|--------|
| 1 | [codebase-security-guide.md](codebase-security-guide.md) | Develop | Source code (static) |
| 2 | **dev-phase-security-guide.md** (ini) | Develop → Test | Running app di local/dev/CI |
| 3 | [security-pentest-guide.md](security-pentest-guide.md) | Test → Pre-deploy | Running app di staging |

Ketiganya saling melengkapi — pakai bersama untuk coverage maksimal.

---

_Dokumen panduan operasional QA Security Team. Update via PR dengan review QA Lead._
