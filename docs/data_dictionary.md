# Engineering Learning Planner — Data Dictionary

**Course:** FA550 — Data Visualization Application  
**Dataset:** Stack Overflow Developer Survey 2025  
**Purpose:** Document the source data, processed fields, calculations, and interpretation of the visualizations.

## 1. Dataset Overview

I used the cleaned 2025 Stack Overflow Developer Survey dataset prepared during my earlier FA550 assignments.

The cleaned dataset contains **49,191 unique respondents**. For this capstone, I included only respondents who answered both programming-language questions, resulting in **27,079 eligible respondents**.

The application uses two processed CSV files:

| File | Records | Purpose |
|---|---:|---|
| `language_metrics.csv` | 42 | Overall programming-language usage and interest |
| `all_language_pathways.csv` | 1,722 | Learning-interest comparisons for source-target language pairs |

Each file is generated from the cleaned respondent-level dataset using Python and pandas.

## 2. Original Dataset Fields

The data-processing scripts use three fields from the cleaned survey.

| Field | Data type | Description |
|---|---|---|
| `ResponseId` | String | Unique identifier used to count each respondent once. |
| `LanguageHaveWorkedWith` | String | Semicolon-separated languages the respondent reported having worked with. |
| `LanguageWantToWorkWith` | String | Semicolon-separated languages the respondent wants to work with. |

A respondent can select multiple languages in either question.

**Data preparation rules:**

- Include respondents with a valid ID and at least one language in both fields.
- Split language answers using semicolons.
- Remove empty selections and surrounding whitespace.
- Convert selections into sets so a language is counted once per respondent.
- Merge selections for repeated respondent IDs before calculating the metrics.

Only these three source fields are needed for the final application's calculations.

## 3. Processed Dataset 1 — `language_metrics.csv`

**Purpose:** Provide the data for the Language Landscape scatter plot.

**Granularity:** One row per programming-language category.

| Field | Type | Definition |
|---|---|---|
| `language` | String | Programming-language category name. |
| `eligible_respondents` | Integer | Total respondents included in the analysis (27,079). |
| `used_count` | Integer | Respondents who selected the language as one they have worked with. |
| `used_pct` | Decimal (%) | Percentage of eligible respondents who reported having worked with the language. |
| `wanted_count` | Integer | Respondents who selected the language as one they want to work with. |
| `wanted_pct` | Decimal (%) | Percentage of eligible respondents interested in working with the language. |
| `wanted_without_use_count` | Integer | Respondents who wanted the language but did not select it among languages they have worked with. |
| `wanted_without_use_pct` | Decimal (%) | Percentage of eligible respondents counted in `wanted_without_use_count`. |

### Calculations

**Reported usage percentage**

`used_pct = (used_count / eligible_respondents) × 100`

**Reported interest percentage**

`wanted_pct = (wanted_count / eligible_respondents) × 100`

**Interest without reported use percentage**

`wanted_without_use_pct = (wanted_without_use_count / eligible_respondents) × 100`

All percentages are rounded to two decimal places.

### Example — Rust

| Metric | Value |
|---|---:|
| Eligible respondents | 27,079 |
| Reported usage | 4,264 (15.75%) |
| Reported interest | 9,262 (34.20%) |
| Interest without reported use | 5,839 (21.56%) |

**Interpretation:** Rust has higher reported interest than reported usage in this survey. However, respondents can appear in both the usage and interest groups.

The 21.56% measure counts only respondents who selected Rust as wanted but not as previously used.

## 4. Processed Dataset 2 — `all_language_pathways.csv`

**Purpose:** Provide the data for the Learning Pathways horizontal comparison chart.

**Granularity:** One row per ordered source-target language pair.

For example, JavaScript → Go and Go → JavaScript are different comparisons.

The dataset includes 42 source languages and 41 possible targets per source, producing 1,722 records. A source language is excluded from its own target list.

| Field | Type | Definition |
|---|---|---|
| `source_language` | String | Language respondents reported having worked with. |
| `target_language` | String | Another language being examined as a possible learning interest. |
| `pathway_count` | Integer | Eligible source-language users who want the target language but did not report having worked with it. |
| `eligible_source_users` | Integer | Total eligible respondents who reported using the source language. |
| `pathway_pct` | Decimal (%) | Percentage of eligible source-language users counted in `pathway_count`. |
| `overall_wanted_without_use_count` | Integer | All eligible respondents who want the target but did not report having worked with it. |
| `eligible_respondents` | Integer | Total eligible survey respondents (27,079). |
| `overall_wanted_without_use_pct` | Decimal (%) | Percentage of all eligible respondents counted in `overall_wanted_without_use_count`. |

