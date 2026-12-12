# Security, privacy and child safety

Proposed controls; compliance must be assessed before connected launch.

| ID | Control |
|---|---|
| DB-SEC-001 | Local use without personal data collection |
| DB-SEC-002 | No provider secrets in frontend |
| DB-SEC-003 | Validate file types, sizes, schema and archives |
| DB-SEC-004 | Enforce ownership on every cloud operation |
| DB-SEC-005 | Encrypted transport |
| DB-SEC-006 | Account/cloud-data deletion |
| DB-SEC-007 | Minimize telemetry; exclude artwork by default |
| DB-SEC-008 | Appropriate authorization before AI uploads |
| DB-SEC-009 | Age-aware AI and online policy |
| DB-SEC-010 | No public communication for children in MVP |
| DB-SEC-011 | Versioned consent and privacy records |
| DB-SEC-012 | Service-side quotas and spending controls |
| DB-SEC-013 | Sanitize or reject unsafe SVG |
| DB-SEC-014 | Dependency and vulnerability review |
| DB-SEC-015 | Jurisdiction-specific child privacy assessment before online launch |

Threat model: malformed archives, decompression bombs, script injection, storage corruption, unauthorized access, leaked AI keys, unsafe AI output, data overcollection, and runaway costs. Include CSP, safe asset decoding, bounded imports, least privilege, retention/deletion policies, redacted logs and failure handling. Experience mode must not be used as age authorization. No public gallery, stranger messaging, behavioral ads or unrestricted child AI in MVP. Legal review (including applicable children's privacy obligations) is a future launch gate, not a claim of compliance.
