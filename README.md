# Engineering Learning Planner

**FA550 — Data Visualization Application | Stevens Institute of Technology**

Engineering Learning Planner is an interactive visual analytics application that explores programming-language usage and developer interests using the **2025 Stack Overflow Developer Survey**.

The application helps engineering managers, technical leads, and developers explore potential learning topics by comparing technologies respondents have worked with and technologies they want to work with.

**Live Application:** https://engineering-learning-planner.vercel.app/

**GitHub Repository:** https://github.com/github-mahima/engineering-learning-planner

## 1. Project Overview

### Research Question

**Which programming languages should engineering teams consider for developer upskilling, based on reported technology usage and developer interests?**

The project investigates how reported usage and interest differ across programming languages and whether developers with a particular technology background show different interests compared with the overall survey population.

The application contains two connected visualizations:
**Language Landscape:** Compares reported programming-language usage and interest across 42 language categories.
**Learning Pathways:** Shows which additional languages interest respondents who reported having worked with a selected source language and compares their results with the overall survey.

The goal is to support exploration and discussion, not to prescribe training programs or predict future technology demand.

## 2. Dataset

**Source:** [Stack Overflow Developer Survey 2025](https://survey.stackoverflow.co/2025/)

| Description | Value |
|---|---:|
| Cleaned survey respondents | 49,191 |
| Eligible respondents for analysis | 27,079 |
| Programming-language categories | 42 |
| Source-target language combinations | 1,722 |

Respondents were included if they had a valid response ID and answered both programming-language questions.

The calculations use these survey fields:

- `ResponseId`
- `LanguageHaveWorkedWith`
- `LanguageWantToWorkWith`

The application uses two preprocessed aggregate datasets:

| File | Purpose |
|---|---|
| `data/language_metrics.csv` | Overall language usage and interest |
| `data/all_language_pathways.csv` | Source-language-specific learning interest and overall comparisons |

Both aggregate files are included in the repository. The original respondent-level cleaned dataset is maintained separately and is not required to run the application.

## 3. Application Features

### Language Landscape

An interactive scatter plot displays:

- **X-axis:** Percentage of eligible respondents who reported having worked with a language.
- **Y-axis:** Percentage who reported wanting to work with that language.
- Language selection through a dropdown or clickable points.
- An evidence panel displaying the selected language's counts and percentages.

### Learning Pathways

A horizontal comparison chart displays learning interests for respondents who reported using a selected source language.

Features include:

- Connected source-language selection.
- Top 5, Top 10, and Top 15 pathway filters.
- Sorting by highest interest or signed percentage-point difference from the overall survey.
- Clickable target languages with detailed evidence panels.
- Counts, denominators, and percentage comparisons.
- A preventive small-sample warning for source groups with fewer than 30 eligible respondents.

Both visualizations are connected. Changing the selected source language updates the relevant data without changing the original survey calculations.

## 4. Key Analytical Findings

The analysis identified several patterns in reported programming-language interests.

| Finding | Result |
|---|---|
| Rust | 15.75% reported usage; 34.20% reported interest |
| Go | 16.82% reported usage; 27.38% reported interest |
| Rust interest without reported use | 21.56% of eligible respondents |
| Go interest without reported use | 16.50% of eligible respondents |
| JavaScript → Go | 18.71% among eligible JavaScript users versus 16.50% overall |
| Python → Rust | 25.65% among eligible Python users versus 21.56% overall |

These findings show that overall language popularity and source-language-specific interests can tell different stories.

Interest without reported use is a survey-based measure. It does not establish that a respondent has never learned the language or intends to begin learning it.

## 5. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19, Vite 7 |
| Visualizations | Recharts |
| Backend | Python 3.12, FastAPI |
| Data preparation | Python, pandas |
| Data storage | Preprocessed CSV files |
| Version control | Git, GitHub |
| Deployment | Vercel |

The application does not require an external database service.

## 6. Application Architecture

```text
2025 Stack Overflow Developer Survey
                |
       Data cleaning (A3)
                |
       Cleaned survey CSV
                |
    Python processing scripts
                |
       Aggregate CSV files
                |
         FastAPI backend
                |
      /api/languages
      /api/pathways
                |
        React + Recharts
                |
     Connected visualizations
```

The data-processing scripts are run separately from the application.

The backend reads the prepared CSV files and returns JSON responses. The frontend renders the charts and handles selection, sorting, and filtering.

### API Endpoints

| Endpoint | Description |
|---|---|
| `GET /api/health` | Returns the backend health status |
| `GET /api/languages` | Returns metrics for 42 language categories |
| `GET /api/pathways?source=JavaScript` | Returns target-language pathways for the selected source |

The pathways endpoint defaults to JavaScript when a source is not supplied. Source-language names must match the dataset, and special characters should be URL-encoded.

## 7. Running the Application Locally

### Requirements

- Python 3.12
- Node.js 24
- npm
- Git

The development environment used Python 3.12.10, Node.js 24.14.0, and npm 11.9.0.

### Step 1 — Clone the repository

```powershell
git clone https://github.com/github-mahima/engineering-learning-planner.git
cd engineering-learning-planner
```

### Step 2 — Start the FastAPI backend

Open a terminal in the project root.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

The backend runs at:

http://127.0.0.1:8000

API health endpoint:

http://127.0.0.1:8000/api/health

Interactive API documentation:

http://127.0.0.1:8000/docs

Leave the backend terminal running.

### Step 3 — Start the React frontend

Open a second terminal in the repository root.

```powershell
cd frontend
npm ci
npm run dev
```

Open the local URL displayed by Vite, usually:

http://localhost:5173

The frontend uses Vite's development proxy to forward `/api` requests to the local FastAPI backend.

For later runs, the dependency installation steps can be skipped unless the environment or dependencies change.

On macOS or Linux, create the environment with `python3 -m venv .venv` and use `.venv/bin/python` instead of the Windows Python executable.

## 8. Regenerating the Processed Datasets

Regeneration is optional because the application already includes both aggregate CSV files.

To regenerate them, the user needs the cleaned respondent-level `stack_overflow_clean.csv` prepared during the earlier FA550 A3 work.

The original cleaned dataset is not included in this repository. Downloading the raw Stack Overflow survey alone will not necessarily reproduce the same results without applying the earlier cleaning steps.

From the repository root:

```powershell
$survey = '..\survey-data\stack_overflow_clean.csv'

.\.venv\Scripts\python.exe -m pip install -r scripts/requirements.txt

.\.venv\Scripts\python.exe scripts/prepare_languages.py --input "$survey"

.\.venv\Scripts\python.exe scripts/prepare_pathways.py --input "$survey" --all-sources
```

These commands overwrite the two aggregate CSV outputs.

With the same cleaned input dataset, the expected results are:

- 42 language metric records.
- 1,722 ordered source-target pathway records.
- 27,079 eligible distinct respondents.

As one verification example, the JavaScript-to-Go pathway contains 3,348 out of 17,896 eligible JavaScript users (18.71%).

### Original Data Preparation

The original survey CSV is available from the [Stack Overflow Developer Survey 2025](https://survey.stackoverflow.co/2025/).

The cleaned respondent-level dataset used in this project was prepared during my earlier FA550 A3 assignment. The capstone processing scripts require that cleaned CSV as input.

To reproduce the complete pipeline, the earlier cleaning steps must be applied to the downloaded raw survey before running the two capstone scripts. Those earlier steps are not currently included in this repository, so exact raw-to-clean reproduction is not yet supported.

The capstone scripts filter valid respondent IDs and complete language responses, split semicolon-separated language selections, combine repeated IDs, and calculate the aggregate metrics.

## 9. Deployment

The application is deployed on **Vercel** using one project with two services:

- A React/Vite frontend.
- A Python/FastAPI backend.

Both services share one public domain.

The production deployment uses:

- `vercel.json` for service configuration and routing.
- `requirements.txt` for backend dependency discovery.
- `.vercelignore` to exclude unnecessary deployment files.

The backend reads the two processed CSV datasets included with the deployment.

No external database or paid hosting service is required for the current application.

The production application was deployed successfully and manually tested for language selection, chart connections, sorting, filtering, and navigation.

**Live Website:** https://engineering-learning-planner.vercel.app/

## 10. Validation

I performed several checks during development.

**Data verification**

- Independently checked selected results against the original cleaned survey dataset.
- Confirmed the eligible respondent count.
- Verified the JavaScript-to-Go pathway calculation.
- Used Codex to independently reproduce all 42 language records and 1,722 pathway records.

**Application verification**

- Tested connected language selection.
- Tested Python, JavaScript, C++, and C#.
- Tested Top 5, 10, and 15 controls.
- Tested both ranking methods.
- Verified that selected-target information updated correctly.
- Checked small-sample warning behavior with simulated respondent groups.
- Confirmed the production frontend build completed.
- Manually tested the deployed website.

The Vercel deployment demonstrates that the application runs in a hosted environment. A separate fresh-clone installation test has not been documented.

## 11. Limitations

This project has several important limitations:

1. **Survey representation:** The Stack Overflow Developer Survey is voluntary and may not represent the full developer population.
2. **Reported interest versus learning plans:** Wanting to work with a language does not prove that a respondent intends to learn it, has never tried it, or has a verified skill gap.
3. **Group size and comparison:** Some source-language groups are smaller than others. Source-language groups are also included in the overall survey comparison, so the populations overlap.

The application is intended for exploratory analysis, not causal inference, statistical significance claims, or definitive organizational training decisions.

## 12. Supporting Documentation

| Document | Description |
|---|---|
| [Capstone Report](docs/jainmahima_capstone_report.md) | Research question, data preparation, design decisions, findings, and limitations |
| [Data Dictionary](docs/data_dictionary.md) | Dataset fields, eligibility rules, and calculation definitions |
| [AI Prompt Record](docs/prompts.md) | Selected AI prompts used during development |
| [AMR Decision Log](decisions.md) | AI-assisted decisions, modifications, and verification |

These documents provide additional evidence for the analysis and development process.

## 13. AI Assistance and Oversight

I used ChatGPT and OpenAI Codex during the development process for planning, implementation support, debugging, testing, and design feedback.

I made the main project decisions, reviewed suggested changes, and independently verified selected data calculations and application interactions.

The capstone AMR log documents important AI-assisted decisions, including modifications to the initial design, data-processing choices, testing, and deployment.

## 14. Data Source and Project Repository

**Data Source:** [Stack Overflow Developer Survey 2025](https://survey.stackoverflow.co/2025/)

**Repository:** https://github.com/github-mahima/engineering-learning-planner

**Live Application:** https://engineering-learning-planner.vercel.app/

**Developed for:** FA550 — Data Visualization Application, Stevens Institute of Technology.