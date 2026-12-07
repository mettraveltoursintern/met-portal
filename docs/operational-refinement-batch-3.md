# Operational refinement batch 3 — HR, administration and operational reports

Phase 1 remains on hold. Branch starts from main after merged PR #5. No Supabase, authentication, production deployment or npm dependency changes. Use fictional names, sample data and public HTTPS links only. Browser-local records are not secure or shared.

## Implemented
- Job descriptions: editable job catalog, department, employment type, version, responsibilities, qualifications, source links, draft/published/archived labels, table/card views.
- Employees: editable work-only profiles, manual leave balances, multiple positions selected from shared demo job descriptions, department, hire date and employment status. Can copy hired applicant from recruitment; prevents duplicate employee code and duplicate applicant link. No login accounts or permissions created.
- Recruitment: manpower requisitions with code, headcount, urgency, terms, work setup, dates, source and simulated review status; approved sample MRF can copy into one job opening; editable applicants and interviews, hired stage can link to employee profile. Manual status choices, no job posts, actual approvals or notifications.
- Training: editable programs, batch capacity and waitlists, participants, progress, certificate references, summary metrics. Existing program fixtures retained. Capacity rule proposed, no real certifications.
- Inventory: add/edit asset or stock records, assignment to employees/departments, quantities, unit values, stock threshold. Purchase and supply requests show same central Forms records; legacy fixture list read-only.
- Forms: specialized leave and official business date ranges, leave type, requested overtime hours, purchase/supply item/quantity/vendor. Optional employee selector; metadata preserved in returned request revisions. Existing approval simulation and petty cash request store retained. Prior generic requests remain readable; revising older requests may require new fields.
- Attendance: manual daily logs, applications from shared Forms queue, actual overtime log linked to one approved demo overtime request, manual leave balances from employee directory. No statutory entitlement or payroll calculations.
- Organization chart: editable position-specific reporting lines, multiple supervisors, duplicate/self/cycle validation (conservative employee-level cycle rule), live hierarchy and original reference chart. No automatic supervisor assignment or dynamic external-partner records.
- Operational reporting: directory and sample filing register for daily sales, daily accomplishments, incidents, client feedback and management reports. Frequency, owner, department, scope, source link and status. No scheduled delivery, automatic aggregation or official incident filing.

## Local QA
```sh
git status
git fetch origin
git switch --track origin/prototype/operational-batch-3
npm ci
npm run dev
```
If branch already exists locally: git switch prototype/operational-batch-3; git pull --ff-only. Stop dev server before npm run lint and npm run build.

## Test flow
1. Create two fictional job descriptions, then one employee with both positions; edit/remove one, verify reload, search, table/card and duplicate employee ID validation.
2. Create MRF with headcount 2 and simulated Approved status. Create opening by selecting MRF; verify copied values, duplicate MRF link rejection, date and headcount validation. Add applicant, set Hired, copy applicant into Employees, verify duplicate applicant link rejected. Add sample interview.
3. Add training program/batch with capacity 1; enroll one participant, verify second cannot be enrolled until seat available; use waitlisted status. Record completion and certificate, test date validation and summary.
4. Add inventory item with quantity 2 and threshold 3; low stock count increases. Assign employee, reload. File office supply/purchase request in Forms with item and quantity, return/revise/approve, check Inventory request status and existing petty cash links.
5. File leave and official business with valid date ranges; reject reversed dates. File 2-hour overtime request, simulate approval, record actual overtime once; reject duplicate link. Verify applications and leave balances, add attendance log and test employee/date duplication. No balance or pay changes.
6. Add two reporting lines for employee holding two positions and confirm hierarchy. Reject self-reporting and circular reporting. Verify original reference accessible. Remove a line and reload.
7. Add report type with custodian, create daily accomplishment/incident/client feedback sample, edit status, filter and reload. Verify financial report link.
8. Regression-test earlier batch features, including vendor/rate/booking registers (shared form changed), quotation history, Forms and petty cash. Check responsive layouts and browser console. Run lint/build and Vercel preview before merge.

## Limitations and pending
No executable lint/build/browser testing performed here. Source checks only. New registers use simplified UI pending redesign; preserve existing fixture data where possible, but old decorative charts/side panels are replaced by functional records. Existing HR modules outside scope (performance/policies/payroll) not changed. Search of linked records may require filtering by IDs or using visible labels; no full-text database search. Master department labels include legacy examples; real department/position model requires MET confirmation and reconciliation with auth PR #3. LocalStorage is not an authorization or transactional boundary. Stock movements, purchase orders, financial posting, actual employee invitation, statutory calculations, secure files, export formats, reminders and integration remain deferred. No real employee or applicant data.
