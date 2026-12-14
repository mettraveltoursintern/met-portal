# AI Assistant & Website Troubleshooting — Phase 1

Frontend review prototype. No AI provider, external calls, backend, document ingestion or authentication. The assistant is mounted in the shared dashboard shell (not the public/auth pages). Chat and feedback remain in memory and clear on refresh or demo role changes. Navigation uses the registered route allowlist, current demo role and existing costing confirmation. Only the pathname is used for context; no automatic form/record scraping.

## Content and behavior
The rule-based engine uses reference-backed brand information (MET Brand Guidelines pp. 12, 21), service names from the mockup catalog (descriptions are not verified), actual prototype form validation, and general safe troubleshooting. Handbook/SOP and policy discovery does not assert unverified policy text. Unknown or unsupported questions fall back to clarification or staff escalation. No LLM or semantic retrieval.

Admin-only AI Knowledge Base supports browser-local creation/edit/preview/publish/archive and search/filter. New/edited content is labeled synthetic. Published means included in this demo, not approved by MET. Draft/archived entries and disallowed role entries are excluded. The existing demo role gates the sidebar, Quick Search, assistant routes and direct page rendering. It is not a security boundary: all browser-shipped data must be fictional or approved non-sensitive.

Escalation shows category, proposed department, current registered page, predefined issue summary and attempted step count for review; saves up to 100 local demo records. Free-text transcripts are not persisted or forwarded. Support routing is illustrative; no real staff notifications. Knowledge management logs IDs and action only using the existing local audit system. Chat questions and answers are not logged.

## Review checklist
- Open/minimize/expand from multiple dashboard pages; navigate, reopen and check retained chat. Test mobile, keyboard, focus, Escape, Quick Search and existing modals.
- Ask about services, prices, brand colors, leave request, purchase request, handbook, unknown question; check caveats, sources, actions and fallback.
- Try document/form/page issues, resolve a step or exhaust steps and save a demo request. Check storage failure messaging.
- Switch demo role, verify chat clears, employee cannot find/open either Administration route in the assistant or Quick Search. Verify direct Knowledge Base URL denial.
- Create synthetic entry, publish, query, archive, query again; verify edited source is synthetic. Try restricted entry as employee.
- Verify costing calculator navigation confirmation.
- Run node --test tests/*.test.cjs, npm run lint, npx tsc --noEmit, npm run build, plus manual browser testing. These are required before merge.

## Deferred
Real AI and RAG, approved content ingestion/versioning, actual authentication and server-side document permissions, external support routing, public website integration, real audit and usage analytics. Staff assignments, approved handbook/SOP sources and privacy/retention rules require MET confirmation. No confidential content should be added to this prototype.
