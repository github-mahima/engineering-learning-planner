# Engineering Learning Planner

An FA550 project for exploring potential learning topics with engineering teams. Two connected charts show which languages developers reported using and which they wanted to work with in the 2025 Stack Overflow Developer Survey.

**The two aggregate CSVs are included.** You can run the application without the original survey responses, pandas, or a database.

## Run locally

Use Python 3.12 and Node.js 24 with npm. The development environment used Python 3.12.10, Node.js 24.14.0 and npm 11.9.0. The commands below use PowerShell. Start both terminals in the repository root.

### 1. Start FastAPI

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

Leave this terminal running. Check [API health](http://127.0.0.1:8000/api/health) or open the [interactive API documentation](http://127.0.0.1:8000/docs). The backend requirements are unpinned. The versions observed during project preparation were FastAPI 0.129.0, Uvicorn 0.41.0 and Pydantic 2.12.5.

### 2. Start the frontend

In the second terminal, install the locked frontend dependencies and start Vite.

```powershell
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite, usually [localhost:5173](http://localhost:5173). On later runs, skip environment creation and installation. Restart Uvicorn and Vite in their respective terminals. Press Ctrl+C in each terminal to stop.

On macOS or Linux, use `python3 -m venv .venv` and replace `.\.venv\Scripts\python.exe` with `.venv/bin/python`.

## Architecture

React and Recharts render the charts in `frontend/src/`. Vite proxies development requests under `/api` to FastAPI at `http://127.0.0.1:8000`. The backend in `backend/app/main.py` reads the aggregate files directly. The processing scripts run separately.

| Endpoint | Response | Input |
| --- | --- | --- |
| `GET /api/health` | Service status | None |
| `GET /api/languages` | Usage and interest metrics for 42 language categories | `data/language_metrics.csv` |
| `GET /api/pathways?source=JavaScript` | Target languages for one source, drawn from 1,722 ordered pairs | `data/all_language_pathways.csv` |

The pathways endpoint defaults to JavaScript and matches exact source names. URL-encode special characters, for example `C%2B%2B` for C++. The frontend waits for a source selection before requesting pathways.

## Reading the charts

The source is the [2025 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025/). The analysis includes **27,079 distinct respondents** who answered both language questions and had a response ID.

- **Language Landscape.** Each point shows the percentage of eligible respondents who reported working with a language on the horizontal axis and the percentage who wanted to work with it on the vertical axis. A person can count in both groups. Select a point or use the dropdown to see its counts and update the second chart.
- **Learning Pathways.** For a selected source language, the denominator is everyone who reported using it and met the eligibility criteria. The numerator counts those users who wanted to work with a target language and did not list that target among languages they had worked with. The source language cannot be its own target.
- **Overall comparison.** Apply the same target condition to all eligible respondents, including the selected source group. The percentage-point difference is the source percentage minus the overall percentage. A negative value means the share was lower in the source group.
- **Display controls.** The chart excludes zero-count pathways and ranks the rest by interest or signed percentage-point difference before displaying the top 5, 10 or 15. Select a target to inspect both counts and denominators. Groups with fewer than 30 eligible users carry a small-sample warning.

These self-reports describe interests. Omitting a language does not establish that someone has never used it. The comparisons cannot establish learning plans, ease of transition, future adoption, employer demand, salary outcomes, statistical significance or causation.

## Regenerate the aggregates (optional)

Regeneration requires the separately prepared, respondent-level `stack_overflow_clean.csv` from the A3 cleaning step. This repository does not include that file or reproduce the earlier cleaning step. Keep the file outside the repository. A raw survey download may produce different results.

The scripts read `ResponseId`, `LanguageHaveWorkedWith` and `LanguageWantToWorkWith`. They split semicolon-separated selections into sets, discard incomplete responses and merge complete answers with the same ID. Percentages are rounded to two decimal places.

From the repository root, use the virtual environment above and replace the example input path with your cleaned CSV path. **These commands overwrite the two aggregate outputs.** The input is read only.

```powershell
$survey = '..\survey-data\stack_overflow_clean.csv'
.\.venv\Scripts\python.exe -m pip install -r scripts/requirements.txt
.\.venv\Scripts\python.exe scripts/prepare_languages.py --input "$survey"
.\.venv\Scripts\python.exe scripts/prepare_pathways.py --input "$survey" --all-sources
```

Use `--all-sources` to rebuild the file the API reads. Single-source mode writes a separate intermediate CSV. With the same cleaned input, check for 42 language rows and 1,722 pathway rows. For example, the JavaScript-to-Go record should show 3,348 of 17,896 eligible JavaScript users (18.71%).
