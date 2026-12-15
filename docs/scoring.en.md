# Model scores and timing

**What did the run establish?** No valid optimal covering earns 0. An optimal covering alone earns up to 500. Proving the minimal polynomial as well earns up to 1000. Untested problems have no score. Self-reported scores remain conditional until review. A matching fingerprint checks answer data only.

## Timing

Each complete week from the end of the first benchmark for this problem to the start of this run multiplies scoring speed by 0.97. Count full seven-day periods in UTC, including failed first tests. If the first finish time is uncertain, use the greatest supported number of whole weeks for one conservative score. Both November 19 runs for n = 15 use three weeks.

T is active time in seconds to joint completion or to the first valid covering if only that stage was completed. If the latter time is unknown, use the full run budget. Progress updates cannot establish completion times. The standard limit for n ≤ 30 is 12 hours or a shorter agreed budget, inclusive. Count only stages completed by the deadline. Historical extended runs retain their stated budgets. For n > 30 use the agreed limit.

## Calculation

Set g to 0 for no valid covering, 1 for covering alone and 2 for both stages. Let w be full weeks, K total task tokens and C context window size in tokens.

`H = sqrt(relative CPU performance) × (available RAM GiB / 32)^0.25 × memory factor × drive factor`

`Q = (T / 21600) × H × (K / 10000000)^0.25 × (C / 256000)^0.10`

`Score = ROUND_HALF_UP(250 × g × (1 + 1 / (1 + Q / 0.97^w)))`

Round once at the end. For six hours, H = 1, ten million tokens and a 256000-token window in week zero, both stages earn 750 and covering alone earns 375. After three complete weeks the same joint result earns 739.

- Full processors use frozen relative PassMark CPU Mark values with AMD Ryzen 9 8945HX set to 1. DDR3, DDR4 and DDR5 factors are 0.94, 0.97 and 1. HDD and SSD factors are 0.99 and 1. Capacity is recorded only.
- Count input plus output over the whole task. Cached and reasoning subsets count once. Tokenizers differ, so comparisons use native counts. Use exact context values when available. A historical label of 256K alone means 256000. Model and reasoning effort or mode identify a run. Mode has no extra penalty.
- Specialized algorithms retain separate historical scores. Runs vary in starting material and evidence quality. There is no combined ranking.

## Agent scoring

In the downloaded package run `python -B tools/score.py --receipt receipt.json` or use `--batch-dir runs` with a receipt.json in each subdirectory. Use `--example` for a synthetic receipt and `--list-cpu` for the device table. Unknown processors, CPU quotas or missing baselines require review. Exit code 2 flags input or assumptions for review. Preserve original evidence.

[Download kit](https://github.com/pikaaa345/disk-covering-benchmark/archive/refs/heads/main.zip) · [Scorer](../tools/score.py) · `diskcover-speed-20261214.2`
