# Capture quality and conventional email validation — Phase 4

## Decision and evidence

Prior paired native benchmark (PR #45) found no raw accuracy improvement (1121/1210, critical 513/570), 57/89 incorrect fields warned, 17/18 correct suggestions, and softness threshold <0.28 flagged none of 15 previously simulated blur cases. No production or browser OCR acceptance was established.

A fresh offline synthetic image-quality experiment generated 60 distinct page layouts, five fictional document categories, five font variants, variable text size, resolution, contrast, skew, JPEG compression and modest noise. Each layout has a sharp, moderate Gaussian blur (0.8–1.3 px equivalent at 900px), and strong Gaussian blur (1.7–2.7 px equivalent) version, 180 images total. The existing exact quality function ran in offline Chromium at the existing 900px max-dimension scaling. Layouts, not individual images, were separated into 30 tuning and 30 validation layouts. The previously proposed 0.50 threshold was fixed before the experiment; no threshold tuning against the validation data was needed.

| Split | Threshold | Moderate flagged | Strong flagged | Sharp flagged |
|---|---:|---:|---:|---:|
| Tuning | 0.28 | 0/30 | 27/30 | 0/30 |
| Tuning | 0.50 | 29/30 | 29/30 | 0/30 |
| Validation | 0.28 | 0/30 | 30/30 | 0/30 |
| Validation | 0.50 | 28/30 | 30/30 | 0/30 |

Validation: 58/60 simulated blurred images detected (96.67%), 0/30 sharp false positives. Two moderately blurred validation cases missed. These are point estimates from one newly generated corpus, with correlated variants, not real phone-camera accuracy, not independent third-party blind evidence, and not OCR accuracy. Keep advice-only behavior; never block the user from manual review solely on this score. Motion blur, glare, real capture, dense/complex layouts and other devices remain unvalidated. No claims that a sharp warning-free image is readable.

Email: use a conventional ASCII dot-atom subset with local/domain length bounds, permitted ASCII punctuation and domain-label validation. Unsupported internationalized or quoted formats require manual handling outside this prototype; optional unavailable value may be explicitly reviewed. No substitutions of glyphs, no fabricated domain, no automatic application and no mailbox-existence claim. Existing spacing suggestions remain opt-in. Replayed the prior native first-pass observations and MRZ retries (150 cases) through the stricter parser: 1121/1210 raw fields, 513/570 critical, 86/86 expected blanks, 150/150 unreviewed confirmations blocked; retained all 17 correct suggestions and suppressed the one incorrect suggestion containing a cent sign (17/17 vs 17/18). This is retrospective regression evidence, not independent suggestion precision or fresh OCR. Confirmed human review remains mandatory.

## Scope and verification

Small local-only update: named threshold and predicate, same browser quality function, conventional email validation and regression tests. No provider, OCR worker, schema, persistence, domain integration, dependencies, or business logic changes. No real documents or paid calls. Actual browser OCR benchmark, device tests, independent email suggestion validation and PaddleOCR comparison remain open. See Phase 4 benchmark reports for source evidence. No approval to merge or to process real documents implied.
