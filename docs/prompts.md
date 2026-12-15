# AI Prompts — Engineering Learning Planner

**Course:** FA550 — Data Visualization Application  
**AI tools:** ChatGPT and OpenAI Codex

## Prompt 1 — Survey Data Processing and Metric Validation

**Tool:** AI coding assistant  
**Type:** Reconstructed technical prompt

> Develop a Python data-processing script for my Engineering Learning Planner using the cleaned 2025 Stack Overflow Developer Survey.
>
> The input contains three important fields:
> - `ResponseId`
> - `LanguageHaveWorkedWith`
> - `LanguageWantToWorkWith`
>
> Both language fields contain semicolon-separated selections.
>
> **Data-processing requirements:**
>
> 1. Include only respondents with a valid identifier and responses to both language questions.
> 2. Count each respondent only once per programming language, even if duplicate selections exist.
> 3. For every language, calculate:
>    - Number of respondents who reported having worked with it.
>    - Number who want to work with it.
>    - Number who want it but did not report having worked with it.
> 4. Use the same eligible population as the denominator for all overall percentages.
> 5. Do not calculate interest without reported use by simply subtracting aggregate counts. Calculate it using each respondent's language selections.
> 6. Round the reported percentages to two decimal places.
> 7. Allow the source dataset path to be supplied as an argument instead of using a hardcoded local path.
>
> **Validation:**
>
> Confirm the eligible respondent count and verify selected language calculations against the cleaned input. Explain any discrepancy rather than adjusting the results to match an expected number.


**Outcome:** The data-processing script produced metrics for 42 language categories using 27,079 eligible respondents. I independently checked selected calculations, including C, and requested the configurable input-path improvement.

---

## Prompt 2 — Learning Pathways and Connected Visualizations

**Tool:** OpenAI Codex  
**Type:** Reconstructed technical prompt

> Extend my Engineering Learning Planner to help users explore language-learning interests based on technologies respondents have already worked with.
>
> Use the processed survey data and preserve the existing React, Vite, and FastAPI architecture.
>
> **Learning Pathways calculation:**
>
> 1. Begin with JavaScript as the source language.
> 2. Identify respondents who reported having worked with JavaScript and answered both language questions.
> 3. For each target language, count respondents who want to work with the target but did not report having worked with it.
> 4. Exclude the source language as its own target.
> 5. Calculate the target percentage using the eligible source-language group as the denominator.
> 6. Calculate the corresponding overall percentage using all 27,079 eligible respondents.
> 7. Keep the source-language group and the overall population separate in the displayed evidence.
> 8. Extend the calculation to all 42 source languages and generate `data/all_language_pathways.csv`.
>
> **Visualization requirements:**
>
> - Use a scatter plot for overall language usage versus interest.
> - Use horizontal comparison bars for source-specific pathway interest versus overall interest.
> - Connect both charts through a shared source-language selection.
> - Allow selection through a dropdown and clickable scatter plot points.
> - Display exact counts, percentages, and denominators in information panels.
> - Keep special language names, including C++ and C#, working correctly.
>
> Do not infer actual developer skill gaps or confirmed learning intentions from survey selections.
>
> **Verification:**
>
> Independently calculate the JavaScript-to-Go pathway from the cleaned dataset and confirm that expanding the script to all sources does not change the original result.


**Outcome:** Codex implemented source-target pathways and connected visualizations. The verified JavaScript-to-Go result was 3,348 out of 17,896 eligible JavaScript users (18.71%), compared with 16.50% overall.

---

## Prompt 3 — Interactive Filters, Testing, and Usability

**Tool:** ChatGPT and OpenAI Codex  
**Type:** Reconstructed technical prompt based on my proposed changes

> Review the current Learning Pathways chart in my Engineering Learning Planner.
>
> The chart currently displays a fixed Top 10 ranking. I want to improve this because users cannot choose how many languages to compare or easily identify differences between the selected source group and the overall survey.
>
> I want to introduce the following controls:
>
> **Top N filter**
>
> - Top 5
> - Top 10
> - Top 15
>
> **Sorting options**
>
> - Highest pathway interest percentage.
> - Percentage-point difference compared with overall survey interest.
>
> Calculate the percentage-point difference as:
>
> `pathway_pct - overall_wanted_without_use_pct`
>
> Use numeric sorting rather than sorting percentage values as strings.
>
> **Interaction requirements:**
>
> 1. Keep the selected source language synchronized across the two visualizations.
> 2. Update the chart when the Top N or sorting option changes.
> 3. Ensure the target-language information panel displays the currently selected target.
> 4. Handle situations where the previously selected target is no longer visible after a filter change.
> 5. Do not display duplicate language records.
> 6. Keep the data and original calculations unchanged.
>
> **Data interpretation:**
>
> Add a warning when a selected source-language group contains fewer than 30 eligible respondents. Keep the chart visible when the warning appears.
>
> **Testing requirements:**
>
> - Test all three Top N options.
> - Test both sorting methods.
> - Test changes across the available source languages.
> - Verify selection behavior and information-panel synchronization.
> - Test the small-sample warning with simulated groups of 25 and 30 respondents without modifying the original data.
>
> Report the test results and any remaining issues. Do not change unrelated application features.

**Outcome:** The revised chart included my proposed Top N and sorting controls. Codex tested 294 simulated control changes across 42 source languages. The small-sample warning was also tested using simulated groups. I manually checked the filters and chart interactions before accepting the revised implementation.

---

## Prompt 4 — Production Deployment on Vercel

**Tool:** OpenAI Codex  
**Type:** Original deployment prompt

> Continue from the Vercel deployment-readiness assessment for my Engineering Learning Planner.
>
> I approve preparing the project for deployment, but do not deploy yet.
>
> Please:
>
> 1. Verify the proposed Vercel Services configuration against the latest official documentation.
> 2. Create the root `vercel.json` using the supported Services configuration.
> 3. Create the root `requirements.txt` if required.
> 4. Verify that the FastAPI entry point `backend.app.main:app` works with the chosen configuration.
> 5. Ensure both CSV files under `data/` are included in the backend deployment.
> 6. Preserve all existing frontend code, backend behavior, calculations, and local development settings.
> 7. Run the available local checks, including the frontend production build.
> 8. Check that no unnecessary or sensitive files would be included in deployment.
>
> When finished, show me:
> - Files created or changed
> - Final deployment configuration
> - Verification results
> - Any remaining risks or issues
>
> Stop for my review.

**Outcome:** Codex created `vercel.json`, `requirements.txt`, and `.vercelignore`. It verified the FastAPI entry point, API endpoints, CSV inclusion rules, and frontend production build locally.

After reviewing the changes, I committed the configuration files and deployed the application through Vercel. I manually tested the live charts, filters, sorting, and navigation.

---

## AI Oversight

I used AI to support implementation and testing, but I reviewed important outputs before accepting them. My contributions included defining the analytical scope, requesting calculation checks, proposing interactive filters, selecting the dashboard design, identifying implementation problems, and verifying the deployed application.

The corresponding decisions, modifications, and reasoning are documented in `decisions.md`.