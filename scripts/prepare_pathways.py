import argparse
from collections import Counter
from pathlib import Path
from urllib.parse import quote

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_INPUT = ROOT / "data" / "stack_overflow_clean.csv"
COLUMNS = ["ResponseId", "LanguageHaveWorkedWith", "LanguageWantToWorkWith"]


def selections(answer):
    return {item.strip() for item in answer.split(";") if item.strip()}


def read_respondents(path):
    survey = pd.read_csv(path, usecols=COLUMNS, dtype=str,
                         keep_default_na=False, encoding="utf-8-sig")
    respondents = {}
    for key, past, future in survey[COLUMNS].itertuples(index=False, name=None):
        key = key.strip()
        used, wanted = selections(past), selections(future)
        if not key or not used or not wanted:
            continue
        # Merge complete answers by ID before counting respondents.
        prior_used, prior_wanted = respondents.setdefault(key, (set(), set()))
        prior_used.update(used)
        prior_wanted.update(wanted)
    return respondents


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT,
                        help="Cleaned survey CSV (default: %(default)s)")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--source-language", default="JavaScript",
                      help="Exact survey language name (default: %(default)s)")
    mode.add_argument("--all-sources", action="store_true",
                      help="Include every language used by at least one eligible respondent")
    args = parser.parse_args()
    respondents = read_respondents(args.input)

    if args.all_sources:
        sources = sorted({name for used, _ in respondents.values() for name in used})
        if not sources:
            raise SystemExit("No eligible source languages found.")
        output = ROOT / "data" / "all_language_pathways.csv"
    else:
        source = args.source_language.strip()
        sources = [source]
        output = ROOT / "data" / f"pathways_{quote(source.lower(), safe='')}.csv"

    rows = []
    for source in sources:
        rows.extend(pathway_rows(respondents, source))
    results = pd.DataFrame(rows)
    results.to_csv(output, index=False)
    if args.all_sources:
        print(f"Wrote {len(rows):,} pathways for {len(sources)} source languages to {output}")
    else:
        print("Top 10 targets by reported interest without reported use:")
        print(results.head(10).to_string(index=False))


def pathway_rows(respondents, source):
    # Denominators include people with no new language interests.
    total = len(respondents)
    source_users = 0
    overall = Counter()
    pathways = Counter()
    targets = set()
    for used, wanted in respondents.values():
        targets.update(used | wanted)
        # Both numerators count people who wanted a target but did not use it.
        # The overall comparison includes source users as well.
        new_interests = wanted - used
        overall.update(new_interests)
        if source in used:
            source_users += 1
            pathways.update(new_interests)

    print(f"Eligible {source} users: {source_users:,}")
    if not source_users:
        raise SystemExit("No eligible users. Check the source language spelling and case.")

    targets.discard(source)
    if not targets:
        raise SystemExit("No other languages found.")

    # A shared source denominator makes count order equal to unrounded percentage order.
    ranked = sorted(targets, key=lambda name: (-pathways[name], name))
    rows = []
    for target in ranked:
        rows.append({
            "source_language": source,
            "target_language": target,
            "pathway_count": pathways[target],
            "eligible_source_users": source_users,
            "pathway_pct": round(100 * pathways[target] / source_users, 2),
            "overall_wanted_without_use_count": overall[target],
            "eligible_respondents": total,
            "overall_wanted_without_use_pct": round(100 * overall[target] / total, 2),
        })

    return rows


if __name__ == "__main__":
    main()
