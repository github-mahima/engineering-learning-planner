import argparse
from collections import Counter
from pathlib import Path

try:
    import pandas as pd
except ImportError as error:
    raise SystemExit(f"Cannot import pandas: {error}")

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_INPUT = ROOT / "data" / "stack_overflow_clean.csv"
OUTPUT = ROOT / "data" / "language_metrics.csv"
USED = "LanguageHaveWorkedWith"
WANTED = "LanguageWantToWorkWith"


def selections(answer):
    # Ignore empty entries and count each language once per answer.
    return {item.strip() for item in answer.split(";") if item.strip()}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT,
                        help="Path to the cleaned survey CSV (default: %(default)s)")
    args = parser.parse_args()

    survey = pd.read_csv(args.input, usecols=["ResponseId", USED, WANTED],
                         dtype=str, keep_default_na=False, encoding="utf-8-sig")
    respondents = {}
    for response_id, used, wanted in survey[["ResponseId", USED, WANTED]].itertuples(index=False, name=None):
        response_id = response_id.strip()
        used, wanted = selections(used), selections(wanted)
        # Require an ID and at least one language in each answer.
        if response_id and used and wanted:
            # Merge repeated IDs so each respondent counts only once.
            prior_used, prior_wanted = respondents.setdefault(response_id, (set(), set()))
            prior_used.update(used)
            prior_wanted.update(wanted)

    eligible = len(respondents)
    print(f"Eligible respondents: {eligible}")
    if not eligible:
        raise SystemExit("No eligible respondents. No CSV written.")

    counts = {key: Counter() for key in ("used", "wanted", "wanted_without_use")}
    for used, wanted in respondents.values():
        # Count users and interested respondents separately, including overlap.
        counts["used"].update(used)
        counts["wanted"].update(wanted)
        # Only count interest in languages absent from this person's used set.
        counts["wanted_without_use"].update(wanted - used)

    rows = []
    for language in sorted(counts["used"].keys() | counts["wanted"].keys()):
        row = {"language": language, "eligible_respondents": eligible}
        for key, counter in counts.items():
            count = counter[language]
            row[f"{key}_count"] = count
            # All percentages use the same eligible population.
            row[f"{key}_pct"] = round(100 * count / eligible, 2)
        rows.append(row)

    metrics = pd.DataFrame(rows)
    metrics.to_csv(OUTPUT, index=False)
    print(metrics.head(5).to_string(index=False))


if __name__ == "__main__":
    main()
