# Panduan Lengkap Pengujian Security Codebase / Repository

> **Versi:** 1.0
> **Tanggal:** 2026-06-12
> **Author:** QA Security Team — Mochamad Fajar (Senior QA Pentest)
> **Acuan standar:** OWASP Code Review Guide v2.0, OWASP SAMM v2, OWASP ASVS v4.0, CWE/SANS Top 25, NIST SSDF (SP 800-218), ISO/IEC 27001:2022 A.8.25–A.8.32, SLSA v1.0
> **Pendamping dokumen:** [security-pentest-guide.md](security-pentest-guide.md) (runtime/black-box pentest)

---

## Daftar Isi

1. [Pendahuluan](#1-pendahuluan)
2. [Lingkup: Code Security vs Runtime Pentest](#2-lingkup-code-security-vs-runtime-pentest)
3. [Kategori Code Security Testing](#3-kategori-code-security-testing)
4. [Tools Matrix — Quick Reference](#4-tools-matrix--quick-reference)
5. [Pengujian per Bahasa Pemrograman](#5-pengujian-per-bahasa-pemrograman)
   - 5.1 [JavaScript / TypeScript / Node.js](#51-javascript--typescript--nodejs)
   - 5.2 [Python](#52-python)
   - 5.3 [Java / Kotlin (JVM)](#53-java--kotlin-jvm)
   - 5.4 [PHP](#54-php)
   - 5.5 [Go (Golang)](#55-go-golang)
   - 5.6 [C# / .NET](#56-c--net)
   - 5.7 [Ruby](#57-ruby)
   - 5.8 [C / C++](#58-c--c)
   - 5.9 [Rust](#59-rust)
   - 5.10 [Mobile: Android (Java/Kotlin)](#510-mobile-android-javakotlin)
   - 5.11 [Mobile: iOS (Swift/Objective-C)](#511-mobile-ios-swiftobjective-c)
   - 5.12 [SQL & Database Scripts](#512-sql--database-scripts)
   - 5.13 [Shell Script (Bash / PowerShell)](#513-shell-script-bash--powershell)
6. [Secret Scanning](#6-secret-scanning)
7. [Software Composition Analysis (SCA) & Dependency](#7-software-composition-analysis-sca--dependency)
8. [Infrastructure as Code (IaC) Scanning](#8-infrastructure-as-code-iac-scanning)
9. [Container & Image Security](#9-container--image-security)
10. [Git Repository Security & Supply Chain](#10-git-repository-security--supply-chain)
11. [License Compliance Audit](#11-license-compliance-audit)
12. [CI/CD Pipeline Integration](#12-cicd-pipeline-integration)
13. [Severity Scoring (CVSS, CWE Top 25, OWASP Risk Rating)](#13-severity-scoring)
14. [Workflow End-to-End & Integrasi SDLC](#14-workflow-end-to-end--integrasi-sdlc)
15. [Template Report Code Security Audit](#15-template-report-code-security-audit)
16. [Checklist Code Security Audit](#16-checklist-code-security-audit)
17. [Aturan Etis & Hard Block](#17-aturan-etis--hard-block)
18. [Lampiran A — Vulnerable Code Pattern Catalog](#18-lampiran-a--vulnerable-code-pattern-catalog)
19. [Lampiran B — Referensi & Standar](#19-lampiran-b--referensi--standar)

---

## 1. Pendahuluan

### 1.1 Tujuan Dokumen

Dokumen ini adalah **standar operasional & referensi teknis** untuk pengujian keamanan terhadap **source code / repository** (bukan runtime). Berbeda dengan dokumen [security-pentest-guide.md](security-pentest-guide.md) yang fokus ke black-box runtime pentest, dokumen ini fokus ke:

- **White-box code review** (manual)
- **Static Application Security Testing (SAST)**
- **Software Composition Analysis (SCA)** — dependency vulnerability
- **Secret scanning** di git history & file system
- **Infrastructure as Code (IaC) security**
- **Container image scanning**
- **Supply chain security**
- **License compliance**

Tujuan utama:

1. Memberikan **prosedur baku** code security testing untuk semua bahasa pemrograman.
2. Memastikan setiap **commit / merge request / release** memenuhi gating security.
3. Menyediakan **tools matrix per bahasa** yang siap pakai (open source first, paid optional).
4. Menjadi referensi untuk **QA Security, Developer, dan DevSecOps Engineer**.
5. Memenuhi compliance **ISO 27001:2022** kontrol A.8.25 (Secure Development), A.8.26 (Application Security Requirements), A.8.28 (Secure Coding), A.8.29 (Security Testing in Development).

### 1.2 Audience

| Role | Cara baca dokumen |
|------|-------------------|
| **QA Security Engineer** | Section 1–17 menyeluruh, fokus 5–10 |
| **Developer** | Section 5 (bahasa relevan), 6, 7, 13, 18 |
| **DevSecOps Engineer** | Section 7, 8, 9, 12, 14 |
| **Tech Lead / Architect** | Section 1–4, 13–17 |
| **Security Manager** | Section 1–3, 13–15, 17 |
| **Stakeholder / PO** | Section 1, 15 (executive summary) |

### 1.3 Terminologi

| Istilah | Definisi |
|---------|----------|
| **SAST** | Static Application Security Testing — analisa source code tanpa eksekusi |
| **DAST** | Dynamic Application Security Testing — analisa aplikasi running (runtime) |
| **IAST** | Interactive AST — kombinasi SAST+DAST via instrumentation runtime |
| **RASP** | Runtime Application Self-Protection |
| **SCA** | Software Composition Analysis — analisa dependency / third-party lib |
| **SBOM** | Software Bill of Materials — manifest lengkap komponen software |
| **IaC** | Infrastructure as Code (Terraform, CloudFormation, K8s manifests) |
| **CWE** | Common Weakness Enumeration |
| **CVE** | Common Vulnerabilities and Exposures |
| **CVSS** | Common Vulnerability Scoring System |
| **SLSA** | Supply-chain Levels for Software Artifacts |
| **SSDF** | Secure Software Development Framework (NIST) |
| **Taint analysis** | Tracking flow data dari source (user input) ke sink (eksekusi) |
| **Data flow analysis** | Analisa propagasi nilai variable di program |
| **False positive** | Finding yang dilaporkan tools tapi sebenarnya bukan vuln |
| **False negative** | Vuln real yang tidak ke-detect oleh tools |

---

## 2. Lingkup: Code Security vs Runtime Pentest

| Aspek | Code Security (dokumen ini) | Runtime Pentest ([guide](security-pentest-guide.md)) |
|-------|----------------------------|------------------------------------------------------|
| **Object** | Source code, dependency, config, IaC | Aplikasi running di staging |
| **Approach** | White-box | Black/grey-box |
| **Phase di SDLC** | Pre-commit, PR review, CI | Pre-release, post-deploy |
| **Tools utama** | Semgrep, SonarQube, Snyk, Trivy, gitleaks | Burp Suite, ZAP, sqlmap, nmap |
| **Frekuensi** | Setiap commit / PR | Per release / per quarter |
| **Output** | List CWE per file:line | List CVE per endpoint |
| **Speed** | Fast (detik–menit) | Slow (jam–hari) |
| **False positive rate** | Moderate–High | Low–Moderate |
| **Verifikasi manual** | Wajib (review per finding) | Wajib (PoC reproducible) |
| **Coverage** | 100% codebase | Hanya endpoint yang di-test |

**Kedua approach saling melengkapi** — code security catch vuln pre-deploy (cheap), runtime pentest catch vuln saat integrated dengan environment (real-world impact).

---

## 3. Kategori Code Security Testing

### 3.1 Klasifikasi 6 Kategori Utama

```
┌────────────────────────────────────────────────────────────────┐
│             CODE SECURITY TESTING TAXONOMY                     │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │  SAST    │  │   SCA    │  │ SECRETS  │  │   IaC    │       │
│  │ source   │  │  deps +  │  │ scanning │  │  scan    │       │
│  │  code    │  │  CVE     │  │          │  │          │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────────┐     │
│  │CONTAINER │  │ LICENSE  │  │   GIT HISTORY / SUPPLY   │     │
│  │  image   │  │  audit   │  │   CHAIN (commit signing, │     │
│  │  scan    │  │          │  │    SBOM, provenance)     │     │
│  └──────────┘  └──────────┘  └──────────────────────────┘     │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### 3.2 Apa yang Di-detect per Kategori

| Kategori | Yang di-detect | Contoh Finding |
|----------|----------------|----------------|
| **SAST** | Vulnerable coding pattern | SQL injection via string concat, hardcoded crypto key, XSS via `innerHTML` |
| **SCA** | Dependency dengan CVE known | `lodash@4.17.15` punya CVE-2020-8203 (prototype pollution) |
| **Secret Scanning** | Credential / token hardcoded | AWS key di `.env.example`, JWT secret di config.js, password di commit lama |
| **IaC Scanning** | Misconfiguration di Terraform/K8s/CFN | S3 bucket public, security group `0.0.0.0/0`, container root user |
| **Container** | Vuln di base image / Dockerfile | `node:14` punya CVE OS-level, run as root, secret di layer |
| **License Audit** | Lisensi incompatible | GPL di proprietary codebase, AGPL di SaaS |
| **Supply Chain** | Tampering, typosquatting, malicious dep | Commit unsigned, dep tanpa SBOM, name confusion attack |

### 3.3 OWASP Top 10 ↔ Kategori Code Security

| OWASP (2025) | Best detect di | Cara |
|--------------|----------------|------|
| A01 Broken Access Control | SAST + Manual review | Pattern `@PreAuthorize`, IDOR via route handler |
| A01 — bagian SSRF (dulu A10:2021) | SAST (taint analysis) | URL parameter → HTTP client call |
| A02 Security Misconfiguration | IaC scan + SAST | Config file scanning |
| A03 Software Supply Chain Failures | **SCA** (primary) + pipeline review | CVE database lookup, SBOM, lockfile integrity, CI/CD permission & artefak |
| A04 Cryptographic Failures | SAST + Secret scan | Pattern hardcoded key, weak algorithm (MD5, DES) |
| A05 Injection | SAST (taint analysis) | Source→sink tracking (req.body→SQL exec) |
| A06 Insecure Design | Manual review (architecture) | Code review, threat modeling — tools terbatas |
| A07 Authentication Failures | SAST + Manual review | Pattern weak password, session handling |
| A08 Software or Data Integrity Failures | Supply chain + Git audit | Signature verification, SBOM |
| A09 Security Logging & Alerting Failures | SAST (pattern detect) | Missing log statement, sensitive data in log |
| A10 Mishandling of Exceptional Conditions | SAST + Manual review | Empty/catch-all `catch` yang lanjut sukses (fail-open), detail exception ke response, aksi massal tanpa rollback |

---

## 4. Tools Matrix — Quick Reference

### 4.1 Tools Multi-Bahasa (Polyglot)

| Tool | Kategori | License | Best Use |
|------|----------|---------|----------|
| **Semgrep** | SAST | Free + Paid | Custom rule, multi-bahasa, fast |
| **SonarQube / SonarCloud** | SAST + Quality | Free CE + Paid | Enterprise SAST, dashboard |
| **Snyk Code** | SAST | Free + Paid | Cloud SAST, IDE integration |
| **CodeQL** | SAST | Free (OSS) | GitHub Advanced Security, deep analysis |
| **Checkmarx** | SAST | Paid | Enterprise, broad language support |
| **Veracode** | SAST + SCA + DAST | Paid | Enterprise platform |
| **Fortify** | SAST | Paid | HP, banking enterprise |
| **Snyk Open Source** | SCA | Free + Paid | Dependency CVE scan |
| **Dependency-Check (OWASP)** | SCA | Free (OSS) | Java/Node/Python/Ruby dep scan |
| **Trivy** | SCA + IaC + Container + Secret | Free (OSS) | All-in-one, fast |
| **Grype** | SCA + Container | Free (OSS) | Sigstore project, fast |
| **gitleaks** | Secret | Free (OSS) | Git history secret scan |
| **TruffleHog** | Secret | Free (OSS) | Verified secret detection |
| **detect-secrets** | Secret | Free (OSS) | Yelp tool, pre-commit |
| **Checkov** | IaC | Free (OSS) | Terraform/K8s/CFN/ARM |
| **tfsec** | IaC | Free (OSS) | Terraform spesifik |
| **kics** | IaC | Free (OSS) | Multi IaC, Checkmarx |
| **Hadolint** | Dockerfile | Free (OSS) | Dockerfile linter |
| **Dockle** | Container | Free (OSS) | CIS Docker Benchmark |
| **syft** | SBOM | Free (OSS) | Generate SBOM (SPDX/CycloneDX) |
| **cosign** | Supply chain | Free (OSS) | Sign & verify container/blob |
| **OSV-Scanner** | SCA | Free (OSS) | Google OSV database |

### 4.2 Pemilihan Tool — Decision Tree

```
Mulai
  │
  ├─ Bahasa codebase?
  │   ├─ Multi-bahasa → Semgrep / SonarQube / CodeQL
  │   ├─ Single bahasa → tool spesifik (lihat Section 5)
  │
  ├─ Butuh dep CVE scan?
  │   ├─ All-in-one → Trivy
  │   ├─ Per-ecosystem → Snyk / Dependency-Check / OSV-Scanner
  │
  ├─ Pakai container/Docker?
  │   └─ Trivy + Hadolint + Dockle
  │
  ├─ Pakai IaC?
  │   └─ Checkov + tfsec (Terraform) / kube-linter (K8s)
  │
  ├─ Secret scanning?
  │   └─ gitleaks + TruffleHog (verified) + detect-secrets (pre-commit)
  │
  └─ CI/CD integration?
      └─ Setup GitHub Actions / GitLab CI dengan tools di atas
```

---

## 5. Pengujian per Bahasa Pemrograman

> Setiap section: **tools wajib**, **vulnerable pattern**, **secure pattern**, **command usage**, **CI/CD snippet**.

### 5.1 JavaScript / TypeScript / Node.js

#### 5.1.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **ESLint + plugin security** | SAST (linter) | `npm i -D eslint eslint-plugin-security` | Lightweight pattern matching |
| **Semgrep** | SAST | `pip install semgrep` | Powerful taint analysis |
| **npm audit / pnpm audit / yarn audit** | SCA | Built-in | CVE check basic |
| **Snyk** | SCA | `npm i -g snyk` | Lebih lengkap dari npm audit |
| **OSV-Scanner** | SCA | `go install` atau brew | Multi-ecosystem |
| **njsscan** | SAST khusus Node | `pip install njsscan` | Express/Node specific |
| **retire.js** | SCA (frontend) | `npm i -g retire` | Detect vuln di JS lib (jQuery, etc) |
| **NodeJsScan** | SAST web UI | `pip install nodejsscan` | UI-based, batch scan |

#### 5.1.2 Vulnerable Pattern (BEFORE) → Secure Pattern (AFTER)

**SQL Injection:**
```javascript
// ❌ VULN
const userId = req.query.id;
db.query(`SELECT * FROM users WHERE id = ${userId}`);

// ✅ SECURE — parameterized
db.query('SELECT * FROM users WHERE id = ?', [userId]);

// ✅ SECURE — ORM
await User.findOne({ where: { id: userId } });
```

**XSS via innerHTML:**
```javascript
// ❌ VULN
document.getElementById('output').innerHTML = userInput;

// ✅ SECURE
document.getElementById('output').textContent = userInput;
// atau pakai DOMPurify
import DOMPurify from 'dompurify';
element.innerHTML = DOMPurify.sanitize(userInput);
```

**Command Injection:**
```javascript
// ❌ VULN
const { exec } = require('child_process');
exec(`ls ${userInput}`);

// ✅ SECURE — execFile dengan args array
const { execFile } = require('child_process');
execFile('ls', [userInput]);

// ✅ SECURE — validate whitelist
if (!/^[a-zA-Z0-9_-]+$/.test(userInput)) throw new Error('Invalid');
```

**Insecure Deserialization:**
```javascript
// ❌ VULN — eval atau Function constructor
eval(userInput);
new Function(userInput)();

// ✅ SECURE — parse JSON
const data = JSON.parse(userInput);
```

**Prototype Pollution:**
```javascript
// ❌ VULN
function merge(target, source) {
  for (const key in source) target[key] = source[key];
}
merge({}, JSON.parse('{"__proto__": {"isAdmin": true}}'));

// ✅ SECURE — Object.create(null) atau Map
const safe = Object.create(null);
// atau pakai library: lodash.merge versi >= 4.17.21
```

**Hardcoded Secret:**
```javascript
// ❌ VULN
const JWT_SECRET = 'my-secret-key-123';
const STRIPE_KEY = 'sk_live_abc...';

// ✅ SECURE — env var
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('JWT_SECRET required');
```

**Weak Crypto:**
```javascript
// ❌ VULN — MD5/SHA1 untuk password
const crypto = require('crypto');
const hash = crypto.createHash('md5').update(password).digest('hex');

// ✅ SECURE — bcrypt / argon2
import bcrypt from 'bcrypt';
const hash = await bcrypt.hash(password, 12);
```

**SSRF:**
```javascript
// ❌ VULN
const url = req.query.url;
const response = await fetch(url);

// ✅ SECURE — whitelist domain + block internal IP
import { URL } from 'url';
const allowed = ['api.partner.com'];
const parsed = new URL(url);
if (!allowed.includes(parsed.hostname)) throw new Error('Domain not allowed');
if (/^(127\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/.test(parsed.hostname))
  throw new Error('Internal IP blocked');
```

#### 5.1.3 Command Usage

```bash
# ESLint security plugin
npx eslint --ext .js,.ts,.jsx,.tsx . \
  --rulesdir node_modules/eslint-plugin-security/lib/rules/

# Semgrep — auto rules
semgrep --config=auto .
semgrep --config=p/javascript --config=p/typescript --config=p/nodejs .
semgrep --config=p/owasp-top-ten --config=p/cwe-top-25 .

# npm audit
npm audit --audit-level=moderate
npm audit fix          # auto-fix non-breaking
npm audit fix --force  # force breaking change (test setelahnya!)

# pnpm audit
pnpm audit --audit-level=moderate
pnpm audit --json > audit.json

# Snyk
snyk test                    # dependency
snyk code test               # SAST
snyk container test <image>  # container
snyk iac test                # IaC

# OSV-Scanner
osv-scanner -r .

# njsscan
njsscan --json -o njsscan-report.json .

# Retire.js (frontend lib)
retire --path ./public --outputformat json --outputpath retire.json
```

#### 5.1.4 CI/CD Snippet (GitHub Actions)

```yaml
name: Node Security Scan
on: [push, pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: pnpm install --frozen-lockfile
      - name: SAST — Semgrep
        run: |
          pip install semgrep
          semgrep ci --config=auto
      - name: SCA — npm audit
        run: pnpm audit --audit-level=high
      - name: Secret scan
        uses: gitleaks/gitleaks-action@v2
```

---

### 5.2 Python

#### 5.2.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **Bandit** | SAST | `pip install bandit` | Python-spesifik, dari PyCQA |
| **Semgrep** | SAST | `pip install semgrep` | Cross-language |
| **Pylint security plugin** | SAST | `pip install pylint pylint-security` | Linter dengan security rule |
| **pip-audit** | SCA | `pip install pip-audit` | Dari PyPA, pakai OSV |
| **Safety** | SCA | `pip install safety` | CVE check pypi |
| **pyup.io safety-db** | SCA | (built-in safety) | Database CVE |
| **Snyk** | SCA + SAST | `npm i -g snyk` atau `pip` | Multi-language |
| **PyT (Python Taint)** | SAST taint | `pip install python-taint` | Taint analysis untuk Flask/Django |
| **Dlint** | SAST | `pip install dlint` | flake8 plugin |
| **Wapiti** | DAST tapi support code | `pip install wapiti3` | Hybrid |

#### 5.2.2 Vulnerable Pattern → Secure Pattern

**SQL Injection (Django/Flask):**
```python
# ❌ VULN
cursor.execute(f"SELECT * FROM users WHERE id = {user_id}")
cursor.execute("SELECT * FROM users WHERE name = '%s'" % name)

# ✅ SECURE — parameterized
cursor.execute("SELECT * FROM users WHERE id = %s", [user_id])

# ✅ SECURE — Django ORM
User.objects.filter(id=user_id)

# ✅ SECURE — SQLAlchemy
session.query(User).filter(User.id == user_id).first()
```

**Command Injection:**
```python
# ❌ VULN
import os, subprocess
os.system(f"ls {user_input}")
subprocess.call(f"grep {pattern} file.txt", shell=True)

# ✅ SECURE
subprocess.run(["ls", user_input], shell=False)
subprocess.run(["grep", pattern, "file.txt"], shell=False)
```

**Insecure Deserialization (pickle):**
```python
# ❌ VULN — pickle dari sumber tidak trusted = RCE
import pickle
data = pickle.loads(request.body)

# ✅ SECURE — pakai JSON
import json
data = json.loads(request.body)
```

**YAML Load:**
```python
# ❌ VULN
import yaml
data = yaml.load(file)  # tanpa Loader = arbitrary code execution

# ✅ SECURE
data = yaml.safe_load(file)
# atau eksplisit Loader aman
data = yaml.load(file, Loader=yaml.SafeLoader)
```

**Path Traversal:**
```python
# ❌ VULN
filename = request.GET['file']
open(f"/uploads/{filename}").read()

# ✅ SECURE
import os
filename = os.path.basename(request.GET['file'])
filepath = os.path.realpath(os.path.join('/uploads', filename))
if not filepath.startswith('/uploads/'):
    raise PermissionError()
open(filepath).read()
```

**Weak Crypto / Random:**
```python
# ❌ VULN
import random
token = ''.join(random.choices('abcdef0123456789', k=32))

# ✅ SECURE — secrets module untuk crypto
import secrets
token = secrets.token_hex(16)
token_url = secrets.token_urlsafe(32)
```

**Flask Debug Mode di Production:**
```python
# ❌ VULN
app.run(debug=True)  # Werkzeug debugger = RCE

# ✅ SECURE
app.run(debug=False)
# atau via env
import os
app.run(debug=os.environ.get('FLASK_ENV') == 'development')
```

**SSRF di requests:**
```python
# ❌ VULN
import requests
r = requests.get(request.GET['url'])

# ✅ SECURE — validate
from urllib.parse import urlparse
import ipaddress, socket

def is_safe_url(url):
    parsed = urlparse(url)
    if parsed.scheme not in ('http', 'https'): return False
    try:
        ip = ipaddress.ip_address(socket.gethostbyname(parsed.hostname))
        if ip.is_private or ip.is_loopback or ip.is_link_local: return False
    except: return False
    return True
```

#### 5.2.3 Command Usage

```bash
# Bandit — Python SAST
bandit -r ./src -f json -o bandit-report.json
bandit -r ./src -ll  # only LOW severity ke atas
bandit -r ./src -iii # confidence MEDIUM ke atas

# Bandit dengan baseline (incremental)
bandit -r ./src -b baseline.json

# Semgrep
semgrep --config=p/python --config=p/django --config=p/flask .

# pip-audit
pip-audit
pip-audit -r requirements.txt
pip-audit --format json --output audit.json

# Safety
safety check
safety check --json
safety check -r requirements.txt --full-report

# pip list dengan vulnerability
pip list --outdated

# Snyk
snyk test --file=requirements.txt
snyk test --file=Pipfile
snyk test --file=poetry.lock

# Dlint via flake8
flake8 --select=DUO ./src

# Pylint security
pylint --load-plugins=pylint_security ./src
```

#### 5.2.4 CI/CD Snippet

```yaml
name: Python Security Scan
on: [push, pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.12' }
      - run: pip install bandit pip-audit safety semgrep
      - run: bandit -r ./src -ll
      - run: pip-audit -r requirements.txt
      - run: safety check -r requirements.txt
      - run: semgrep --config=p/python --config=p/owasp-top-ten .
```

---

### 5.3 Java / Kotlin (JVM)

#### 5.3.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **SpotBugs + FindSecBugs plugin** | SAST | Maven/Gradle plugin | Bytecode analysis |
| **Semgrep** | SAST | `pip install semgrep` | Java/Kotlin rules |
| **PMD + security ruleset** | SAST | Maven plugin | Static analysis |
| **SonarQube** | SAST + Quality | Java agent | Best for enterprise Java |
| **OWASP Dependency-Check** | SCA | Maven/Gradle plugin | NVD lookup |
| **OWASP Dependency-Track** | SCA platform | Docker | Dashboard SBOM |
| **Snyk** | SCA + SAST | CLI | Multi-language |
| **Checkmarx** | SAST | Paid | Enterprise |
| **Veracode** | SAST | Paid | Compliance focus |
| **Detekt** (Kotlin) | SAST | Gradle plugin | Kotlin static analysis |
| **MobSF** (Android APK) | SAST + DAST | Docker | Mobile spesifik |

#### 5.3.2 Vulnerable Pattern → Secure Pattern

**SQL Injection (JDBC):**
```java
// ❌ VULN
String query = "SELECT * FROM users WHERE id = " + userId;
Statement stmt = conn.createStatement();
ResultSet rs = stmt.executeQuery(query);

// ✅ SECURE — PreparedStatement
PreparedStatement ps = conn.prepareStatement("SELECT * FROM users WHERE id = ?");
ps.setInt(1, userId);
ResultSet rs = ps.executeQuery();

// ✅ SECURE — JPA
@Query("SELECT u FROM User u WHERE u.id = :id")
User findById(@Param("id") Long id);
```

**XXE (XML External Entity):**
```java
// ❌ VULN
DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
DocumentBuilder db = dbf.newDocumentBuilder();
Document doc = db.parse(userInput);

// ✅ SECURE
DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
dbf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
dbf.setFeature("http://xml.org/sax/features/external-general-entities", false);
dbf.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
dbf.setXIncludeAware(false);
dbf.setExpandEntityReferences(false);
```

**Insecure Deserialization:**
```java
// ❌ VULN — Java native serialization
ObjectInputStream ois = new ObjectInputStream(input);
Object obj = ois.readObject();

// ✅ SECURE — pakai JSON (Jackson) dengan whitelist class
ObjectMapper mapper = new ObjectMapper();
mapper.activateDefaultTyping(LaissezFaireSubTypeValidator.instance,
    ObjectMapper.DefaultTyping.NON_FINAL); // ATAU pakai allow-list
User user = mapper.readValue(json, User.class);
```

**Command Injection (Runtime.exec):**
```java
// ❌ VULN
Runtime.getRuntime().exec("ls " + userInput);

// ✅ SECURE — pakai ProcessBuilder dengan args array
ProcessBuilder pb = new ProcessBuilder("ls", userInput);
pb.start();
```

**Path Traversal:**
```java
// ❌ VULN
File f = new File("/uploads/" + filename);
return Files.readAllBytes(f.toPath());

// ✅ SECURE
Path basePath = Paths.get("/uploads").normalize();
Path resolvedPath = basePath.resolve(filename).normalize();
if (!resolvedPath.startsWith(basePath)) throw new SecurityException();
return Files.readAllBytes(resolvedPath);
```

**Weak Crypto:**
```java
// ❌ VULN
MessageDigest md = MessageDigest.getInstance("MD5");
Cipher cipher = Cipher.getInstance("DES");
Cipher cbc = Cipher.getInstance("AES/CBC/PKCS5Padding"); // CBC mode vuln padding oracle

// ✅ SECURE
MessageDigest md = MessageDigest.getInstance("SHA-256");
Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
// Password hashing
String hash = BCrypt.hashpw(password, BCrypt.gensalt(12));
```

**SSRF (Spring/Apache HttpClient):**
```java
// ❌ VULN
URL url = new URL(request.getParameter("url"));
url.openConnection().getInputStream();

// ✅ SECURE — validate
List<String> whitelist = List.of("api.partner.com");
URI uri = URI.create(userInput);
if (!whitelist.contains(uri.getHost())) throw new SecurityException();
InetAddress addr = InetAddress.getByName(uri.getHost());
if (addr.isLoopbackAddress() || addr.isSiteLocalAddress() || addr.isAnyLocalAddress())
    throw new SecurityException();
```

**Spring Security Misconfig:**
```java
// ❌ VULN — disable CSRF tanpa alasan jelas, permit all
@Override
protected void configure(HttpSecurity http) throws Exception {
    http.csrf().disable()
        .authorizeRequests().anyRequest().permitAll();
}

// ✅ SECURE
http.csrf(csrf -> csrf.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse()))
    .authorizeHttpRequests(auth -> auth
        .requestMatchers("/api/public/**").permitAll()
        .requestMatchers("/api/admin/**").hasRole("ADMIN")
        .anyRequest().authenticated());
```

#### 5.3.3 Command Usage

```bash
# SpotBugs + FindSecBugs (Maven)
mvn com.github.spotbugs:spotbugs-maven-plugin:check
# pom.xml: tambah dependency edu.umd.cs.findbugs:findsecbugs-plugin

# SpotBugs Gradle
./gradlew spotbugsMain

# OWASP Dependency-Check
mvn org.owasp:dependency-check-maven:check
# atau standalone
dependency-check --project myapp --scan ./

# Snyk
snyk test --maven-aggregate-project
snyk test --gradle-sub-project=app

# Semgrep
semgrep --config=p/java --config=p/owasp-top-ten .

# Detekt (Kotlin)
./gradlew detekt

# SonarQube scan
mvn sonar:sonar -Dsonar.host.url=http://sonarqube:9000
```

#### 5.3.4 CI/CD Snippet (Maven)

```yaml
name: Java Security
on: [push, pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: 'temurin', java-version: '17' }
      - run: mvn -B verify
      - run: mvn org.owasp:dependency-check-maven:check
      - run: mvn com.github.spotbugs:spotbugs-maven-plugin:check
      - name: Semgrep
        run: |
          pip install semgrep
          semgrep --config=p/java --config=p/owasp-top-ten --error
```

---

### 5.4 PHP

#### 5.4.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **PHPStan + extensions** | SAST | `composer require --dev phpstan/phpstan` | Type-safety |
| **Psalm** | SAST | `composer require --dev vimeo/psalm` | Vimeo, taint analysis |
| **Phan** | SAST | `composer require --dev phan/phan` | Etsy tool |
| **RIPS** | SAST | Paid | PHP-spesifik |
| **PHP Security Checker** | SCA | `composer audit` | Built-in (composer 2.4+) |
| **SensioLabs Security Checker** | SCA (deprecated) | `local-php-security-checker` | Symfony, deprecated |
| **Roave Security Advisories** | SCA | `composer require --dev roave/security-advisories:dev-latest` | Block vuln dep |
| **Semgrep** | SAST | `pip install semgrep` | Cross-language |
| **PHP_CodeSniffer + security ruleset** | SAST | `composer require --dev squizlabs/php_codesniffer` | Linter |
| **Wapiti** | DAST | `pip install wapiti3` | Web scanner |
| **Progpilot** | SAST taint | composer | Open source |

#### 5.4.2 Vulnerable Pattern → Secure Pattern

**SQL Injection:**
```php
// ❌ VULN
$id = $_GET['id'];
$result = mysqli_query($conn, "SELECT * FROM users WHERE id = $id");

// ✅ SECURE — prepared statement
$stmt = $conn->prepare("SELECT * FROM users WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();

// ✅ SECURE — PDO
$stmt = $pdo->prepare("SELECT * FROM users WHERE id = :id");
$stmt->execute(['id' => $id]);

// ✅ SECURE — Laravel Eloquent
$user = User::find($id);
```

**XSS:**
```php
// ❌ VULN
echo "Hello " . $_GET['name'];

// ✅ SECURE
echo "Hello " . htmlspecialchars($_GET['name'], ENT_QUOTES, 'UTF-8');

// ✅ SECURE — Blade (Laravel)
{{ $name }}  {{-- auto-escaped --}}
{!! $html !!}  {{-- raw, hati-hati --}}
```

**File Inclusion (LFI/RFI):**
```php
// ❌ VULN
include($_GET['page'] . '.php');

// ✅ SECURE — whitelist
$allowed = ['home', 'about', 'contact'];
$page = in_array($_GET['page'], $allowed) ? $_GET['page'] : 'home';
include($page . '.php');
```

**Command Injection:**
```php
// ❌ VULN
system("ping " . $_GET['host']);
exec("convert " . $_GET['file'] . " out.png");

// ✅ SECURE
$host = escapeshellarg($_GET['host']);
system("ping $host");

// ✅ BETTER — validate input
if (!filter_var($host, FILTER_VALIDATE_IP)) {
    die('Invalid IP');
}
```

**Unserialize:**
```php
// ❌ VULN — object injection
$data = unserialize($_COOKIE['session']);

// ✅ SECURE — pakai JSON
$data = json_decode($_COOKIE['session'], true);

// ✅ SECURE — unserialize dengan allowed_classes
$data = unserialize($input, ['allowed_classes' => false]);
$data = unserialize($input, ['allowed_classes' => [User::class]]);
```

**Weak Crypto (password):**
```php
// ❌ VULN
$hash = md5($password);
$hash = sha1($password);

// ✅ SECURE
$hash = password_hash($password, PASSWORD_ARGON2ID);
if (password_verify($password, $hash)) { /* ok */ }
```

**Laravel Mass Assignment:**
```php
// ❌ VULN — guarded kosong + $fillable kosong
class User extends Model {
    protected $guarded = [];
}
User::create($request->all()); // user bisa set role=admin

// ✅ SECURE
class User extends Model {
    protected $fillable = ['name', 'email', 'password'];
    // atau
    protected $guarded = ['id', 'role', 'is_admin'];
}
User::create($request->only(['name', 'email', 'password']));
```

#### 5.4.3 Command Usage

```bash
# PHPStan
./vendor/bin/phpstan analyse src --level=max

# Psalm + taint analysis
./vendor/bin/psalm --taint-analysis
./vendor/bin/psalm --init

# Composer audit (2.4+)
composer audit
composer audit --format=json

# Local PHP Security Checker
local-php-security-checker --path=./

# Semgrep
semgrep --config=p/php --config=p/laravel --config=p/owasp-top-ten .

# Snyk
snyk test
```

#### 5.4.4 CI/CD Snippet

```yaml
name: PHP Security
on: [push, pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: shivammathur/setup-php@v2
        with: { php-version: '8.3' }
      - run: composer install --no-progress
      - run: composer audit
      - run: ./vendor/bin/phpstan analyse src --level=8
      - run: ./vendor/bin/psalm --taint-analysis
      - name: Semgrep
        run: |
          pip install semgrep
          semgrep --config=p/php --config=p/owasp-top-ten --error
```

---

### 5.5 Go (Golang)

#### 5.5.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **gosec** | SAST | `go install github.com/securego/gosec/v2/cmd/gosec@latest` | Go-spesifik |
| **govulncheck** | SCA | `go install golang.org/x/vuln/cmd/govulncheck@latest` | Official Go team |
| **nancy** | SCA | `go install github.com/sonatype-nexus-community/nancy@latest` | OSS Index |
| **staticcheck** | SAST + Quality | `go install honnef.co/go/tools/cmd/staticcheck@latest` | Lint + bug |
| **Semgrep** | SAST | `pip install semgrep` | Cross-lang |
| **Snyk** | SCA + SAST | CLI | Multi-language |
| **Trivy** | SCA + IaC | `apt install trivy` | All-in-one |

#### 5.5.2 Vulnerable Pattern → Secure Pattern

**SQL Injection:**
```go
// ❌ VULN
query := fmt.Sprintf("SELECT * FROM users WHERE id = %s", userID)
rows, _ := db.Query(query)

// ✅ SECURE — parameterized
rows, _ := db.Query("SELECT * FROM users WHERE id = $1", userID)

// ✅ SECURE — GORM
var user User
db.First(&user, userID)
```

**Command Injection:**
```go
// ❌ VULN
import "os/exec"
exec.Command("sh", "-c", "ls "+userInput).Output()

// ✅ SECURE
exec.Command("ls", userInput).Output()
```

**Path Traversal:**
```go
// ❌ VULN
data, _ := ioutil.ReadFile("/uploads/" + filename)

// ✅ SECURE
import "path/filepath"
cleanPath := filepath.Clean(filepath.Join("/uploads", filename))
if !strings.HasPrefix(cleanPath, "/uploads/") {
    return errors.New("invalid path")
}
data, _ := ioutil.ReadFile(cleanPath)
```

**Weak Random:**
```go
// ❌ VULN
import "math/rand"
token := fmt.Sprintf("%d", rand.Int63())

// ✅ SECURE
import "crypto/rand"
b := make([]byte, 32)
rand.Read(b)
token := hex.EncodeToString(b)
```

**Insecure TLS:**
```go
// ❌ VULN
tlsConfig := &tls.Config{InsecureSkipVerify: true}

// ✅ SECURE
tlsConfig := &tls.Config{
    MinVersion: tls.VersionTLS12,
    InsecureSkipVerify: false,
}
```

**Hardcoded Secret:**
```go
// ❌ VULN
const APIKey = "sk-live-abc123"

// ✅ SECURE
apiKey := os.Getenv("API_KEY")
if apiKey == "" { log.Fatal("API_KEY required") }
```

**SSRF:**
```go
// ❌ VULN
resp, _ := http.Get(userURL)

// ✅ SECURE — validate
u, err := url.Parse(userURL)
if err != nil || !slices.Contains(whitelist, u.Hostname()) {
    return errors.New("not allowed")
}
ips, _ := net.LookupIP(u.Hostname())
for _, ip := range ips {
    if ip.IsLoopback() || ip.IsPrivate() {
        return errors.New("internal IP blocked")
    }
}
```

#### 5.5.3 Command Usage

```bash
# gosec
gosec ./...
gosec -fmt=json -out=gosec-report.json ./...
gosec -severity=high -confidence=high ./...

# govulncheck (official)
govulncheck ./...

# nancy (Sonatype)
go list -json -deps ./... | nancy sleuth

# staticcheck
staticcheck ./...

# Semgrep
semgrep --config=p/golang --config=p/owasp-top-ten .

# Snyk
snyk test
```

#### 5.5.4 CI/CD Snippet

```yaml
name: Go Security
on: [push, pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-go@v5
        with: { go-version: '1.22' }
      - run: go install github.com/securego/gosec/v2/cmd/gosec@latest
      - run: gosec -severity=medium ./...
      - run: go install golang.org/x/vuln/cmd/govulncheck@latest
      - run: govulncheck ./...
```

---

### 5.6 C# / .NET

#### 5.6.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **Roslyn Security Analyzers** | SAST | NuGet | Microsoft official |
| **Security Code Scan** | SAST | NuGet `SecurityCodeScan.VS2019` | .NET-spesifik |
| **SonarQube / SonarLint** | SAST | NuGet | Enterprise |
| **dotnet list package --vulnerable** | SCA | Built-in `dotnet` CLI | Resmi |
| **OWASP Dependency-Check** | SCA | CLI | NVD lookup |
| **Snyk** | SCA + SAST | CLI | Multi-language |
| **Semgrep** | SAST | `pip install semgrep` | Cross-lang |
| **Puma Scan** | SAST | NuGet (deprecated) | Legacy |

#### 5.6.2 Vulnerable Pattern → Secure Pattern

**SQL Injection:**
```csharp
// ❌ VULN
var query = $"SELECT * FROM Users WHERE Id = {userId}";
var cmd = new SqlCommand(query, conn);

// ✅ SECURE — parameterized
var cmd = new SqlCommand("SELECT * FROM Users WHERE Id = @id", conn);
cmd.Parameters.AddWithValue("@id", userId);

// ✅ SECURE — Entity Framework
var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
```

**XSS in Razor:**
```csharp
// ❌ VULN — Html.Raw
@Html.Raw(Model.UserInput)

// ✅ SECURE — auto-escape (default)
@Model.UserInput

// ✅ SECURE — HtmlEncoder
@System.Text.Encodings.Web.HtmlEncoder.Default.Encode(Model.UserInput)
```

**Insecure Deserialization (BinaryFormatter):**
```csharp
// ❌ VULN — BinaryFormatter
var formatter = new BinaryFormatter();
var obj = formatter.Deserialize(stream); // RCE risk

// ✅ SECURE — System.Text.Json
var obj = JsonSerializer.Deserialize<User>(json);
```

**Path Traversal:**
```csharp
// ❌ VULN
var file = File.ReadAllBytes($"/uploads/{filename}");

// ✅ SECURE
var basePath = Path.GetFullPath("/uploads");
var fullPath = Path.GetFullPath(Path.Combine(basePath, filename));
if (!fullPath.StartsWith(basePath + Path.DirectorySeparatorChar))
    throw new UnauthorizedAccessException();
var file = File.ReadAllBytes(fullPath);
```

**Weak Crypto:**
```csharp
// ❌ VULN
using var md5 = MD5.Create();
var hash = md5.ComputeHash(passwordBytes);

// ✅ SECURE — PBKDF2 / Rfc2898DeriveBytes
using var pbkdf2 = new Rfc2898DeriveBytes(password, salt, 100_000, HashAlgorithmName.SHA256);
var hash = pbkdf2.GetBytes(32);

// ✅ ASP.NET Identity built-in
PasswordHasher<User> hasher = new();
string hash = hasher.HashPassword(user, password);
```

**XXE:**
```csharp
// ❌ VULN — XmlDocument default
var doc = new XmlDocument();
doc.Load(stream);

// ✅ SECURE (.NET Framework — di .NET Core/5+ default sudah aman)
var doc = new XmlDocument {
    XmlResolver = null
};
```

**Hardcoded Connection String:**
```csharp
// ❌ VULN
const string ConnectionString = "Server=...;User=sa;Password=P@ssw0rd;";

// ✅ SECURE — IConfiguration / User Secrets / Azure Key Vault
var cs = builder.Configuration.GetConnectionString("Default");
// dotnet user-secrets set "ConnectionStrings:Default" "..."
```

#### 5.6.3 Command Usage

```bash
# Security Code Scan via dotnet build
dotnet build /p:RunAnalyzersDuringBuild=true

# dotnet vulnerable package list
dotnet list package --vulnerable
dotnet list package --vulnerable --include-transitive

# Outdated check
dotnet list package --outdated

# OWASP Dependency-Check
dependency-check --project myapp --scan ./

# Semgrep
semgrep --config=p/csharp --config=p/owasp-top-ten .

# Snyk
snyk test
```

#### 5.6.4 CI/CD Snippet

```yaml
name: .NET Security
on: [push, pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: '8.x' }
      - run: dotnet restore
      - run: dotnet list package --vulnerable --include-transitive
      - run: dotnet build --no-restore /warnaserror
      - name: Semgrep
        run: |
          pip install semgrep
          semgrep --config=p/csharp --error
```

---

### 5.7 Ruby

#### 5.7.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **Brakeman** | SAST | `gem install brakeman` | Rails-spesifik |
| **bundler-audit** | SCA | `gem install bundler-audit` | Ruby gems |
| **dawnscanner** | SAST | `gem install dawnscanner` | Rails/Sinatra |
| **RuboCop + ruby-security** | SAST (linter) | `gem install rubocop` | Style + security |
| **Snyk** | SCA + SAST | CLI | Multi-language |
| **Semgrep** | SAST | `pip install semgrep` | Cross-lang |

#### 5.7.2 Vulnerable Pattern → Secure Pattern

**SQL Injection (Rails):**
```ruby
# ❌ VULN
User.where("name = '#{params[:name]}'")
User.find_by_sql("SELECT * FROM users WHERE id = #{params[:id]}")

# ✅ SECURE
User.where(name: params[:name])
User.where("name = ?", params[:name])
User.find_by_sql(["SELECT * FROM users WHERE id = ?", params[:id]])
```

**Command Injection:**
```ruby
# ❌ VULN
system("ls #{params[:dir]}")
`ping #{params[:host]}`
%x(echo #{params[:msg]})

# ✅ SECURE
system("ls", params[:dir])
IO.popen(["ls", params[:dir]])
```

**Mass Assignment:**
```ruby
# ❌ VULN
User.create(params[:user])

# ✅ SECURE — strong parameters
def user_params
  params.require(:user).permit(:name, :email, :password)
end
User.create(user_params)
```

**Insecure Deserialization (YAML/Marshal):**
```ruby
# ❌ VULN
data = YAML.load(user_input)
data = Marshal.load(user_input)

# ✅ SECURE
data = YAML.safe_load(user_input)
data = JSON.parse(user_input)
```

**SSRF:**
```ruby
# ❌ VULN
response = Net::HTTP.get(URI(params[:url]))

# ✅ SECURE
require 'resolv'
uri = URI.parse(params[:url])
raise 'invalid scheme' unless %w[http https].include?(uri.scheme)
ip = Resolv.getaddress(uri.host)
raise 'private IP' if IPAddr.new(ip).private?
```

#### 5.7.3 Command Usage

```bash
# Brakeman
brakeman -A
brakeman -o report.html
brakeman --confidence-level 2  # MEDIUM ke atas

# bundler-audit
bundle audit check --update
bundle audit check --format json

# dawnscanner
dawn .

# Semgrep
semgrep --config=p/ruby --config=p/rails .

# Snyk
snyk test
```

#### 5.7.4 CI/CD Snippet

```yaml
name: Ruby Security
on: [push, pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ruby/setup-ruby@v1
        with: { ruby-version: '3.3' }
      - run: bundle install
      - run: bundle exec brakeman -w2
      - run: bundle exec bundle-audit check --update
```

---

### 5.8 C / C++

#### 5.8.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **Cppcheck** | SAST | `apt install cppcheck` | Free, fast |
| **Clang Static Analyzer** | SAST | LLVM | `scan-build` |
| **Clang-Tidy** | SAST (linter) | LLVM | Modernize + security |
| **Flawfinder** | SAST | `pip install flawfinder` | Old but classic |
| **RATS** | SAST | apt | Quick scan |
| **CodeChecker** | SAST | Ericsson | Wrapper around Clang |
| **Coverity** | SAST | Paid | Enterprise C/C++ |
| **Semgrep** | SAST | `pip install semgrep` | Cross-lang (subset) |
| **AFL++** | Fuzzing | git | American Fuzzy Lop |
| **libFuzzer** | Fuzzing | LLVM | In-process fuzzer |
| **Valgrind** | Memory check (runtime) | apt | Memory leak, UAF |
| **ASan / UBSan / TSan** | Runtime sanitizer | GCC/Clang | Sanitizers compile-time |

#### 5.8.2 Vulnerable Pattern → Secure Pattern

**Buffer Overflow:**
```c
// ❌ VULN
char buffer[10];
strcpy(buffer, user_input);   // no length check
gets(buffer);                 // banned, never use

// ✅ SECURE
char buffer[10];
strncpy(buffer, user_input, sizeof(buffer) - 1);
buffer[sizeof(buffer) - 1] = '\0';
// atau pakai snprintf
snprintf(buffer, sizeof(buffer), "%s", user_input);
// atau fgets
fgets(buffer, sizeof(buffer), stdin);
```

**Format String:**
```c
// ❌ VULN
printf(user_input);

// ✅ SECURE
printf("%s", user_input);
```

**Integer Overflow:**
```c
// ❌ VULN
int size = user_input;
char *buf = malloc(size * sizeof(int)); // overflow possible

// ✅ SECURE
if (size <= 0 || size > MAX_SIZE) return -1;
char *buf = calloc(size, sizeof(int));
if (!buf) return -1;
```

**Use After Free:**
```c
// ❌ VULN
free(ptr);
ptr->field = 0; // UAF

// ✅ SECURE
free(ptr);
ptr = NULL;
```

**TOCTOU (Time of Check, Time of Use):**
```c
// ❌ VULN
if (access(file, R_OK) == 0) {  // check
    fd = open(file, O_RDONLY);  // use (race)
}

// ✅ SECURE
fd = open(file, O_RDONLY);
if (fd < 0) return -1;
// check via fstat
```

**Command Injection (system):**
```c
// ❌ VULN
char cmd[256];
sprintf(cmd, "ls %s", user_input);
system(cmd);

// ✅ SECURE — pakai execve dengan args array
execve("/bin/ls", (char *[]){"ls", user_input, NULL}, envp);
```

#### 5.8.3 Command Usage

```bash
# Cppcheck
cppcheck --enable=all --inconclusive --xml --xml-version=2 ./src 2> cppcheck.xml
cppcheck --enable=warning,style,security ./src

# Clang Static Analyzer
scan-build make
scan-build -o report make

# Clang-Tidy
clang-tidy src/*.cpp -- -Iinclude/

# Flawfinder
flawfinder --minlevel=2 ./src

# RATS
rats --xml ./src

# Compile with sanitizer (ASan)
gcc -fsanitize=address -g -o prog prog.c
./prog  # akan detect memory bug runtime

# AFL++ fuzzing
afl-fuzz -i input/ -o output/ ./prog @@
```

---

### 5.9 Rust

#### 5.9.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **cargo audit** | SCA | `cargo install cargo-audit` | RustSec advisory |
| **cargo deny** | SCA + License | `cargo install cargo-deny` | Multi-purpose |
| **cargo geiger** | Unsafe code detect | `cargo install cargo-geiger` | Count unsafe block |
| **Clippy** | SAST (linter) | `rustup component add clippy` | Lints quality + security |
| **rust-analyzer** | IDE | LSP | Real-time check |
| **Semgrep** | SAST | `pip install semgrep` | Limited Rust support |

#### 5.9.2 Vulnerable Pattern

**Unsafe block:**
```rust
// ⚠️ HATI-HATI
unsafe {
    *ptr = 42; // raw pointer access
    std::mem::transmute(value); // type punning
}

// ✅ Selalu validate sebelum unsafe + minimize scope
```

**Panicking di production:**
```rust
// ❌ VULN — DoS via panic
let value: i32 = input.parse().unwrap();

// ✅ SECURE
let value: i32 = input.parse().map_err(|_| MyError::Invalid)?;
```

**SQL Injection (sqlx tanpa parameterized):**
```rust
// ❌ VULN
sqlx::query(&format!("SELECT * FROM users WHERE id = {}", id))

// ✅ SECURE
sqlx::query!("SELECT * FROM users WHERE id = $1", id)
```

#### 5.9.3 Command Usage

```bash
# cargo audit
cargo audit
cargo audit --json
cargo audit --deny warnings

# cargo deny
cargo deny check
cargo deny check advisories
cargo deny check licenses
cargo deny check bans

# cargo geiger (unsafe count)
cargo geiger

# Clippy
cargo clippy -- -D warnings
cargo clippy -- -W clippy::pedantic
```

---

### 5.10 Mobile: Android (Java/Kotlin)

#### 5.10.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **MobSF** | SAST + DAST | Docker `mobsf/mobsf` | Mobile spesifik (APK + iOS) |
| **QARK** | SAST | `pip install qark` | LinkedIn |
| **AndroBugs** | SAST | git | APK scanner |
| **APKLeaks** | Secret in APK | `pip install apkleaks` | Find secret di APK |
| **jadx** | Decompiler | OSS | Reverse engineer APK |
| **apktool** | APK unpack | OSS | Resource extraction |
| **Frida** | Dynamic instrument | OSS | Runtime hooking |
| **Drozer** | Mobile DAST | OSS | Mobile vuln assessment |
| **Android Lint** | Built-in | Android Studio | Quality + security |
| **Detekt** | Kotlin SAST | Gradle plugin | Kotlin-spesifik |

#### 5.10.2 Vulnerable Pattern (Android)

**Insecure Data Storage:**
```kotlin
// ❌ VULN — SharedPreferences MODE_WORLD_READABLE
context.getSharedPreferences("prefs", Context.MODE_WORLD_READABLE)
    .edit().putString("token", token).apply()

// ✅ SECURE — EncryptedSharedPreferences
val masterKey = MasterKey.Builder(context)
    .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
    .build()
val prefs = EncryptedSharedPreferences.create(
    context, "prefs", masterKey,
    EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
    EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
)
```

**Exported Component (Intent Hijacking):**
```xml
<!-- ❌ VULN -->
<activity android:name=".SecretActivity" android:exported="true"/>

<!-- ✅ SECURE -->
<activity android:name=".SecretActivity" android:exported="false"/>
```

**WebView Insecure:**
```kotlin
// ❌ VULN
webView.settings.javaScriptEnabled = true
webView.settings.allowFileAccess = true
webView.addJavascriptInterface(JsInterface(), "android")

// ✅ SECURE — only enable jika perlu, limit interface
webView.settings.javaScriptEnabled = false  // default
webView.settings.allowFileAccess = false
// kalau pakai JS interface, validate origin & limit method
```

**Certificate Pinning Missing:**
```kotlin
// ✅ SECURE — OkHttp pinning
val certPinner = CertificatePinner.Builder()
    .add("api.example.com", "sha256/AAAAAAAAAAAAA=")
    .build()
val client = OkHttpClient.Builder().certificatePinner(certPinner).build()
```

#### 5.10.3 Command Usage

```bash
# MobSF (Docker)
docker run -it -p 8000:8000 opensecurity/mobile-security-framework-mobsf
# Upload APK via web UI di http://localhost:8000

# QARK
qark --apk app-release.apk --report-type html

# APKLeaks
apkleaks -f app.apk -o report.txt

# Decompile dengan jadx
jadx -d output app.apk

# apktool unpack
apktool d app.apk -o app-decoded/

# Frida
frida -U -f com.example.app -l hook.js
```

---

### 5.11 Mobile: iOS (Swift/Objective-C)

#### 5.11.1 Tools Wajib

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **MobSF** | SAST | Docker | iOS .ipa scanner |
| **iOS Security Suite** | Runtime | CocoaPods | Anti-tamper, anti-debug |
| **objection** | Dynamic | `pip install objection` | Frida-based |
| **class-dump** | Reverse | brew | Header dump |
| **otool** | Mach-O inspect | Xcode | Built-in |
| **Hopper** | Decompiler | Paid/trial | Mac |
| **SwiftLint** | Linter | brew `swiftlint` | Code quality + some security |
| **Periphery** | Dead code | brew | Unused code |

#### 5.11.2 Vulnerable Pattern (iOS)

**Insecure Keychain:**
```swift
// ❌ VULN — kSecAttrAccessibleAlways
let query: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrAccessible as String: kSecAttrAccessibleAlways
]

// ✅ SECURE
let query: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrAccessible as String: kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly
]
```

**ATS (App Transport Security) Disabled:**
```xml
<!-- ❌ VULN — Info.plist -->
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSAllowsArbitraryLoads</key>
    <true/>
</dict>

<!-- ✅ SECURE — exception per domain saja -->
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSExceptionDomains</key>
    <dict>
        <key>legacy-api.example.com</key>
        <dict>
            <key>NSExceptionRequiresForwardSecrecy</key>
            <false/>
        </dict>
    </dict>
</dict>
```

**Logging Sensitive Data:**
```swift
// ❌ VULN
print("User token: \(token)")
NSLog("Password: %@", password)

// ✅ SECURE — never log sensitive
os_log("User logged in", log: .default, type: .info)
// pakai os_log dengan privacy modifier (iOS 14+)
os_log("User: \(username, privacy: .private)")
```

---

### 5.12 SQL & Database Scripts

#### 5.12.1 Tools

| Tool | Kategori | Catatan |
|------|----------|---------|
| **sqlfluff** | SQL linter | `pip install sqlfluff` |
| **Semgrep** | SAST | Rule custom untuk SQL pattern |
| **ScubaDiver** | DB scanner | Misc DB |
| **sqlmap** | Runtime (DAST) | Lihat pentest guide |

#### 5.12.2 Risky Pattern

```sql
-- ❌ VULN — GRANT terlalu broad
GRANT ALL PRIVILEGES ON *.* TO 'app'@'%';

-- ✅ SECURE — least privilege
GRANT SELECT, INSERT, UPDATE ON app_db.* TO 'app'@'10.0.0.%';

-- ❌ VULN — stored proc dengan dynamic SQL
CREATE PROCEDURE SearchUser(@name VARCHAR(100))
AS
BEGIN
    EXEC('SELECT * FROM users WHERE name = ''' + @name + '''')
END

-- ✅ SECURE — parameterized
CREATE PROCEDURE SearchUser(@name VARCHAR(100))
AS
BEGIN
    SELECT * FROM users WHERE name = @name
END

-- ❌ VULN — password disimpan plaintext
INSERT INTO users (username, password) VALUES ('admin', 'P@ssw0rd');

-- ✅ SECURE — hashed di aplikasi, simpan hash
INSERT INTO users (username, password_hash) VALUES ('admin', '$argon2id$...');
```

#### 5.12.3 Migration Script Audit

| Periksa | Risiko |
|---------|--------|
| `DROP TABLE` di production migration | Data loss |
| Schema change tanpa transaction | Inconsistent state |
| Default password di seed | Unauthorized access |
| Missing `NOT NULL` di kolom sensitive | Data quality / NULL bypass |
| Missing index di kolom sering query | DoS via slow query |
| Trigger eksekusi raw input | SQL injection |

---

### 5.13 Shell Script (Bash / PowerShell)

#### 5.13.1 Tools

| Tool | Kategori | Install | Catatan |
|------|----------|---------|---------|
| **ShellCheck** | Bash SAST | `apt install shellcheck` | Bash-spesifik |
| **bashate** | Bash linter | `pip install bashate` | OpenStack |
| **PSScriptAnalyzer** | PowerShell SAST | `Install-Module PSScriptAnalyzer` | MS |
| **Semgrep** | SAST | `pip install semgrep` | Rule custom |

#### 5.13.2 Vulnerable Pattern

**Bash — Unquoted Variable:**
```bash
# ❌ VULN — kalau $file = "; rm -rf /"
rm $file

# ✅ SECURE
rm "$file"
```

**Eval Injection:**
```bash
# ❌ VULN
eval "$user_input"

# ✅ SECURE — jangan pakai eval untuk user input
case "$user_input" in
    valid_option1|valid_option2) do_action ;;
    *) echo "invalid" ;;
esac
```

**Curl Pipe to Shell (RCE supply chain):**
```bash
# ❌ VULN — kalau attacker hijack server
curl https://example.com/install.sh | bash

# ✅ SECURE — verify hash
curl -o install.sh https://example.com/install.sh
echo "expected_sha256  install.sh" | sha256sum -c
bash install.sh
```

**PowerShell — Invoke-Expression:**
```powershell
# ❌ VULN
Invoke-Expression $userInput

# ✅ SECURE — pakai param validation + whitelist
param([ValidateSet('start', 'stop', 'restart')] $action)
& "service-control" $action
```

#### 5.13.3 Command Usage

```bash
# ShellCheck
shellcheck *.sh
shellcheck -f json *.sh > shellcheck.json
shellcheck -S error *.sh

# PSScriptAnalyzer
Invoke-ScriptAnalyzer -Path ./scripts -Recurse -Severity Error
```

---

## 6. Secret Scanning

### 6.1 Apa yang Di-detect

| Tipe Secret | Pattern | Risk |
|-------------|---------|------|
| AWS Access Key | `AKIA[0-9A-Z]{16}` | Cloud takeover |
| AWS Secret Key | 40-char base64 | Cloud takeover |
| GCP Service Account | JSON file dengan `private_key` | GCP takeover |
| Azure SAS Token | `?sv=...&sig=...` | Storage takeover |
| GitHub Token | `ghp_`, `gho_`, `ghu_`, `ghs_`, `ghr_` | Repo takeover |
| GitLab Token | `glpat-` | Repo takeover |
| Slack Token | `xoxb-`, `xoxp-`, `xoxa-` | Workspace access |
| Stripe Key | `sk_live_`, `pk_live_` | Payment fraud |
| JWT Secret | strings di config | Token forgery |
| Database URL | `postgres://user:pass@host/db` | Data breach |
| Private Key | `-----BEGIN RSA PRIVATE KEY-----` | Auth bypass |
| API Key generic | high entropy string | Various |
| Password | `password=`, `pwd:`, etc | Credential leak |
| OAuth Token | various pattern | App takeover |
| Twilio | `SK[0-9a-f]{32}` | SMS abuse |
| SendGrid | `SG.[A-Za-z0-9_-]{22}.[A-Za-z0-9_-]{43}` | Email abuse |

### 6.2 Tools Detail

| Tool | Pros | Cons | Best Use |
|------|------|------|----------|
| **gitleaks** | Fast, low false positive, regex bagus | False positive masih ada | CI/CD scan + git history |
| **TruffleHog** | Verification via API call (actual valid?) | Slower karena API calls | Verify finding sebelum lapor |
| **detect-secrets** | Yelp, plugin pre-commit | Banyak false positive | Pre-commit hook |
| **GitHub Secret Scanning** | Built-in di GitHub, partner integration | Hanya untuk GitHub | Auto-scan public repo |
| **Talisman** | Pre-commit, prevent leak | Coverage terbatas | Pre-commit hook |
| **whispers** | Multi-format config | Maintenance kurang | Audit config file |
| **Trivy** | All-in-one | Bukan spesialis secret | One-stop scan |

### 6.3 Command Usage

```bash
# gitleaks — scan working tree
gitleaks detect --source . --verbose

# gitleaks — scan git history (semua commit)
gitleaks detect --source . --log-opts="--all --full-history"

# gitleaks — scan staged (pre-commit)
gitleaks protect --staged

# gitleaks — config custom
gitleaks detect --config .gitleaks.toml

# TruffleHog — git history + verification
trufflehog git file://. --only-verified
trufflehog filesystem ./ --only-verified

# detect-secrets — initial baseline
detect-secrets scan > .secrets.baseline
# audit
detect-secrets audit .secrets.baseline
# pre-commit
pre-commit install

# Trivy secret
trivy fs --scanners secret ./
```

### 6.4 Kalau Secret Sudah Leak di Git History

**Workflow remediation:**

1. **🚨 Immediate rotation** — invalidate secret yang leak di provider (AWS console, etc).
2. **Audit usage** — cek log apakah secret ke-exploit.
3. **Clean git history** — pakai `git filter-repo` atau BFG Repo-Cleaner.
   ```bash
   # BFG (recommended)
   bfg --delete-files .env
   bfg --replace-text passwords.txt
   git reflog expire --expire=now --all
   git gc --prune=now --aggressive

   # git filter-repo
   git filter-repo --invert-paths --path .env
   ```
4. **Force push** — hati-hati, koordinasi dengan team (rewrite history).
5. **Notify team** — semua collaborator wajib re-clone.
6. **Post-mortem** — kenapa secret bisa masuk repo? Add prevention (pre-commit hook, .gitignore).

> ⚠️ **Penting:** Walaupun secret sudah di-remove dari git history, asumsikan **sudah compromise**. Wajib rotation.

### 6.5 Pre-commit Hook (Recommended)

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.18.0
    hooks:
      - id: gitleaks
  - repo: https://github.com/Yelp/detect-secrets
    rev: v1.4.0
    hooks:
      - id: detect-secrets
        args: ['--baseline', '.secrets.baseline']
```

```bash
pre-commit install
# Setiap git commit otomatis di-scan
```

---

## 7. Software Composition Analysis (SCA) & Dependency

### 7.1 Konsep

SCA = analisa dependency third-party untuk:
1. **CVE matching** — apakah dep punya vulnerability known?
2. **License compliance** — apakah lisensi compatible?
3. **Outdated detection** — apakah dep punya versi lebih baru?
4. **Transitive dependency** — dependency dari dependency (chain).
5. **Typosquatting** — package palsu (mis. `lodahs` vs `lodash`).

### 7.2 Sumber Database CVE

| Database | URL | Update Freq |
|----------|-----|-------------|
| **NVD** (NIST) | https://nvd.nist.gov/ | Daily |
| **GHSA** (GitHub Security Advisory) | https://github.com/advisories | Real-time |
| **OSV** (Google) | https://osv.dev/ | Real-time, aggregated |
| **RustSec** | https://rustsec.org/ | Rust-spesifik |
| **PyUp Safety DB** | https://pyup.io/safety/ | Python-spesifik |
| **NPM Advisory** | npm registry | Real-time |
| **Sonatype OSS Index** | https://ossindex.sonatype.org/ | Daily |
| **Snyk Vuln DB** | https://snyk.io/vuln | Real-time, proprietary |

### 7.3 Multi-Ecosystem Tools

| Tool | Java | JS | Python | Go | Rust | Ruby | PHP | .NET |
|------|------|----|----|----|----|----|----|-----|
| **Snyk** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Trivy** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **OSV-Scanner** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **OWASP DC** | ✅ | ✅ | ✅ | ⚠️ | ❌ | ✅ | ❌ | ✅ |
| **Dependency-Track** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

### 7.4 SBOM (Software Bill of Materials)

**Format standar:**
- **SPDX** (Linux Foundation)
- **CycloneDX** (OWASP)

**Generate SBOM:**
```bash
# syft
syft . -o spdx-json > sbom.spdx.json
syft . -o cyclonedx-json > sbom.cdx.json

# trivy
trivy sbom --format cyclonedx --output sbom.json ./

# cdxgen (CycloneDX generator)
npx @cyclonedx/cdxgen -o sbom.json
```

**Use SBOM:**
```bash
# Scan SBOM untuk CVE
grype sbom:sbom.cdx.json
trivy sbom sbom.cdx.json
```

### 7.5 Dependency Pinning & Lock Files

| Ecosystem | Lock File | Strategi |
|-----------|-----------|----------|
| npm | `package-lock.json` | Commit ke repo, `npm ci` di CI |
| pnpm | `pnpm-lock.yaml` | Commit, `pnpm install --frozen-lockfile` |
| yarn | `yarn.lock` | Commit, `yarn install --frozen-lockfile` |
| pip | `requirements.txt` | Pin version eksplisit (`pkg==1.2.3`) |
| pipenv | `Pipfile.lock` | Commit |
| poetry | `poetry.lock` | Commit, `poetry install --no-update` |
| go | `go.sum` | Commit |
| cargo | `Cargo.lock` | Commit untuk binary, optional library |
| composer | `composer.lock` | Commit, `composer install --no-dev` |
| maven | `pom.xml` (eksplisit version) | Avoid `RELEASE`/`LATEST` |
| gradle | `gradle.lockfile` | Optional tapi recommended |
| bundler | `Gemfile.lock` | Commit |
| dotnet | `packages.lock.json` | Enable `RestorePackagesWithLockFile` |

### 7.6 Dependency Update Strategy

| Strategy | Tools | Risk |
|----------|-------|------|
| **Manual periodic** | `npm outdated`, dll | Lagging update, miss security |
| **Auto bump (patch)** | Dependabot patch-only | Low risk, recommended |
| **Auto bump (minor)** | Dependabot minor | Moderate, test wajib |
| **Auto bump (major)** | Manual | High, breaking change |
| **Pin to exact + alert only** | Renovate / Dependabot alert | Manual review, slow |

**Recommended:** Dependabot security alert (auto-PR untuk CVE) + manual review minor/major.

---

## 8. Infrastructure as Code (IaC) Scanning

### 8.1 Format IaC yang Di-cover

| Format | Tools |
|--------|-------|
| **Terraform** | Checkov, tfsec, kics, Snyk IaC, Terrascan |
| **Kubernetes manifest** | Checkov, kube-linter, kube-score, kubesec, Trivy |
| **Helm chart** | Checkov, kubesec, Trivy |
| **AWS CloudFormation** | Checkov, cfn_nag, kics |
| **Azure ARM Template** | Checkov, kics |
| **Google Deployment Manager** | Checkov |
| **Ansible** | Checkov, ansible-lint |
| **Dockerfile** | Hadolint, Trivy, Checkov |
| **Pulumi** | Checkov |
| **Serverless Framework** | Checkov |

### 8.2 Common IaC Misconfiguration

**Terraform — AWS:**
```hcl
# ❌ VULN — S3 public
resource "aws_s3_bucket" "data" {
  bucket = "my-bucket"
  acl    = "public-read"
}

# ✅ SECURE
resource "aws_s3_bucket" "data" {
  bucket = "my-bucket"
}
resource "aws_s3_bucket_public_access_block" "data" {
  bucket                  = aws_s3_bucket.data.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
resource "aws_s3_bucket_server_side_encryption_configuration" "data" {
  bucket = aws_s3_bucket.data.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}
```

**Terraform — Security Group:**
```hcl
# ❌ VULN — open to world
resource "aws_security_group_rule" "ssh" {
  type      = "ingress"
  from_port = 22
  to_port   = 22
  cidr_blocks = ["0.0.0.0/0"]
}

# ✅ SECURE — restrict
cidr_blocks = ["10.0.0.0/8"]
# atau pakai security group reference
source_security_group_id = aws_security_group.bastion.id
```

**Kubernetes — Pod Security:**
```yaml
# ❌ VULN
apiVersion: v1
kind: Pod
spec:
  containers:
  - name: app
    image: app:latest
    securityContext:
      privileged: true
      runAsUser: 0

# ✅ SECURE
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 1000
    fsGroup: 2000
    seccompProfile:
      type: RuntimeDefault
  containers:
  - name: app
    image: app:1.2.3   # explicit tag
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop: ["ALL"]
    resources:
      limits: { memory: "512Mi", cpu: "500m" }
      requests: { memory: "256Mi", cpu: "250m" }
```

**Dockerfile:**
```dockerfile
# ❌ VULN
FROM ubuntu:latest               # tag latest = unstable
RUN apt-get update && apt-get install -y curl
USER root                        # root user
COPY . /app
RUN chmod 777 /app               # too permissive
EXPOSE 22                        # SSH exposed

# ✅ SECURE
FROM ubuntu:22.04@sha256:abc...  # pin to digest
RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
RUN groupadd -r app && useradd -r -g app app
USER app
WORKDIR /app
COPY --chown=app:app . .
HEALTHCHECK --interval=30s CMD curl -f http://localhost/health || exit 1
```

### 8.3 Command Usage

```bash
# Checkov (multi-IaC)
checkov -d . --output cli --output json
checkov -d ./terraform --framework terraform
checkov -d ./k8s --framework kubernetes
checkov --file Dockerfile --framework dockerfile

# tfsec (Terraform)
tfsec ./terraform
tfsec --format json --out tfsec.json ./terraform

# kics (Checkmarx)
kics scan -p ./terraform -o ./results

# kube-linter
kube-linter lint ./k8s/

# Hadolint (Dockerfile)
hadolint Dockerfile

# Trivy IaC
trivy config ./
trivy config --severity HIGH,CRITICAL ./
```

---

## 9. Container & Image Security

### 9.1 Aspek yang Di-cover

1. **Base image vulnerability** — CVE di OS package
2. **Application dependency** — CVE di npm/pip/composer
3. **Secret in image layer** — secret yang nyangkut di build
4. **Misconfiguration** — root user, no resource limit
5. **License compliance**
6. **Image signing** — verifikasi authenticity

### 9.2 Tools

| Tool | Use Case |
|------|----------|
| **Trivy** | All-in-one (CVE + secret + config + license) |
| **Grype** | Fast CVE scan, Sigstore project |
| **Docker Scout** | Built-in Docker Desktop |
| **Snyk Container** | Paid, IDE integration |
| **Clair** | Quay project, self-hosted |
| **Anchore** | Enterprise |
| **Hadolint** | Dockerfile linter |
| **Dockle** | CIS Docker Benchmark |
| **cosign** | Image signing & verification |
| **syft** | SBOM generation |

### 9.3 Command Usage

```bash
# Trivy — image
trivy image nginx:latest
trivy image --severity HIGH,CRITICAL nginx:latest
trivy image --ignore-unfixed nginx:latest
trivy image --format json -o report.json nginx:latest

# Trivy — file system
trivy fs --scanners vuln,secret,misconfig ./

# Grype
grype nginx:latest
grype dir:./
grype sbom:sbom.json

# Docker Scout
docker scout cves nginx:latest
docker scout quickview

# Hadolint Dockerfile
hadolint Dockerfile

# Dockle (CIS benchmark)
dockle nginx:latest

# Cosign — sign image
cosign generate-key-pair
cosign sign --key cosign.key registry.com/app:1.0
cosign verify --key cosign.pub registry.com/app:1.0

# syft — SBOM
syft nginx:latest -o cyclonedx-json > sbom.json
```

### 9.4 Dockerfile Best Practices Audit

| Check | Rationale |
|-------|-----------|
| Pin base image dengan digest | Reproducible, mitigasi tag mutation |
| Multi-stage build | Image lebih kecil, exclude build tool |
| `USER` non-root | Mitigasi container escape |
| `HEALTHCHECK` | Orchestration health |
| `.dockerignore` lengkap | Mencegah secret/leak ke image |
| Layer minimal (combine RUN) | Image size |
| `apt-get clean` / `rm -rf /var/lib/apt/lists/*` | Cleanup cache |
| Tidak ada secret di `ENV` | Avoid leak via image inspect |
| Tag image semantic version (bukan `latest`) | Reproducible |
| Image signing (Cosign) | Supply chain trust |

---

## 10. Git Repository Security & Supply Chain

### 10.1 Git Repository Hardening

| Item | Recommendation |
|------|----------------|
| **Branch protection** | `main`/`master` require PR + review |
| **Required status checks** | CI security scan harus pass sebelum merge |
| **Required reviews** | Min 1–2 approver, code owner mandatory |
| **Dismiss stale reviews** | Re-review setelah push |
| **Signed commit** | Verify via GPG/SSH signature |
| **No force push** | Disable atau restrict ke admin |
| **No deletion** | Branch protected tidak boleh delete |
| **Linear history** | Enforce squash/rebase |
| **2FA required** | Wajib di org level |
| **Secret scanning** | Enable di GitHub/GitLab |
| **Dependabot alert** | Enable + auto-PR |
| **CODEOWNERS file** | Mandatory review untuk path tertentu |

### 10.2 Signed Commit

**Setup GPG signing:**
```bash
# Generate key
gpg --full-generate-key

# Export & add to GitHub/GitLab
gpg --armor --export YOUR_KEY_ID

# Configure git
git config --global user.signingkey YOUR_KEY_ID
git config --global commit.gpgsign true
git config --global tag.gpgsign true

# Sign commit
git commit -S -m "..."

# Verify
git log --show-signature
```

**Setup SSH signing (modern, Git 2.34+):**
```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```

### 10.3 Supply Chain Security (SLSA)

**SLSA Level:**

| Level | Requirement | Tujuan |
|-------|-------------|--------|
| **L0** | No requirement | Baseline |
| **L1** | Build process documented + provenance generated | Traceability |
| **L2** | Hosted build (CI), tamper-resistant provenance | Less tampering |
| **L3** | Source/build hardening, isolated build env | Limited tampering |
| **L4** | Two-party review, hermetic build, reproducible | Highest |

**Provenance tools:**
- **SLSA-github-generator** — auto-generate provenance di GitHub Actions
- **sigstore / cosign** — sign & verify
- **in-toto** — supply chain attestation

### 10.4 Dependency Confusion / Typosquatting

**Risk:** attacker publish malicious package dengan nama mirip (mis. `loadsh` vs `lodash`) atau dengan version higher → resolver pakai versi malicious.

**Mitigation:**
- **Scope all internal packages** (mis. `@company/utils`)
- **Configure registry** — internal registry punya higher priority
- **Lock file** — selalu pakai `--frozen-lockfile`
- **Verify package signature** (NPM provenance, PyPI sigstore)
- **Allowlist** dependency yang boleh

```bash
# npm — verify provenance
npm install --provenance
npm install pkg --no-package-lock=false

# pip — pakai hash
pip install --require-hashes -r requirements.txt
```

### 10.5 Git Audit

```bash
# Check signed commit
git log --show-signature --format=fuller

# Check force push history (kalau ada reflog)
git reflog show main

# Check untracked file
git status --ignored

# Largest file in history (suspicious leak)
git rev-list --objects --all | \
  git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize) %(rest)' | \
  sed -n 's/^blob //p' | sort -k 2 -n -r | head

# File yang pernah ada di history tapi sekarang tidak
git log --all --pretty=format: --name-only --diff-filter=D | sort -u
```

---

## 11. License Compliance Audit

### 11.1 Lisensi Umum & Kompatibilitas

| Lisensi | Permissive? | Copyleft? | Commercial OK? | Catatan |
|---------|-------------|-----------|----------------|---------|
| **MIT** | ✅ | ❌ | ✅ | Paling permissive |
| **Apache 2.0** | ✅ | ❌ | ✅ | Patent clause |
| **BSD-2/3** | ✅ | ❌ | ✅ | Permissive |
| **ISC** | ✅ | ❌ | ✅ | Mirip MIT |
| **LGPL** | ⚠️ | Weak | ✅ | Linking OK |
| **GPL v2/v3** | ❌ | Strong | ⚠️ | Code derivative wajib GPL |
| **AGPL** | ❌ | Network | ⚠️ | SaaS distribusi = source wajib release |
| **MPL 2.0** | ⚠️ | File-level | ✅ | File berlisensi MPL wajib disertakan |
| **Unlicense / CC0** | ✅ | ❌ | ✅ | Public domain |
| **Proprietary** | ❌ | - | ❌ | Hati-hati di OSS project |

### 11.2 Tools

| Tool | Use Case |
|------|----------|
| **FOSSA** | Enterprise license compliance |
| **License Finder** | Multi-language |
| **scancode-toolkit** | Detailed scan |
| **cargo-deny** | Rust |
| **license-checker** | Node.js |
| **pip-licenses** | Python |
| **trivy** | All-in-one (juga license) |

```bash
# Node.js
npx license-checker --summary
npx license-checker --excludePackages 'package@version' --failOn 'GPL'

# Python
pip-licenses --format=markdown
pip-licenses --fail-on='GPL'

# Trivy
trivy fs --scanners license ./

# cargo-deny
cargo deny check licenses
```

---

## 12. CI/CD Pipeline Integration

### 12.1 Pipeline Pattern

```
┌────────────┐
│ Pre-commit │  gitleaks, ESLint, detect-secrets
└──────┬─────┘
       │
┌──────▼─────┐
│  PR Open   │  Trigger CI
└──────┬─────┘
       │
       ├─► SAST scan (Semgrep, Bandit, gosec, etc)
       ├─► SCA scan (Snyk, Trivy, npm audit)
       ├─► Secret scan (gitleaks, TruffleHog)
       ├─► IaC scan (Checkov, tfsec) — kalau ada
       └─► License audit
       │
┌──────▼─────────────┐
│ Quality Gate Check │  HIGH/CRITICAL = block merge
└──────┬─────────────┘
       │
┌──────▼─────┐
│ PR Merged  │
└──────┬─────┘
       │
┌──────▼──────────┐
│ Build & Package │  Docker image build
└──────┬──────────┘
       │
       ├─► Container scan (Trivy image)
       ├─► SBOM generation (syft)
       └─► Image signing (cosign)
       │
┌──────▼──────┐
│   Deploy    │  Staging
└──────┬──────┘
       │
┌──────▼──────────┐
│  DAST scan      │  ZAP, runtime pentest
└─────────────────┘
```

### 12.2 GitHub Actions — Full Example

```yaml
name: Security Pipeline
on:
  push: { branches: [main] }
  pull_request:

permissions:
  contents: read
  security-events: write   # for SARIF upload

jobs:
  sast:
    name: SAST — Semgrep
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - uses: returntocorp/semgrep-action@v1
        with:
          config: >-
            p/security-audit
            p/owasp-top-ten
            p/cwe-top-25
            p/secrets
        env:
          SEMGREP_APP_TOKEN: ${{ secrets.SEMGREP_APP_TOKEN }}

  secrets:
    name: Secret Scan — gitleaks
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

  sca:
    name: SCA — Trivy
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: aquasecurity/trivy-action@master
        with:
          scan-type: fs
          scanners: vuln,secret,misconfig,license
          severity: HIGH,CRITICAL
          format: sarif
          output: trivy-results.sarif
      - uses: github/codeql-action/upload-sarif@v3
        with: { sarif_file: trivy-results.sarif }

  iac:
    name: IaC — Checkov
    runs-on: ubuntu-latest
    if: contains(github.event.head_commit.modified, 'terraform/')
    steps:
      - uses: actions/checkout@v4
      - uses: bridgecrewio/checkov-action@master
        with:
          directory: ./terraform
          framework: terraform
          output_format: sarif
      - uses: github/codeql-action/upload-sarif@v3
        with: { sarif_file: results.sarif }

  codeql:
    name: CodeQL Deep SAST
    runs-on: ubuntu-latest
    strategy:
      matrix:
        language: [javascript, python]
    steps:
      - uses: actions/checkout@v4
      - uses: github/codeql-action/init@v3
        with: { languages: ${{ matrix.language }} }
      - uses: github/codeql-action/analyze@v3

  container:
    name: Container Scan
    runs-on: ubuntu-latest
    needs: sca
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t app:${{ github.sha }} .
      - uses: aquasecurity/trivy-action@master
        with:
          image-ref: app:${{ github.sha }}
          severity: HIGH,CRITICAL
          exit-code: 1
      - name: Generate SBOM
        run: |
          curl -sSfL https://raw.githubusercontent.com/anchore/syft/main/install.sh | sh
          ./bin/syft app:${{ github.sha }} -o cyclonedx-json > sbom.json
      - uses: actions/upload-artifact@v4
        with: { name: sbom, path: sbom.json }

  quality-gate:
    name: Security Quality Gate
    runs-on: ubuntu-latest
    needs: [sast, secrets, sca, codeql]
    steps:
      - run: echo "All security checks passed"
```

### 12.3 GitLab CI Example

```yaml
include:
  - template: Security/SAST.gitlab-ci.yml
  - template: Security/Secret-Detection.gitlab-ci.yml
  - template: Security/Dependency-Scanning.gitlab-ci.yml
  - template: Security/Container-Scanning.gitlab-ci.yml
  - template: Security/License-Scanning.gitlab-ci.yml
  - template: Security/SAST-IaC.gitlab-ci.yml

variables:
  SAST_EXCLUDED_PATHS: "test, node_modules, build, dist"
  SECURE_LOG_LEVEL: info

stages:
  - test
  - security
  - build
  - container-scan
  - deploy
```

### 12.4 Pre-commit Hook (Universal)

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v4.5.0
    hooks:
      - id: check-merge-conflict
      - id: check-added-large-files
      - id: detect-private-key
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.18.0
    hooks: [{ id: gitleaks }]
  - repo: https://github.com/Yelp/detect-secrets
    rev: v1.4.0
    hooks:
      - id: detect-secrets
        args: ['--baseline', '.secrets.baseline']
  - repo: https://github.com/returntocorp/semgrep
    rev: v1.50.0
    hooks:
      - id: semgrep
        args: ['--config=auto', '--error']
  - repo: https://github.com/hadolint/hadolint
    rev: v2.12.0
    hooks: [{ id: hadolint-docker }]
```

---

## 13. Severity Scoring

### 13.1 CVSS v3.1 (CVE / runtime)

Lihat detail di [security-pentest-guide.md Section 8](security-pentest-guide.md#8-cvss-v31-scoring--risk-matrix).

### 13.2 CWE Risk Classification

| CWE Top 25 (2023) | Kategori |
|-------------------|----------|
| CWE-787 Out-of-bounds Write | Memory |
| CWE-79 XSS | Injection |
| CWE-89 SQL Injection | Injection |
| CWE-416 Use After Free | Memory |
| CWE-78 OS Command Injection | Injection |
| CWE-20 Improper Input Validation | Input |
| CWE-125 Out-of-bounds Read | Memory |
| CWE-22 Path Traversal | Input |
| CWE-352 CSRF | Web |
| CWE-434 Unrestricted Upload | Web |
| CWE-862 Missing Authorization | Auth |
| CWE-476 NULL Pointer Dereference | Memory |
| CWE-287 Improper Authentication | Auth |
| CWE-190 Integer Overflow | Memory |
| CWE-502 Insecure Deserialization | Injection |
| CWE-77 Command Injection | Injection |
| CWE-119 Buffer Errors | Memory |
| CWE-798 Hardcoded Credentials | Crypto |
| CWE-918 SSRF | Web |
| CWE-306 Missing Authentication | Auth |
| CWE-362 Race Condition | Concurrency |
| CWE-269 Improper Privilege Mgmt | Auth |
| CWE-94 Code Injection | Injection |
| CWE-863 Incorrect Authorization | Auth |
| CWE-276 Incorrect Default Permissions | Misconfig |

### 13.3 OWASP Risk Rating (untuk SAST finding)

```
Risk = Likelihood × Impact

Likelihood Factor:
- Threat agent: skill (1–9), motive (1–9), opportunity (1–9), size (2–9)
- Vulnerability: ease of discovery (1–9), ease of exploit (1–9),
                  awareness (1–9), intrusion detection (1–9)

Impact Factor:
- Technical: confidentiality (2–9), integrity (1–9),
             availability (1–9), accountability (1–9)
- Business: financial damage (1–9), reputation (1–9),
            non-compliance (2–7), privacy violation (3–9)

Score: avg(factors)
- 0–3: LOW
- 3–6: MEDIUM
- 6–9: HIGH
```

### 13.4 Severity Per Kategori

| Kategori Finding | Default Severity Suggestion |
|------------------|----------------------------|
| Hardcoded credential (real) | 🔴 CRITICAL |
| SQL Injection (confirmed) | 🔴 CRITICAL |
| RCE (eval, deserialize) | 🔴 CRITICAL |
| Authentication bypass | 🔴 CRITICAL |
| SSRF (cloud metadata reachable) | 🔴 CRITICAL |
| XXE | 🟠 HIGH |
| XSS Stored | 🟠 HIGH |
| Insecure crypto (MD5/SHA1 untuk password) | 🟠 HIGH |
| CVE dep dengan PoC public | 🟠 HIGH |
| Path Traversal | 🟠 HIGH |
| IDOR | 🟠 HIGH |
| XSS Reflected | 🟡 MEDIUM |
| CSRF | 🟡 MEDIUM |
| Open Redirect | 🟡 MEDIUM |
| Missing security header | 🟡 MEDIUM |
| Weak password policy | 🟡 MEDIUM |
| Verbose error message | 🟢 LOW |
| Outdated dependency (no CVE) | 🟢 LOW |
| Code quality (security-related) | ⚪ INFO |

---

## 14. Workflow End-to-End & Integrasi SDLC

### 14.1 Shift Left — Security di Setiap Fase

```
┌─────────────┐
│ 1. Plan     │  Threat modeling, security requirement
└──────┬──────┘
       │
┌──────▼──────┐
│ 2. Design   │  Architecture review, threat model update
└──────┬──────┘
       │
┌──────▼──────┐
│ 3. Develop  │  IDE plugin (Snyk, SonarLint), secure coding training
└──────┬──────┘
       │
┌──────▼──────┐
│ 4. Commit   │  Pre-commit hook (gitleaks, lint)
└──────┬──────┘
       │
┌──────▼──────┐
│ 5. PR       │  SAST + SCA + Secret scan + code review
└──────┬──────┘
       │
┌──────▼──────┐
│ 6. Build    │  Container scan, SBOM, signing
└──────┬──────┘
       │
┌──────▼──────┐
│ 7. Deploy   │  IaC scan, runtime config check
└──────┬──────┘
       │
┌──────▼──────┐
│ 8. Operate  │  DAST scan, runtime monitoring, log audit
└──────┬──────┘
       │
┌──────▼──────┐
│ 9. Monitor  │  Vuln management, dep alert, incident response
└─────────────┘
```

### 14.2 Code Review Security Checklist (untuk reviewer)

**Setiap PR, reviewer cek:**

- [ ] Tidak ada hardcoded secret (.env, API key, password)
- [ ] Input user di-validate & sanitize sebelum diproses
- [ ] Query database pakai parameterized (no string concat)
- [ ] Output user-controlled di-escape (XSS prevention)
- [ ] File path dari user di-normalize & validate (path traversal)
- [ ] Eksekusi command pakai args array (no shell=true)
- [ ] Authorization check di setiap endpoint protected
- [ ] Sensitive operation di-log (audit trail)
- [ ] Error message tidak expose stack trace / internal info
- [ ] Crypto pakai algorithm modern (no MD5/SHA1/DES)
- [ ] Random untuk security pakai CSPRNG (`crypto.randomBytes`, dll)
- [ ] Dependency baru di-vet (license, maintenance, CVE)
- [ ] Comment "TODO security" / "FIXME security" diselesaikan
- [ ] Test case mencakup negative + edge case
- [ ] Migration script di-review impact ke data

### 14.3 Threat Modeling (STRIDE)

| Threat | Pertanyaan | Mitigasi |
|--------|-----------|----------|
| **S**poofing | Bisa identitas dipalsukan? | Strong auth, MFA, signed token |
| **T**ampering | Bisa data dimodifikasi tanpa izin? | Integrity check, signing, HTTPS |
| **R**epudiation | Bisa user deny action? | Audit log, signed action |
| **I**nformation Disclosure | Data sensitive bocor? | Encryption, access control |
| **D**oS | Bisa service di-down? | Rate limit, resource quota |
| **E**levation of Privilege | User bisa naik role? | RBAC server-side, principle of least privilege |

### 14.4 Triage Workflow Finding

```
Finding ditemukan
    │
    ▼
Validate (false positive?)
    │
    ├─ False positive → Mark & document (suppress di tool config)
    │
    └─ True positive
        │
        ▼
    Severity scoring (CVSS + business context)
        │
        ▼
    Create ticket (link ke finding)
        │
        ▼
    Assign ke developer (based on CODEOWNERS)
        │
        ▼
    SLA fix:
      🔴 Critical: 24 jam
      🟠 High: 7 hari
      🟡 Medium: 30 hari
      🟢 Low: 90 hari
        │
        ▼
    Fix & PR
        │
        ▼
    Retest (regression spec dibuat)
        │
        ▼
    Close finding
```

---

## 15. Template Report Code Security Audit

```markdown
# Code Security Audit Report — <Project Name>

## Metadata
- Audit ID:
- Auditor: Mochamad Fajar (Senior QA Security)
- Tanggal mulai:
- Tanggal selesai:
- Repository: <URL repo>
- Commit/Branch yang di-audit:
- Methodology: OWASP Code Review Guide + ISO 27001 A.8.25–A.8.32
- Tools used: <list>
- Status: DRAFT | FINAL

---

## A. Executive Summary

### Ringkasan
[2–3 paragraf — bahasa non-technical]

### Statistik
| Kategori | Critical | High | Medium | Low | Info | Total |
|----------|----------|------|--------|-----|------|-------|
| SAST | | | | | | |
| SCA (CVE dep) | | | | | | |
| Secrets | | | | | | |
| IaC | | | | | | |
| Container | | | | | | |
| License | | | | | | |
| **Total** | | | | | | |

### Top Findings
1. <Finding paling kritis>
2. <Finding kedua>
3. <Finding ketiga>

### Overall Code Security Posture
[CRITICAL | POOR | NEEDS IMPROVEMENT | GOOD | EXCELLENT]

---

## B. Scope & Methodology

### Repository Scope
- Path included: `src/`, `lib/`, `infra/`, `Dockerfile`
- Path excluded: `node_modules/`, `vendor/`, `test/`, `dist/`

### Methodology
- OWASP Code Review Guide v2.0 (manual review)
- OWASP ASVS v4.0 (verification standard)
- CWE/SANS Top 25
- ISO 27001:2022 A.8.25, A.8.26, A.8.28, A.8.29

### Tools
- SAST: Semgrep, [bahasa-spesifik]
- SCA: Trivy, Snyk
- Secret: gitleaks, TruffleHog (verified)
- IaC: Checkov, tfsec
- Container: Trivy, Hadolint

### Approach
- Automated scan → manual triage per finding
- Verifikasi false positive per finding (no auto-trust)
- PoC reproducible per HIGH/CRITICAL

---

## C. Methodology Detail per Bahasa
[Hanya section bahasa yang dipakai project]

---

## D. Detail Finding

### CSEC-001 — <Title>

| Field | Value |
|-------|-------|
| **Severity** | 🔴 CRITICAL |
| **CWE** | CWE-89 |
| **OWASP Category** | A05 — Injection |
| **ISO 27001 Control** | A.8.25, A.8.28 |
| **File** | `src/api/users.ts:42` |
| **Tool** | Semgrep — `javascript.express.security.audit.express-template-engine.express-template-engine` |
| **Status** | Open / Fixed / False Positive / Accepted Risk |

#### Description
[Penjelasan teknis]

#### Vulnerable Code
```typescript
// File: src/api/users.ts, line 40-45
const userId = req.query.id;
const result = await db.query(
  `SELECT * FROM users WHERE id = ${userId}`  // ⚠️ VULN
);
```

#### Impact
[Business + technical impact]

#### Proof of Concept
**Request:**
```
GET /api/users?id=1' OR '1'='1
```
**Result:** Returns all users (auth bypass via SQLi)

#### Recommendation
```typescript
// ✅ FIXED — parameterized
const result = await db.query(
  'SELECT * FROM users WHERE id = ?',
  [userId]
);
```

**Detail langkah:**
1. Ganti string concat dengan parameterized query
2. Tambah input validation (UUID/integer format)
3. Tambah test case negative (SQLi payload)
4. Code review konvensi: ban string concat untuk SQL via lint rule

#### References
- OWASP: https://owasp.org/Top10/
- CWE-89: https://cwe.mitre.org/data/definitions/89.html
- ISO 27001:2022 A.8.25

---

### CSEC-002 — ...
[ulangi format]

---

## E. SCA Report — Vulnerable Dependencies

| Package | Current Ver | CVE | Severity | Fixed Ver |
|---------|-------------|-----|----------|-----------|
| lodash | 4.17.15 | CVE-2020-8203 | HIGH | 4.17.21 |
| ... | ... | ... | ... | ... |

---

## F. Secret Scan Report

| Type | File | Line | Verified? | Action |
|------|------|------|-----------|--------|
| AWS Access Key | `.env.bak` | 12 | ✅ Valid | Rotated, file removed |
| ... | ... | ... | ... | ... |

---

## G. IaC Misconfiguration

| ID | File | Issue | Severity |
|----|------|-------|----------|
| CKV_AWS_18 | terraform/s3.tf:5 | S3 versioning disabled | MEDIUM |
| ... | ... | ... | ... |

---

## H. Container Audit

| Layer | Issue | Severity |
|-------|-------|----------|
| Base image `node:14` | EOL, 23 CVE | HIGH |
| `USER root` | Running as root | MEDIUM |

---

## I. License Audit

| Package | License | Status |
|---------|---------|--------|
| pkg-a | MIT | ✅ OK |
| pkg-b | GPL-3.0 | ⚠️ Conflict (review) |

---

## J. Conclusion

### Ringkasan
[1 paragraf]

### Prioritas Perbaikan
1. **Immediate (24h)**: <list CRITICAL>
2. **Short-term (7d)**: <list HIGH>
3. **Mid-term (30d)**: <list MEDIUM>
4. **Long-term**: <list LOW + Info>

### Recommendation Strategis
- Implement pre-commit hook (gitleaks + semgrep)
- Enable Dependabot di repo
- Setup branch protection main (signed commit + 2 reviewer)
- Pakai Renovate untuk auto-bump dep
- Training secure coding untuk dev team

### Retest Plan
- Retest setelah dev fix CRITICAL/HIGH
- Schedule audit ulang per quarter

---

## K. Appendix

### K.1 Tool Configuration
- `.semgrep.yml`: <content>
- `.gitleaks.toml`: <content>

### K.2 SBOM
- Path: `results/securities/<test>/sbom.json`

### K.3 ISO 27001 Compliance Mapping
| Control | Status | Note |
|---------|--------|------|
| A.8.25 Secure Dev Lifecycle | ⚠️ Partial | SDLC not documented |
| A.8.26 Application Security Req | ✅ OK | Documented |
| A.8.28 Secure Coding | ⚠️ Partial | No training record |
| A.8.29 Security Testing | ✅ OK | This audit |

---

## Sign-Off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Auditor | Mochamad Fajar | YYYY-MM-DD | ✅ |
| QA Lead | <name> | | ⬜ |
| Tech Lead | <name> | | ⬜ |
| CISO / Security Manager | <name> | | ⬜ |
```

---

## 16. Checklist Code Security Audit

### 16.1 Pre-Audit

- [ ] Repository URL & branch confirmed
- [ ] Authorization untuk akses kode confirmed (NDA kalau eksternal)
- [ ] Tech stack & framework documented
- [ ] Scope path inclusion/exclusion disepakati
- [ ] Tools updated ke versi terbaru
- [ ] Baseline (jika incremental audit) tersedia
- [ ] CI/CD existing dipelajari (avoid duplicate effort)

### 16.2 SAST

- [ ] Semgrep auto config dijalankan
- [ ] Bahasa-spesifik tool dijalankan (bandit/gosec/brakeman/dll)
- [ ] CodeQL / SonarQube dijalankan (kalau ada)
- [ ] False positive di-review & di-mark
- [ ] HIGH/CRITICAL di-verify manual (PoC)
- [ ] Custom rule untuk pattern internal (kalau ada)

### 16.3 SCA

- [ ] Lock file ada & di-commit
- [ ] CVE scan dijalankan (Trivy/Snyk/native tool)
- [ ] Transitive dependency tersurvey
- [ ] License compliance dicek
- [ ] Outdated dep diidentifikasi (suggestion)
- [ ] SBOM di-generate (SPDX/CycloneDX)

### 16.4 Secret Scanning

- [ ] gitleaks dijalankan di full history
- [ ] TruffleHog verification mode dijalankan
- [ ] False positive di-mark
- [ ] Verified secret di-rotate immediate
- [ ] Pre-commit hook di-install (.pre-commit-config.yaml)
- [ ] .gitignore di-audit (sensitive file masuk?)

### 16.5 IaC (kalau ada)

- [ ] Terraform/K8s/CFN/Dockerfile di-scan
- [ ] CIS benchmark di-cek (Dockle, kube-bench)
- [ ] Default config review
- [ ] Secret di IaC di-cek (selalu vault/secret manager)

### 16.6 Container (kalau ada)

- [ ] Base image scan untuk CVE
- [ ] Image dijalankan as non-root
- [ ] Multi-stage build dipakai
- [ ] `.dockerignore` review
- [ ] Image signing (cosign) dipertimbangkan
- [ ] Resource limit di-set

### 16.7 Git Repository

- [ ] Branch protection enabled di main/master
- [ ] Required reviewer ≥ 2
- [ ] Status check required (CI scan)
- [ ] CODEOWNERS file ada
- [ ] Signed commit enabled
- [ ] Dependabot/Renovate aktif
- [ ] Secret scanning di-enable di provider (GitHub/GitLab)
- [ ] No sensitive file di .gitignore (sudah accidental commit)

### 16.8 Code Review

- [ ] Manual review dilakukan untuk modul critical (auth, payment, admin)
- [ ] Auth & authorization logic di-trace
- [ ] Error handling di-audit (no info disclosure)
- [ ] Logging review (no sensitive data logged)
- [ ] Crypto usage review

### 16.9 Reporting

- [ ] Setiap finding di-validate
- [ ] Severity di-assign (CVSS atau OWASP Risk)
- [ ] PoC reproducible per finding HIGH/CRITICAL
- [ ] Recommendation dengan code snippet
- [ ] Executive summary ditulis (untuk non-technical)
- [ ] Detail finding ditulis (untuk developer)
- [ ] Devlog updated di `docs/devlogs/`
- [ ] Sign-off oleh QA Lead & Tech Lead

### 16.10 Post-Audit

- [ ] Tracking ticket di-create untuk setiap finding (Jira/GitLab/Linear)
- [ ] Assignee per finding
- [ ] SLA fix di-set per severity
- [ ] Retest schedule
- [ ] Lessons learned & process improvement documented

---

## 17. Aturan Etis & Hard Block

### 17.1 Etika Code Security Auditor

1. ✅ **Confidentiality** — code = aset intelektual, jangan share publik
2. ✅ **NDA** untuk auditor eksternal sebelum akses kode
3. ✅ **Disclosure responsible** — jangan publish finding sebelum fix
4. ✅ **No malicious modification** — jangan inject malicious code "untuk demonstrasi"
5. ✅ **Honest finding** — laporkan apa adanya, jangan over/under report
6. ✅ **Acknowledge limitation** — sebut coverage tools (mis. SAST tidak detect logic flaw)

### 17.2 Larangan

⛔ **DILARANG:**
- Commit langsung ke branch protected (`main`, `master`, `develop`)
- Bypass CI security check tanpa justifikasi tertulis
- Suppress finding tanpa documented reason
- Share secret yang ditemukan ke channel publik / personal
- Pakai data real production untuk dev/test
- Modify .gitignore untuk hide sensitive file (yang harusnya tidak ada di repo)

### 17.3 Hard Block di Project Ini

Kit Claude Code di project ini hard block:
- Edit langsung di branch `main`, `master`, `develop` (PreToolUse hook)
- Commit dengan `Co-Authored-By` tag (commit-msg hook)
- Run security test di production target

---

## 18. Lampiran A — Vulnerable Code Pattern Catalog

> Quick reference — copy ke `.semgrep.yml` atau lint rule custom.

### 18.1 Universal Anti-Pattern

| Pattern | Risk | CWE |
|---------|------|-----|
| String concat untuk SQL | SQLi | CWE-89 |
| `eval()` / `Function()` / `setTimeout(string)` | Code injection | CWE-94 |
| `exec(shell=true)` / `system()` | Command injection | CWE-78 |
| `innerHTML = userInput` | XSS | CWE-79 |
| `document.write(userInput)` | XSS | CWE-79 |
| `pickle.loads(userInput)` / `BinaryFormatter` | Deser RCE | CWE-502 |
| `yaml.load(userInput)` (no SafeLoader) | RCE | CWE-502 |
| `Math.random()` for security | Weak random | CWE-330 |
| `MD5` / `SHA1` for password | Weak hash | CWE-327 |
| `DES` / `RC4` cipher | Weak crypto | CWE-327 |
| `InsecureSkipVerify: true` (Go) | TLS bypass | CWE-295 |
| `verify=False` (Python requests) | TLS bypass | CWE-295 |
| Hardcoded credential string | Cred exposure | CWE-798 |
| `\.\./` in path | Path traversal | CWE-22 |
| `Access-Control-Allow-Origin: *` for auth API | CORS abuse | CWE-942 |
| `<input type="hidden" name="user_id"...>` for auth | IDOR | CWE-639 |
| `permitAll()` di Spring Security | Missing auth | CWE-862 |
| Empty `$fillable`/`$guarded` (Laravel) | Mass assignment | CWE-915 |

### 18.2 Framework-Spesifik Anti-Pattern

**Express.js:**
```javascript
// ❌ trust proxy default ON
app.set('trust proxy', true);  // IP spoofing risk

// ❌ body-parser tanpa limit
app.use(bodyParser.json());  // DoS via large payload

// ✅ set limit
app.use(express.json({ limit: '1mb' }));
```

**Django:**
```python
# ❌ DEBUG = True di production
DEBUG = True  # info disclosure
ALLOWED_HOSTS = ['*']  # host header injection

# ✅ env-driven
DEBUG = os.environ.get('DEBUG') == 'true'
ALLOWED_HOSTS = ['tka-online.kemnaker.go.id']
```

**Spring:**
```java
// ❌ actuator endpoint public
management.endpoints.web.exposure.include=*

// ✅ restrict
management.endpoints.web.exposure.include=health,info
management.endpoint.health.show-details=never
```

**Rails:**
```ruby
# ❌ skip CSRF protection untuk all
class ApplicationController < ActionController::Base
  skip_before_action :verify_authenticity_token
end

# ✅ CSRF default ON, skip per-action kalau perlu (API only)
class ApplicationController < ActionController::Base
  protect_from_forgery with: :exception
end
```

### 18.3 Custom Semgrep Rule Example

```yaml
# .semgrep.yml
rules:
  - id: hardcoded-jwt-secret
    pattern-either:
      - pattern: const JWT_SECRET = "..."
      - pattern: const JWT_SECRET = '...'
    message: Hardcoded JWT secret detected
    severity: ERROR
    languages: [javascript, typescript]

  - id: dangerous-eval
    pattern-either:
      - pattern: eval(...)
      - pattern: new Function(...)
    message: Avoid eval/Function constructor — RCE risk
    severity: ERROR
    languages: [javascript, typescript]

  - id: sql-concat
    pattern-either:
      - pattern: db.query(`... ${$X} ...`)
      - pattern: db.query("..." + $X + "...")
    message: String concat in SQL query — use parameterized
    severity: ERROR
    languages: [javascript, typescript]
```

---

## 19. Lampiran B — Referensi & Standar

### 19.1 Standar Industri

| Resource | URL |
|----------|-----|
| OWASP Code Review Guide v2.0 | https://owasp.org/www-project-code-review-guide/ |
| OWASP ASVS v4.0 | https://owasp.org/www-project-application-security-verification-standard/ |
| OWASP SAMM v2 | https://owaspsamm.org/ |
| OWASP Cheat Sheet Series | https://cheatsheetseries.owasp.org/ |
| OWASP Proactive Controls | https://owasp.org/www-project-proactive-controls/ |
| CWE Top 25 (2023) | https://cwe.mitre.org/top25/ |
| SANS Top 25 | https://www.sans.org/top25-software-errors/ |
| NIST SSDF (SP 800-218) | https://csrc.nist.gov/publications/detail/sp/800-218/final |
| NIST 800-53 Rev5 | https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final |
| ISO/IEC 27001:2022 | https://www.iso.org/standard/27001 |
| ISO/IEC 27034 (Application Security) | https://www.iso.org/standard/55583.html |
| SLSA v1.0 | https://slsa.dev/ |
| CIS Benchmark | https://www.cisecurity.org/cis-benchmarks/ |
| MITRE ATT&CK | https://attack.mitre.org/ |
| Sigstore | https://www.sigstore.dev/ |

### 19.2 Tools (Quick Link)

| Tool | URL |
|------|-----|
| Semgrep | https://semgrep.dev/ |
| SonarQube | https://www.sonarsource.com/products/sonarqube/ |
| Snyk | https://snyk.io/ |
| Trivy | https://github.com/aquasecurity/trivy |
| Grype | https://github.com/anchore/grype |
| syft | https://github.com/anchore/syft |
| gitleaks | https://github.com/gitleaks/gitleaks |
| TruffleHog | https://github.com/trufflesecurity/trufflehog |
| detect-secrets | https://github.com/Yelp/detect-secrets |
| Checkov | https://www.checkov.io/ |
| tfsec | https://github.com/aquasecurity/tfsec |
| kics | https://kics.io/ |
| Hadolint | https://github.com/hadolint/hadolint |
| Dockle | https://github.com/goodwithtech/dockle |
| Cosign | https://github.com/sigstore/cosign |
| Bandit | https://github.com/PyCQA/bandit |
| gosec | https://github.com/securego/gosec |
| Brakeman | https://brakemanscanner.org/ |
| SpotBugs FindSecBugs | https://find-sec-bugs.github.io/ |
| Cppcheck | http://cppcheck.net/ |
| MobSF | https://mobsf.github.io/docs/ |
| Dependabot | https://github.com/dependabot |
| Renovate | https://www.mend.io/renovate/ |
| OSV-Scanner | https://github.com/google/osv-scanner |
| CodeQL | https://codeql.github.com/ |

### 19.3 Database Vulnerability

| Database | URL |
|----------|-----|
| NVD | https://nvd.nist.gov/ |
| GHSA | https://github.com/advisories |
| OSV | https://osv.dev/ |
| Snyk Vuln DB | https://snyk.io/vuln |
| Sonatype OSS Index | https://ossindex.sonatype.org/ |
| CVE Details | https://www.cvedetails.com/ |
| RustSec | https://rustsec.org/ |
| PyUp Safety | https://pyup.io/safety/ |

### 19.4 Learning Resources

| Resource | URL |
|----------|-----|
| PortSwigger Web Security Academy | https://portswigger.net/web-security |
| OWASP Juice Shop | https://owasp.org/www-project-juice-shop/ |
| HackerOne Hacktivity | https://hackerone.com/hacktivity |
| Snyk Learn | https://learn.snyk.io/ |
| Semgrep Academy | https://semgrep.dev/learn |
| Secure Code Warrior | https://www.securecodewarrior.com/ |
| GitHub Security Lab | https://securitylab.github.com/ |

### 19.5 Hukum & Compliance Indonesia

- **UU ITE Pasal 30** — Akses tanpa otorisasi adalah pidana
- **UU PDP No. 27/2022** — Perlindungan Data Pribadi
- **PP 71/2019** — Penyelenggaraan Sistem dan Transaksi Elektronik
- **Permenkominfo 5/2020** — Penyelenggara Sistem Elektronik

---

## Changelog

| Versi | Tanggal | Author | Perubahan |
|-------|---------|--------|-----------|
| 1.0 | 2026-06-12 | Mochamad Fajar | Initial — full guide multi-language |

---

_Dokumen panduan operasional QA Security Team. Pendamping [security-pentest-guide.md](security-pentest-guide.md). Update via PR dengan review QA Lead._
