# Engineering Learning Planner — Capstone Report

**Mahima Jain | FA550 — Data Visualization Application | Stevens Institute of Technology**  
**Track:** Visual Analytics System | **Dataset:** Stack Overflow Developer Survey 2025  
**Live Application:** https://engineering-learning-planner.vercel.app/  
**GitHub:** https://github.com/github-mahima/engineering-learning-planner

## 1. Project Overview and Research Question

For my FA550 capstone, I developed **Engineering Learning Planner**, an interactive application that helps engineering managers and technical leads explore programming-language usage and developer interests.

**Research question:** Which programming languages should engineering teams consider for developer upskilling, based on reported technology usage and developer interests?

**Central claim:** Interest in languages respondents have not reported using differs by technology background, so source-language-specific comparisons reveal patterns beyond the overall ranking. This claim would be challenged if most source groups showed the same leading interests and little difference from the overall survey.

The application contains two connected visualizations: **Language Landscape**, comparing overall usage and interest, and **Learning Pathways**, comparing interests among respondents with a selected technology background.

My original proposal focused on developer-role comparisons. During the check-in, I narrowed the scope to programming-language usage and interests to create a clearer analysis using the available data. The application supports learning discussions rather than prescribing training decisions.

## 2. Dataset and Data Preparation

I used the **2025 Stack Overflow Developer Survey**. My cleaned dataset from earlier FA550 work contained **49,191 unique respondents**, of whom **27,079** answered both programming-language questions and were eligible for this analysis.

The analysis uses `ResponseId`, `LanguageHaveWorkedWith`, and `LanguageWantToWorkWith`. Using Python and pandas, I validated respondent IDs, handled missing responses, split semicolon-separated language selections, combined repeated respondent IDs, and used sets to prevent duplicate language counts.

I calculated reported usage, interest, and interest without reported use. The last measure counts respondents who wanted a language but did not select it among languages they had worked with.

| Processed dataset | Records | Purpose |
|---|---:|---|
| `language_metrics.csv` | 42 | Overall usage and interest |
| `all_language_pathways.csv` | 1,722 | Source-target language comparisons |

The **42 language categories** represent distinct languages appearing in either the used or wanted selections among eligible respondents, not a manually selected top-42 list.

Overall percentages use 27,079 eligible respondents. For Learning Pathways:

**Pathway interest (%) = (Source users wanting a target without reported use ÷ Eligible source-language users) × 100**

The overall comparison uses all eligible respondents. The difference between source-group and overall percentages is expressed in **percentage points**.

