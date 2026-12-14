import csv
from pathlib import Path

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, ValidationError

app = FastAPI()
METRICS = Path(__file__).resolve().parents[2] / "data" / "language_metrics.csv"
PATHWAYS = METRICS.with_name("all_language_pathways.csv")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/languages")
def languages():
    try:
        with METRICS.open(encoding="utf-8-sig", newline="") as source:
            rows = csv.DictReader(source, strict=True)
            metrics = [
                {
                    "language": row["language"],
                    "eligible_respondents": int(row["eligible_respondents"]),
                    "used_count": int(row["used_count"]),
                    "used_pct": float(row["used_pct"]),
                    "wanted_count": int(row["wanted_count"]),
                    "wanted_pct": float(row["wanted_pct"]),
                    "wanted_without_use_count": int(row["wanted_without_use_count"]),
                    "wanted_without_use_pct": float(row["wanted_without_use_pct"]),
                }
                for row in rows
            ]
    except FileNotFoundError as exc:
        raise HTTPException(500, "Missing data/language_metrics.csv") from exc
    except (OSError, UnicodeError, csv.Error) as exc:
        raise HTTPException(500, "Cannot read data/language_metrics.csv") from exc
    except (KeyError, TypeError, ValueError) as exc:
        raise HTTPException(500, "Invalid columns or values in language_metrics.csv") from exc

    if not metrics:
        raise HTTPException(500, "language_metrics.csv contains no data rows")
    return metrics


class Pathway(BaseModel):
    source_language: str = Field(min_length=1)
    target_language: str = Field(min_length=1)
    pathway_count: int = Field(ge=0)
    eligible_source_users: int = Field(gt=0)
    pathway_pct: float = Field(ge=0, le=100)
    overall_wanted_without_use_count: int = Field(ge=0)
    eligible_respondents: int = Field(gt=0)
    overall_wanted_without_use_pct: float = Field(ge=0, le=100)


@app.get("/api/pathways")
def pathways(source: str = "JavaScript") -> list[Pathway]:
    records = []
    try:
        with PATHWAYS.open(encoding="utf-8-sig", newline="") as file:
            rows = csv.DictReader(file, strict=True)
            for row in rows:
                if None in row:
                    raise ValueError
                record = Pathway(**row)
                if not record.source_language.strip() or not record.target_language.strip():
                    raise ValueError
                if (record.pathway_count > record.eligible_source_users
                        or record.overall_wanted_without_use_count > record.eligible_respondents
                        or record.eligible_source_users > record.eligible_respondents):
                    raise ValueError
                records.append(record)
    except FileNotFoundError as exc:
        raise HTTPException(500, "Missing data/all_language_pathways.csv") from exc
    except OSError as exc:
        raise HTTPException(500, "Cannot read data/all_language_pathways.csv") from exc
    except (csv.Error, ValidationError, ValueError) as exc:
        raise HTTPException(500, "Malformed all_language_pathways.csv: check columns and values.") from exc

    if not records:
        raise HTTPException(500, "all_language_pathways.csv contains no data rows")
    matches = [record for record in records if record.source_language == source]
    if not matches:
        raise HTTPException(400, f"Unknown source language {source!r}. Use the exact language name.")
    return matches
