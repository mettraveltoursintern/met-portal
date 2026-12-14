# M00 — Permission and scope matrix (review draft)
Not a real role assignment or MET-approved business authority. Default deny. The identity administrator is not automatically HR, Finance, audit or document administrator. Roles are permission bundles, positions are employment records. A membership can have multiple scoped grants. Employee identity is optional for a user profile and separate from employment. Scope is organization, department or project, plus record ownership/assignment and classification.

Legend: O=organization-scoped explicitly authorized; D=assigned department; P=assigned project; S=self/own record; G=explicit document/record grant; R=assigned approval/review; —=denied by default. These are candidate grants only; actual owners and overlap must be approved.

| Capability | Candidate authorized role / scope | Key(s) | Mandatory additional check |
|---|---|---|---|
| Own login/profile/preferences | Active member S | profile.read.self, preferences.update.self | no role/identity fields editable |
| Membership, invite, suspend | Identity admin O | identity.membership.manage, identity.invite | MFA/verified session; approved onboarding; no self-escalation |
| Roles and grants | Designated role admin O | identity.role.manage, identity.grant.manage | cannot grant authority beyond delegated authority; last-admin protection; audit |
| Employee directory | HR D/O; active member S; approved operational directory projection D/P | employee.read.self, employee.read.scoped, employee.manage | sensitive personnel fields separate; inactive assignment denied |
| Dept/position master | Master data / HR O/D | department.read, department.manage, position.manage | confirmed owner; code/relationship integrity |
| Service and party directory | Sales/Sourcing D; master owner O | service.read, service.manage, party.read, party.manage | restricted contact projections |
| Supplier agreements/net rates | Sourcing D/G; pricing reviewer G | rate.read, rate.read.net, rate.manage, rate.publish | approval/version; net costs excluded from public/client projection |
| Quote creation/read/issue | Sales/operations D or assigned P | quote.read, quote.create, quote.update, quote.issue, quote.accept | exact version, authorized lifecycle; separate net cost/export grant |
| Costing and estimate | Pricing owner D/P | costing.read, costing.manage, estimate.create | rule/FX provenance; explicit cost permissions |
| Procurement/booking docs | Authorized operations D/P | booking.read, booking.manage, booking.document.issue | exact source, customer privacy, booking evidence |
| Request filing/read | Employee S; authorized proxy R | request.read.self, request.submit, request.file.proxy | verified requester and current version |
| Approval | Assigned approver R/D | request.review | active step, limits and separation of duties; no implicit manager bypass |
| Gantt/projects | Project member P; manager P | project.read, project.manage, task.read, task.update, task.assign, project.report | membership and action, assignee/owner rules, finance independent |
| HR recruitment/training | HR D/O; participant S where allowed | hr.recruitment.manage, hr.training.manage, hr.training.read.self | candidate data and evaluations restricted |
| Attendance/leave | Employee S; HR scoped D | attendance.read.self, attendance.manage, leave.review | policy and actual approved requests; no payroll grant |
| Inventory/orders | Custodian D | inventory.read, inventory.order, inventory.receive, inventory.adjust | approved source/quantity, separate adjustment authority |
| Finance/budgets | Finance D/O; approved budget owner D/P | finance.read, cash.post, expense.create, expense.post, budget.manage, forecast.manage | exact scope and currency, posting vs draft; no payroll implicit |
| Reports and exports | Each domain's approved readers + export permission | report.read, report.generate, export.scoped | re-evaluate per-record and field scope; snapshot does not bypass ACL |
| Docs | Authorized G; owner/reviewer D | document.read, document.download, document.manage, document.review, document.publish | classification + grant + current membership, version/parent checks |
| Audit | Specifically authorized audit administrator O | audit.read | no ordinary edit/delete/export; redacted projection; retention separately approved |
| Quick Search | Active member with underlying domain action | search.use | authorize before titles, facets, counts, snippets and pagination |
| AI public-approved retrieval | approved public scope / active member | assistant.use | no internal data until Phase 3 |
| Internal knowledge | active member G | knowledge.read | approved current source, doc ACL before retrieval and source access |
| Knowledge administration | approved content owner/reviewer D/G | knowledge.manage, knowledge.publish | draft/review/publish separation |
| Support | requester S; assigned staff D/R | support.create, support.read.self, support.assign, support.resolve | minimized reviewed summary, no raw chat |
| Payroll / general ledger | — | deferred | explicit requirements and separate restricted policy |

## M01 test-only authorization seed
Synthetic staging only: identity-admin role with identity and selected master administration (not audit/Finance/HR by default); master-data editor limited to one department; member self-profile/preferences; another org member for isolation; suspended membership; authenticated user with no membership. No actual staff names, emails, credentials or roles committed. Use distinct test accounts via approved secure onboarding. Do not seed broad business permissions merely to make existing demo UI work. Domain keys above reserved design, not permission grants. Confirm action names, role bundles, org/department/project scopes, inheritance, approval thresholds, role delegation, field access, document categories, audit readers, emergency access, offboarding and retention with MET. Test allow AND deny at server, SQL/RLS, API/RPC, file, search and export boundaries before real data.
