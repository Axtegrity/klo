#!/usr/bin/env bash
# Fast guards, run before a push and by the CI "guard" job. From the repository root:  bash scripts/pre-push-check.sh
# Under a minute. Exit 0 means every guard ran and passed; anything else, including "could not run", is a failure.
#
# Guards:
#   1. Agent-name isolation test (scripts/agent-name-isolation.test.sh): internal assistant names must not be in project code.
#   2. Framework advisory check: the installed version of FRAMEWORK_PACKAGE (read from the lock file) is looked up at
#      https://api.osv.dev and any published advisory fails the check. If the lookup cannot be made it fails with
#      "could not check". On a developer machine only (not in CI), SKIP_ADVISORY_CHECK=1 skips it with a warning.
#
# Environment:
#   PUSH_HEAD_SHA        the commit being pushed. When set, that commit's files are checked instead of the files on disk.
#   SKIP_ADVISORY_CHECK  1 skips guard 2 locally. Ignored when CI is set.
#
# Must run on macOS bash 3.2 and on Linux bash: no arrays, no mapfile, no ${var,,}.
set -u -o pipefail

# --- Project settings ------------------------------------------------------------------------------------------------
FRAMEWORK_PACKAGE="next"   # main framework (npm package name)
# REPORT ONLY since 2026-11-30: 46 existing matches; switch to blocking once they are removed.
AGENT_NAMES_MODE="report"  # block: a match fails the push. report: matches are printed but do not fail.
# ---------------------------------------------------------------------------------------------------------------------

# A git hook exports these and they would point every git call below somewhere else.
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_PREFIX GIT_COMMON_DIR

blocked() {
  echo "GUARD COULD NOT RUN: $1" >&2
  echo "Nothing was checked, so this counts as a failure." >&2
  exit 1
}

command -v git >/dev/null 2>&1 || blocked "git is not installed or not on PATH."
command -v perl >/dev/null 2>&1 || blocked "perl is not installed or not on PATH."
command -v python3 >/dev/null 2>&1 || blocked "python3 is not installed or not on PATH."
command -v curl >/dev/null 2>&1 || blocked "curl is not installed or not on PATH."
root=$(git rev-parse --show-toplevel 2>/dev/null) || blocked "this folder is not inside a git repository."
cd "$root" || blocked "cannot open the repository folder $root."

rev=""
if [ -n "${PUSH_HEAD_SHA:-}" ]; then
  rev=$(git rev-parse --verify --quiet --end-of-options "${PUSH_HEAD_SHA}^{commit}") ||
    blocked "PUSH_HEAD_SHA does not name a commit in this repository."
  echo "Checking the files of commit $rev."
else
  echo "Checking the tracked files on disk (PUSH_HEAD_SHA is not set)."
fi

# Print a file from the commit being checked, or from disk.
read_file() {
  if [ -n "$rev" ]; then git show "$rev:$1" 2>/dev/null; else cat "$1" 2>/dev/null; fi
}
has_file() {
  if [ -n "$rev" ]; then git cat-file -e "$rev:$1" 2>/dev/null; else [ -f "$1" ]; fi
}

failed=0

# --- Guard 1: agent-name isolation -----------------------------------------------------------------------------------
if [ ! -f scripts/agent-name-isolation.test.sh ]; then
  echo "GUARD FAILED: agent-name isolation. Its test file is missing: scripts/agent-name-isolation.test.sh."
  failed=1
else
  names_out=$(bash scripts/agent-name-isolation.test.sh $rev 2>&1)
  names_status=$?
  if [ "$names_status" -eq 0 ]; then
    echo "GUARD PASSED: agent-name isolation (no internal names in project code)."
  elif [ "$names_status" -eq 1 ] && [ "$AGENT_NAMES_MODE" = "report" ]; then
    echo "GUARD REPORT ONLY: agent-name isolation found internal names (not blocking yet):"
    echo "$names_out"
  elif [ "$names_status" -eq 1 ]; then
    echo "GUARD FAILED: agent-name isolation. Remove these internal names from project code:"
    echo "$names_out"
    failed=1
  else
    echo "GUARD FAILED: agent-name isolation could not run."
    echo "$names_out"
    failed=1
  fi