### Calculations

**Source-language pathway interest**

`pathway_pct = (pathway_count / eligible_source_users) × 100`

**Overall target-language interest**

`overall_wanted_without_use_pct = (overall_wanted_without_use_count / eligible_respondents) × 100`

**Difference from overall survey**

`difference_pp = pathway_pct - overall_wanted_without_use_pct`

The percentage-point difference is calculated in the frontend using the existing percentages. It is not an additional column in the CSV.

A positive difference means the selected source group has a higher percentage of reported interest in that target. A negative difference means it has a lower percentage.

### Example — JavaScript → Go

| Metric | Value |
|---|---:|
| Eligible JavaScript users | 17,896 |
| JavaScript users interested in Go without reported use | 3,348 |
| JavaScript-to-Go pathway interest | 18.71% |
| Overall eligible respondents | 27,079 |
| Overall respondents interested in Go without reported use | 4,468 |
| Overall interest percentage | 16.50% |
| Difference | +2.21 percentage points |

**Interpretation:** Among eligible respondents who reported having worked with JavaScript, 18.71% wanted to work with Go without selecting Go among languages they had worked with. This was 2.21 percentage points higher than the overall survey percentage.

The selected JavaScript group is included within the overall survey population.

## 5. How the Application Uses the Data

| Visualization or feature | Data source | Fields used |
|---|---|---|
| Language Landscape scatter plot | `language_metrics.csv` | `language`, `used_pct`, `wanted_pct` |
| Language Landscape details panel | `language_metrics.csv` | Counts and percentages for reported usage, reported interest, and wanted without reported use, plus the eligible respondent count |
| Learning Pathways bar chart | `all_language_pathways.csv` | `source_language`, `target_language`, `pathway_pct`, `overall_wanted_without_use_pct` |
| Selected-target information panel | `all_language_pathways.csv` | Pathway and overall counts, denominators, percentages |
| Top 5 / 10 / 15 | `all_language_pathways.csv` | Ranked pathways with positive counts |
| Difference sorting | `all_language_pathways.csv` | `pathway_pct` minus `overall_wanted_without_use_pct` |
| Small-sample warning | `all_language_pathways.csv` | `pathway_count < 30` |

The two datasets are served through FastAPI and displayed using React and Recharts.

The frontend changes the displayed records and selected language without changing the original CSV calculations.

## 6. Data Quality and Interpretation

**Eligibility:** All calculations use respondents who answered both programming-language questions.

**Consistent counting:** Each respondent is counted once per language selection. Respondents may select multiple languages.

**Percentage denominators:** Overall percentages use 27,079 respondents. Learning Pathways percentages use the number of eligible respondents who reported having worked with the selected source language.

**Zero counts:** Source-target combinations with zero pathway counts are retained in the processed dataset but excluded from the displayed ranked pathways.

**Rounding:** Stored percentages are rounded to two decimal places. Small rounding differences may occur when comparing displayed percentages.

**Small samples:** A dagger (†) marks each source-to-target pathway supported by fewer than 30 respondents. Selecting that target shows a caution in the evidence panel. For Mojo → Erlang, 20 of 121 eligible Mojo users (16.53%) wanted Erlang without reporting its use. The count of 20 triggers the warning. The 121 eligible users supply the denominator.

**Interpretation limits:** Reported interest does not confirm a learning plan, lack of knowledge, employment demand, or future technology adoption. The results represent survey selections, not causal relationships or training recommendations.

## 7. Reproducibility

The processed datasets are generated using:

- `scripts/prepare_languages.py`
- `scripts/prepare_pathways.py`

Both scripts accept a configurable source-data path through `--input`. The pathways script also supports `--all-sources` to generate all language pairs.

The repository includes both aggregate CSVs. To rebuild them from the raw 2025 survey, follow [README Section 8](../README.md#8-regenerating-the-processed-datasets). The respondent-level files stay local.

**Data source:** [Stack Overflow Developer Survey 2025](https://survey.stackoverflow.co/2025/)  
**Project repository:** [Engineering Learning Planner](https://github.com/github-mahima/engineering-learning-planner)