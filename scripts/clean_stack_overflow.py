"""Rebuild the respondent-level 2025 Stack Overflow survey for the planner."""

import argparse
from pathlib import Path

import pandas as pd

DATA = Path(__file__).resolve().parents[1] / "data"


def clean_survey(path):
    # Survey-only steps from FA550 jainmahima_A3/pipeline/build_pipeline.py.
    so = pd.read_csv(path, low_memory=False)
    so_cols = [
        "ResponseId", "MainBranch", "Age", "EdLevel", "Employment", "DevType",
        "OrgSize", "RemoteWork", "WorkExp", "YearsCode", "Country",
        "ConvertedCompYearly", "JobSat",
        "LanguageHaveWorkedWith", "LanguageWantToWorkWith"
    ]
    so_clean = so[so_cols].copy()

    for col in so_clean.select_dtypes(include=["object", "str"]).columns:
        so_clean[col] = so_clean[col].str.strip()

    country_to_iso = {
        "United States of America": "US", "Germany": "DE", "India": "IN",
        "United Kingdom of Great Britain and Northern Ireland": "GB",
        "France": "FR", "Canada": "CA", "Ukraine": "UA", "Poland": "PL",
        "Netherlands": "NL", "Italy": "IT", "Brazil": "BR", "Australia": "AU",
        "Spain": "ES", "Sweden": "SE", "Switzerland": "CH",
        "Czech Republic": "CZ", "Austria": "AT", "Romania": "RO",
        "Belgium": "BE", "Denmark": "DK", "Israel": "IL", "Turkey": "TR",
        "Mexico": "MX", "Portugal": "PT", "China": "CN", "New Zealand": "NZ",
        "Finland": "FI", "South Africa": "ZA", "Greece": "GR",
        "Bulgaria": "BG", "Pakistan": "PK", "Norway": "NO", "Hungary": "HU",
        "Argentina": "AR", "Bangladesh": "BD", "Ireland": "IE",
        "Colombia": "CO", "Russian Federation": "RU", "Nigeria": "NG",
        "Japan": "JP", "Indonesia": "ID", "Serbia": "RS",
        "Iran, Islamic Republic of...": "IR", "Kenya": "KE",
        "Slovakia": "SK", "Viet Nam": "VN", "Philippines": "PH",
        "Egypt": "EG", "Chile": "CL", "Thailand": "TH", "Taiwan": "TW",
        "Croatia": "HR", "Lithuania": "LT", "Sri Lanka": "LK",
        "United Arab Emirates": "AE", "Singapore": "SG", "Nepal": "NP",
        "Malaysia": "MY", "Slovenia": "SI", "Hong Kong (S.A.R.)": "HK",
        "Estonia": "EE", "Peru": "PE", "Latvia": "LV", "Morocco": "MA",
        "Uruguay": "UY", "Algeria": "DZ", "Georgia": "GE",
        "South Korea": "KR", "Venezuela, Bolivarian Republic of...": "VE",
        "Tunisia": "TN", "Ghana": "GH", "Cyprus": "CY", "Ethiopia": "ET",
        "Republic of Korea": "KR", "Saudi Arabia": "SA", "Guatemala": "GT",
        "Jordan": "JO", "Bosnia and Herzegovina": "BA", "Kazakhstan": "KZ",
        "Uganda": "UG", "Ecuador": "EC", "Costa Rica": "CR",
        "Dominican Republic": "DO", "Belarus": "BY", "Armenia": "AM",
        "Luxembourg": "LU", "Albania": "AL", "Paraguay": "PY",
        "Republic of North Macedonia": "MK", "Lebanon": "LB", "Malta": "MT",
        "Bolivia": "BO", "Yemen": "YE", "Azerbaijan": "AZ", "Myanmar": "MM",
        "Uzbekistan": "UZ", "Montenegro": "ME", "Rwanda": "RW",
        "Zimbabwe": "ZW", "Iraq": "IQ", "Zambia": "ZM", "Cameroon": "CM",
        "Afghanistan": "AF", "Iceland": "IS", "El Salvador": "SV",
        "Madagascar": "MG", "Honduras": "HN", "Cambodia": "KH",
        "Mauritius": "MU", "Syrian Arab Republic": "SY", "Kyrgyzstan": "KG",
        "Panama": "PA", "Isle of Man": "IM", "Togo": "TG", "Maldives": "MV",
        "Moldova": "MD", "Republic of Moldova": "MD", "Côte d'Ivoire": "CI",
        "Cuba": "CU", "Trinidad and Tobago": "TT", "Bahrain": "BH",
        "Angola": "AO", "Palestine": "PS", "Namibia": "NA",
        "Democratic Republic of the Congo": "CD",
        "United Republic of Tanzania": "TZ", "Kuwait": "KW",
        "Nicaragua": "NI", "Kosovo": "XK", "Oman": "OM", "North Korea": "KP",
        "Andorra": "AD", "Qatar": "QA", "Mozambique": "MZ", "Fiji": "FJ",
        "Swaziland": "SZ", "Benin": "BJ", "Senegal": "SN",
        "Congo, Republic of the...": "CG",
        "Democratic People's Republic of Korea": "KP", "Guyana": "GY",
        "Jamaica": "JM", "Somalia": "SO", "Barbados": "BB", "Malawi": "MW",
        "Sudan": "SD", "Belize": "BZ", "Bhutan": "BT",
        "Brunei Darussalam": "BN", "Mongolia": "MN", "Papua New Guinea": "PG",
        "Saint Lucia": "LC", "Haiti": "HT", "Tajikistan": "TJ",
        "Suriname": "SR", "Botswana": "BW",
        "Micronesia, Federated States of...": "FM", "Mali": "ML",
        "Lao People's Democratic Republic": "LA", "Turkmenistan": "TM",
        "Libyan Arab Jamahiriya": "LY", "Antigua and Barbuda": "AG",
        "Sierra Leone": "SL", "Burundi": "BI", "Mauritania": "MR",
        "Timor-Leste": "TL", "Gabon": "GA", "Guinea-Bissau": "GW",
        "Gambia": "GM", "Niger": "NE", "Lesotho": "LS", "San Marino": "SM",
        "Djibouti": "DJ", "Cape Verde": "CV", "Palau": "PW", "Guinea": "GN",
    }

    so_clean["iso2_code"] = so_clean["Country"].map(country_to_iso)

    checks = {}
    checks["1_primary_rows"] = len(so_clean) >= 1000
    checks["2_primary_columns"] = len(so_clean.columns) >= 10
    checks["3_unique_response_ids"] = so_clean["ResponseId"].is_unique
    checks["8_nomadic_not_mapped"] = (
        so_clean.loc[so_clean["Country"] == "Nomadic", "iso2_code"].isna().all()
    )
    failed = [name for name, passed in checks.items() if not passed]
    if failed:
        raise ValueError(f"A3 survey checks failed: {', '.join(failed)}")
    return so_clean


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, default=DATA / "raw" / "results.csv")
    parser.add_argument("--output", type=Path, default=DATA / "stack_overflow_clean.csv")
    args = parser.parse_args()
    if args.output.exists():
        parser.error(f"Output already exists. Choose a new --output path: {args.output}")
    so_clean = clean_survey(args.input)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    so_clean.to_csv(args.output, index=False, mode="x")
    print(f"Wrote {len(so_clean):,} respondents and {len(so_clean.columns)} columns to {args.output}")


if __name__ == "__main__":
    main()
