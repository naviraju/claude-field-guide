---
name: csv-profile
description: Profile an authorized local CSV for missing values, duplicates and basic data quality.
---

# Csv Profile

Inspect before interpreting.

## Process

1. Identify headers, delimiter, row count and likely field types without modifying the file.
2. Summarize missing, malformed and duplicate records; distinguish blank from zero.
3. Check plausible ranges and units only where definitions are provided.
4. Report observations and ambiguities, not unsupported causal conclusions.

## Output

A data-quality summary with counts, units where known and suggested next checks. Do not upload records to outside services.
