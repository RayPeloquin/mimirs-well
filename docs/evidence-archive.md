# Evidence archive

[Browse preserved receipts](../evidence-archive.html) · [JSON index](../evidence/manifest.json) · [Download the snapshot](../evidence/well-evidence.zip)

The first snapshot covers Diogenes workflow numbers 1–57. The artifact list contained 37 original ZIPs from runs 22–57. Original receipt bytes were unavailable for runs 1–21. The manifest records the latest GitHub job conclusion for each run, separately from the status inside each receipt. Run 25 has a partial observation and a completed retry. Preserve both. Artifact IDs distinguish captures even when the workflow number repeats.

The included Chronicle scripts, plans and outputs, Temporal Acoustics archive, two website receipts and Lantern worker and queue were captured from revision d6cc61023b441f80dbf9e7f3b80f05f13f9b6178. The receipt commit identifies each historical job's source. A common supporting copy of the worker does not imply identical source code across runs.

## Preservation procedure

Import before the 14-day artifact window closes, ideally weekly. This is a separate, reviewable repository operation. The research worker retains read-only access. It cannot grant itself publication authority.

1. Start with a current clean checkout and a GitHub CLI session with read access to Actions. Use Python 3.10 or later. Run `python scripts/archive-evidence.py --collect`. Without that option the script checks the snapshot offline.
2. The importer paginates the GitHub run and artifact listings, selects completed main-branch Lantern runs, checks the GitHub ZIP digest and validates receipt identity, queue and source revision. It reads a single JSON entry without extracting arbitrary filenames. It retains prior originals and writes the manifest, download, checksum list and static page locally. Keep older snapshots in Git history.
3. Inspect the diff. Check for missing runs, changed scope, publication restrictions and unintended data. Never replace a missing original with a fresh replay. Stop on a changed queue, format or supporting file and review a new version separately.
4. Run `python scripts/archive-evidence.py`, `node --test *.test.cjs` and `node scripts/check-publication-boundary.cjs`. Submit the evidence folder and evidence-archive.html for review. Verify the public ZIP after publication.

For an independent local copy, extract the ZIP to an empty folder and run `sha256sum -c SHA256SUMS` there. The public SHA256SUMS.txt also covers the outer ZIP and inner checksum file. All paths are relative to the collection root. The checksum list detects changes relative to a trusted copy. It cannot guarantee availability after removal of the repository or establish scientific validity.
