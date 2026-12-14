#!/usr/bin/env bash
# Deliberately CI-only. No DB URL, remote hosts, cloud credentials or arbitrary
# container arguments accepted. Each execution starts in a clean local stack.
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "${RUNNER_ENVIRONMENT:-}" == github-hosted ]] || { echo "GitHub-hosted CI required"; exit 1; }
[[ -d "${RUNNER_TEMP:?}/met-m01-ci" ]] || { echo "Fresh CI stack missing"; exit 1; }
cd "$(dirname "$0")/.."
mapfile -t candidates < <(docker ps --format '{{.Names}}' | grep '^supabase_db_met-m01-ci$' || true)
[[ ${#candidates[@]} == 1 ]] || { echo "Exact local CI database container not found"; exit 1; }
db="${candidates[0]}"
run_sql() {
  echo "::group::$1"
  docker exec -i "$db" psql -X -U postgres -d postgres -v ON_ERROR_STOP=1 < "$1"
  echo "::endgroup::"
}
# Validate tests at their original stage; later read grants intentionally change
# default-deny assertions. Stop on the first failure; never mask a failed suite.
run_sql database/drafts/m01-preflight.sql
run_sql database/drafts/m01-foundation.sql
run_sql tests/sql/m01-foundation.test.sql
run_sql database/drafts/m01-integrity.sql
run_sql tests/sql/m01-integrity.test.sql
run_sql database/drafts/m01-rls.sql
run_sql tests/sql/m01-rls.test.sql
run_sql database/drafts/m01-auth-workspaces.sql
run_sql database/drafts/m01-memberships.sql
run_sql tests/sql/m01-memberships.test.sql
run_sql database/drafts/m01-people.sql
run_sql tests/sql/m01-people.test.sql
run_sql database/drafts/m01-roles.sql
run_sql tests/sql/m01-roles.test.sql
run_sql database/drafts/m01-audit.sql
run_sql tests/sql/m01-audit.test.sql
run_sql database/drafts/m01-staging-fk-indexes.sql
echo "M01 staged SQL regressions passed (synthetic SQL claims, not signed HTTP authentication)"