**Reproducibility:** Download `results.csv` from the [2025 Stack Overflow survey archive](https://github.com/StackExchange/Survey/tree/main/packages/archive/2025). Run `scripts/clean_stack_overflow.py`, which preserves my original A3 survey-cleaning logic. Pass `stack_overflow_clean.csv` to `scripts/prepare_languages.py` and `scripts/prepare_pathways.py --all-sources` to rebuild both aggregates. [README Section 8](../README.md#8-regenerating-the-processed-datasets) gives the commands. The [data dictionary](data_dictionary.md) defines the calculations.

## 3. Visualization Design and Decisions

I developed a **Visual Analytics System** with two connected views, allowing users to move from overall language patterns to more specific interests.

**Language Landscape:** The scatter plot compares usage (X-axis) and interest (Y-axis) across 42 languages. Selecting a point or dropdown option shows counts and percentages for reported usage, reported interest, and wanted without reported use in the details panel.

**Learning Pathways:** Horizontal paired bars compare interest in target languages among users of a selected source language with the overall survey. Users can filter the Top 5, 10, or 15 targets and sort by highest interest or percentage-point difference.

The views share the same source-language selection. I also improved the initial interface by simplifying typography and colors, adding sticky navigation, and displaying respondent counts beside the charts.

| Component | Design choice and justification |
|---|---|
| **Language Landscape** | I chose a scatter plot over ranked bars to show the relationship between usage and interest simultaneously. |
| **Learning Pathways** | I chose horizontal paired bars over another scatter plot to improve label readability and direct percentage comparisons. |
| **Information panels** | I displayed exact counts and denominators in persistent panels instead of relying only on hover tooltips. |
| **Top N filter** | I proposed Top 5, 10, and 15 controls instead of a fixed Top 10 ranking to support focused or broader exploration. |
| **Sorting** | I included highest-interest and percentage-point-difference rankings instead of one fixed order because they reveal different patterns. |
| **Connected selection** | I linked both charts rather than using independent filters to support exploration without repeated selections. |

A dagger (†) marks source-to-target pathways with fewer than 30 supporting respondents (`pathway_count < 30`). Selecting a marked target shows a caution beside its count in the evidence panel.

## 4. Findings and Analytical Insights

**Usage and interest differ:** Rust had **15.75% reported usage versus 34.20% interest**, while Go had **16.82% usage versus 27.38% interest**. JavaScript showed **66.09% usage versus 39.07% interest**. Usage and interest populations can overlap because respondents may select the same language in both questions.

**Interest beyond the most-used languages:** The five most-used categories were JavaScript, HTML/CSS, SQL, Python, and Bash/Shell. Rust had **5,839 respondents (21.56%)** interested without reported use, while Go had **4,468 (16.50%)**. Both exceeded my earlier check-in threshold of 10%, although preliminary analysis had already suggested this outcome.

**Differences by technology background:** Among **17,896 eligible JavaScript users**, **3,348 (18.71%)** wanted Go without reporting its use, compared with **16.50% overall** (+2.21 percentage points). Similarly, **4,070 of 15,869 eligible Python users (25.65%)** wanted Rust without reported use, compared with **21.56% overall** (+4.09 percentage points).

**Central finding:** Across 42 source-language groups, **35 had a different top-five target list** from the overall survey, and **36 had at least one target differing by 3 percentage points or more**. These results support the value of group-specific exploration beyond overall rankings.

However, these differences are descriptive, not evidence that experience with one language causes interest in another. Engineering managers should combine survey findings with organizational needs and individual preferences.

## 5. Limitations and Falsifiability

I identified three important limitations:

**1. Survey representation:** Participation was voluntary, and the analysis includes only respondents who answered both language questions. The results may not represent all developers or specific teams.

**2. Interest is not a confirmed skill gap:** Wanting to work with a language does not prove someone lacks knowledge or intends to learn it. I therefore describe reported interests rather than confirmed training requirements.

**3. Group size and overlapping populations:** Source groups vary in size and are included in the overall survey population. These comparisons are descriptive, not independent-group statistical tests. The pathway warning highlights results supported by fewer than 30 respondents, but reaching 30 does not guarantee representativeness.

A potential misunderstanding is that Rust's high interest makes it the best training priority. The application avoids automatic recommendations because business needs, existing systems, and developer preferences also matter.

### Falsifiability

**Claim:** Interest without reported use varies by technology background, making group-specific comparisons useful beyond overall rankings.

**Overturning condition:** Using all 42 source groups in `all_language_pathways.csv`, the claim would be overturned if **21 or more groups** had both the same top-five targets as the overall ranking and no target differing from the overall interest percentage by **3 percentage points or more**.

**Result:** The claim was not overturned. **35 of 42 groups** had a different top five, and **36 of 42** had at least one difference of 3 percentage points or more. Among **26 groups with at least 1,000 respondents**, 19 had a different top five.

**Where the claim is weaker:** Large source groups, including JavaScript, HTML/CSS, SQL, PHP, and TypeScript, matched the overall top five. The analysis covers one survey year and does not control for developer role or experience, so it cannot establish why these differences occur.

## 6. Validation, Reproducibility, and Conclusion

I independently verified selected calculations against the cleaned survey data, including respondent eligibility, C metrics, and JavaScript-to-Go. Codex later recalculated all **42 language records and 1,722 pathways**, matching the processed CSV files.

I manually tested connected chart selection, C++ and C#, Top N filters, sorting, information panels, and navigation. After earlier simulations with groups of 25 and 30, Codex checked pathway counts of 29 and 30 and verified the warning for Mojo → Erlang (20 of 121 eligible Mojo users, or 16.53%). Mojo was the smallest source group.

I built the application using **Python, pandas, FastAPI, React, and Recharts** and deployed it on **Vercel**. I verified the live application manually. The GitHub repository includes processing scripts, aggregate datasets, dependencies, and setup instructions; the original cleaned respondent-level dataset is maintained separately.

I used ChatGPT for planning, coding assistance, testing, deployment, and design feedback. I reviewed important outputs, requested modifications, and documented my decisions in `decisions.md`.

**Conclusion:** Engineering Learning Planner demonstrates that group-specific language interests can reveal patterns beyond overall popularity rankings. Its connected visualizations provide evidence for exploring potential learning topics while making survey limitations visible.