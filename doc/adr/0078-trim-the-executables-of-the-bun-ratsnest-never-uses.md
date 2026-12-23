# ADR 0078: Trim the executables of the Bun ratsnest never uses

**Status:** Accepted · 2026-12-23 · Amends ADR-0016

## Context

ADR 0016 ships one executable per platform, each carrying Bun. They came to 86 to 111 MB, and are
downloaded as they are, since a GitHub Release's files are not compressed.

Bun 1.5.0 is bigger. It also has a new option for `bun build --compile`, `--trim`, which leaves out
Bun's own command line and whatever else of Bun it can tell a program never uses. Compiled from
Linux on 2026-12-23, ratsnest 0.2.3 came to:

| Platform             | Bun 1.4.5 | Bun 1.5.0 | Bun 1.5.0, trimmed |
| -------------------- | --------- | --------- | ------------------ |
| Linux, x64           | 110 MB    | 162 MB    | 90 MB              |
| Linux, arm64         | 111 MB    | 146 MB    | 82 MB              |
| macOS, Apple silicon | 90 MB     | 141 MB    | 73 MB              |
| macOS, Intel         | 100 MB    | 152 MB    | 80 MB              |
| Windows, x64         | 117 MB    | 164 MB    | 95 MB              |

Bun marks `--trim` as experimental. A program that calls something trimmed away gets an error,
`ERR_FEATURE_REMOVED`, when it makes the call, not when it is built.

The trimmed Linux executable was tried: `scripts/compiled.ts` passed whole, every page, drawing and
picture the source's own, and one made to say it was 0.2.2 updated itself to the published 0.2.3
from GitHub.

## Decision

**Every executable is compiled with `--trim`**, by `scripts/build.ts`, for pull requests and
releases alike, so that what continuous integration runs is what users get.

Everything else in ADR 0016 stands.

## Considered options

- **`--trim`**: chosen. Every download is smaller than it was on Bun 1.4.5.
- **Bun 1.5.0, untrimmed**: rejected. Each download grows by 31 to 57 %, for parts of Bun ratsnest
  never runs. It is what to go back to if trimming misbehaves.
- **`bun compile`, Bun's ahead-of-time compiler**: rejected for now. Its executables are smaller
  still, but it builds only for the system it runs on, and a release builds all five on Linux
  (ADR 0020).
- **Staying on Bun 1.4.5**: rejected. It keeps the old sizes, and none of the fixes, security ones
  among them, that come after it.

## Consequences

- **Downloads are 73 to 95 MB**, where they were 90 to 117 MB.
- **ratsnest leans on an experimental option.** Taking `--trim` out of `scripts/build.ts` undoes it,
  at the cost of the size.
- **A use of Bun that trimming gets wrong fails only when it runs.** `scripts/compiled.ts` is the
  guard, on Linux, Windows and macOS, and it does not cover an update fetched from GitHub, which it
  replaces with `--from`. That was tried by hand, on Linux only.
- **The executables for Linux on arm64 and macOS on Intel are built and never run** by continuous
  integration, as before, and trimming is one more thing that could differ there.
