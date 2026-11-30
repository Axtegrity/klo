#!/usr/bin/env bash
# Agent-name isolation test. Called by scripts/pre-push-check.sh; can also be run alone from the repository root:
#   bash scripts/agent-name-isolation.test.sh [commit]   (no commit: the tracked files on disk are checked)
#
# Rule (the same as Amplify's internal-names rule, case-sensitive whole words):
#   \b(Maven|Avery|Vera|Carter|Toya)\b
# These are internal assistant names and must never appear in project code, strings or comments.
# Not scanned: .github/, this file, scripts/pre-push-check.sh, node_modules, lock files, CHANGELOG*, changelog.d/,
# docs/ and *.md files. Binary files are skipped.
#
# Prints "FILE x, LINE n: uses an internal name (Name)" for every match and a per-file count.
# Exit codes: 0 no match, 1 matches found, 2 the check could not run.
# Must run on macOS bash 3.2 and on Linux bash.
set -u -o pipefail

rev="${1:-}"
pattern='\b(Maven|Avery|Vera|Carter|Toya)\b'

out=$(mktemp "${TMPDIR:-/tmp}/agent-names.XXXXXX") || { echo "COULD NOT RUN: cannot create a temporary file."; exit 2; }
trap 'rm -f "$out"' EXIT

# git grep with Perl-style patterns (-P) so \b means a word boundary on macOS and Linux alike.
# -I skips binary files, -o prints every match, -n the line number, -z separates the fields with NUL.
set -- -I -n -o -z -P "$pattern"
[ -n "$rev" ] && set -- "$@" "$rev"
git grep "$@" -- . \
  ':(exclude).github/' \
  ':(exclude)docs/' \
  ':(exclude)scripts/pre-push-check.sh' \
  ':(exclude)scripts/agent-name-isolation.test.sh' \
  ':(exclude,glob)**/node_modules/**' \
  ':(exclude,glob)**/bun.lock' \
  ':(exclude,glob)**/bun.lockb' \
  ':(exclude,glob)**/package-lock.json' \
  ':(exclude,glob)**/yarn.lock' \
  ':(exclude,glob)**/pnpm-lock.yaml' \
  ':(exclude,glob)**/CHANGELOG*' \
  ':(exclude,glob)**/changelog.d/**' \
  ':(exclude,glob)**/*.md' >"$out" 2>&1
status=$?
if [ "$status" -eq 1 ]; then
  echo "No internal agent names found."
  exit 0
fi
if [ "$status" -ne 0 ]; then
  echo "COULD NOT RUN: git grep failed (exit $status). Its output follows."
  tr '\0' ':' <"$out"
  exit 2
fi

# Each record is "[rev:]path NUL line NUL match" ending in a newline. Strip the "rev:" prefix when a commit was given.
perl -e '
  my $prefix = shift;
  my (%count, @order);
  local $/ = "\n";
  while (my $rec = <STDIN>) {
    chomp $rec;
    my ($file, $line, $match) = split /\0/, $rec, 3;
    next unless defined $match;
    $file = substr($file, length($prefix)) if length($prefix) && index($file, $prefix) == 0;
    print "  FILE $file, LINE $line: uses an internal name ($match)\n";
    push @order, $file unless $count{$file}++;
  }
  my $total = 0;
  print "Matches per file:\n";
  for my $f (@order) { print "  $f: $count{$f}\n"; $total += $count{$f}; }
  print "Total: $total match(es) in " . scalar(@order) . " file(s).\n";
' "${rev:+$rev:}" <"$out" || { echo "COULD NOT RUN: perl failed while reading the matches."; exit 2; }
exit 1
