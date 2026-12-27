---
name: stat_dataset_to_analysis
description: Find the right Swiss statistical dataset and compute an actual number from it. Triggers on quantitative asks ("wie viele", "Lohn", "Erwerbsquote", "Gender Pay Gap", "Bevölkerung Kanton").
tools:
  - stat_discover_datasets
  - stat_list_tables
  - stat_get_schema
  - stat_run_sql
---

# Statistical Dataset to Analysis

Two-tier workflow: discover the right dataset (semantic) → compute the answer (SQL).

## Workflow

1. `stat_discover_datasets { query, top_k: 5 }` — find candidate datasets across Eurostat / OECD / BFS / PxWeb / LSE / SAKE. Each hit includes `schema_mapping` + `sql_template`.
2. Pick the dataset with highest confidence AND matching `has_ch_data` / `has_sex` / `metric_type` for the question.
3. `stat_get_schema { table_id }` — fetch column list, types, and value ranges (year range, canton codes, ISCO/NOGA codes).
4. Adapt the returned `sql_template` to the specific question.
5. `stat_run_sql { sql, limit }` — execute; result is a row array.
6. Report the answer with:
   - The computed number
   - The dataset ID and source (Eurostat / BFS / ...)
   - The exact SQL used (for reproducibility)

## Constraints

- Use the returned table identifiers and query templates. If none are available, report the limitation.
- Check units, population, weights and time coverage before combining rows. Avoid averaging published percentages or medians.
- Select only relevant columns and bound the result size.
- State missing periods or geographic coverage explicitly. Never extrapolate missing observations.