fi

# --- Guard 2: framework advisory check -------------------------------------------------------------------------------
advisory_fail() {
  # In CI a lookup that could not be made always fails. Locally SKIP_ADVISORY_CHECK=1 turns it into a warning.
  if [ -z "${CI:-}" ] && [ "${SKIP_ADVISORY_CHECK:-}" = "1" ]; then
    echo "GUARD SKIPPED (local only, SKIP_ADVISORY_CHECK=1): framework advisory check could not check: $1"
  else
    echo "GUARD FAILED: framework advisory check could not check: $1"
    failed=1
  fi
}

version=""
lock=""
if has_file bun.lock; then
  lock="bun.lock"
  version=$(read_file bun.lock | perl -ne 'if (/^\s{4}"\Q'"$FRAMEWORK_PACKAGE"'\E": \["\Q'"$FRAMEWORK_PACKAGE"'\E@([^"]+)"/) { print $1; exit }')
elif has_file package-lock.json; then
  lock="package-lock.json"
  version=$(read_file package-lock.json | python3 -I -c '
import json, sys
pkg = sys.argv[1]
data = json.load(sys.stdin)
entry = data.get("packages", {}).get("node_modules/" + pkg) or data.get("dependencies", {}).get(pkg) or {}
print(entry.get("version", ""))
' "$FRAMEWORK_PACKAGE" 2>/dev/null)
fi

if [ -z "$lock" ]; then
  echo "GUARD FAILED: framework advisory check. No bun.lock or package-lock.json at the repository root, so the installed $FRAMEWORK_PACKAGE version is unknown."
  failed=1
elif [ -z "$version" ]; then
  echo "GUARD FAILED: framework advisory check. FILE $lock, LINE none: no installed version of $FRAMEWORK_PACKAGE found."
  failed=1
else
  query=$(printf '{"version":"%s","package":{"name":"%s","ecosystem":"npm"}}' "$version" "$FRAMEWORK_PACKAGE")
  if ! response=$(curl -sS --connect-timeout 8 -m 15 --retry 2 --retry-delay 1 --fail -X POST -H 'Content-Type: application/json' -d "$query" https://api.osv.dev/v1/query 2>&1); then
    advisory_fail "the advisory database (api.osv.dev) did not answer: $response"
  else
    verdict=$(printf '%s' "$response" | python3 -I -c '
import json, sys
try:
    data = json.load(sys.stdin)
except Exception:
    print("ERROR"); sys.exit(0)
vulns = data.get("vulns") or []
if not vulns:
    print("CLEAN"); sys.exit(0)
print("FOUND %d" % len(vulns))
for v in vulns:
    ids = [v.get("id", "?")] + [a for a in v.get("aliases", []) if a.startswith(("GHSA-", "CVE-"))]
    print("  " + ", ".join(ids) + ": " + (v.get("summary") or "no summary"))
' 2>&1)
    case "$verdict" in
      CLEAN) echo "GUARD PASSED: framework advisory check ($FRAMEWORK_PACKAGE $version from $lock: no published advisory)." ;;
      FOUND*)
        echo "GUARD FAILED: framework advisory check. FILE $lock: $FRAMEWORK_PACKAGE $version has published advisories. Upgrade to a fixed version:"
        printf '%s\n' "$verdict" | tail -n +2
        failed=1 ;;
      *) advisory_fail "the advisory database answer could not be read." ;;
    esac
  fi
fi

if [ "$failed" -ne 0 ]; then
  echo "Pre-push check FAILED after ${SECONDS}s. Fix each item above, commit, and push again."
  exit 1
fi
echo "Pre-push check passed in ${SECONDS}s."
