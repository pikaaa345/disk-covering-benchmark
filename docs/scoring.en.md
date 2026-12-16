# Model scores and timing

**What did the run establish?** No valid optimal covering earns 0. An optimal covering alone earns up to 500. Proving the minimal polynomial as well earns up to 1000. Untested problems have no score. Self-reported scores remain conditional until review. A matching fingerprint checks answer data only.

## Timing

Each complete week from the end of the first benchmark for this problem to the start of this run multiplies scoring speed by 0.97. Count full seven-day periods in UTC, including failed first tests. If the first finish time is uncertain, use the greatest supported number of whole weeks for one conservative score. Both November 19 runs for $n=15$ use three weeks.

$T$ is active time in seconds to joint completion or to the first valid covering if only that stage was completed. If the latter time is unknown, use the full run budget. Progress updates cannot establish completion times. The standard limit for $n\le 30$ is 12 hours or a shorter agreed budget, inclusive. Count only stages completed by the deadline. Historical extended runs retain their stated budgets. For $n>30$ use the agreed limit.

## Calculation

The stage is $g=0$ without an optimal covering proof, $g=1$ for that proof alone and $g=2$ for both results.

For the hardware factor $H$, let $P$ be relative CPU performance and $M$ available memory in GiB. The factors $d$ and $s$ account for memory generation and drive type.

$$
H=\sqrt{P}\left(\frac{M}{32}\right)^{1/4} d\,s
$$

Compute $Q$ using scoring time $T$ in seconds, total task tokens $K$ and context window size $C$ in tokens.

$$
Q=\frac{T H}{21\,600}
\left(\frac{K}{10^7}\right)^{1/4}
\left(\frac{C}{256\,000}\right)^{1/10}
$$

Let $w$ be the number of full weeks since the first run ended. The final score is $S$.

$$
S=\mathrm{round}\!\left[250g\left(1+\frac{0.97^w}{0.97^w+Q}\right)\right]
$$

Round once at the end. For six hours, $H=1$, ten million tokens and a 256000-token window in week zero, both stages earn 750 and covering alone earns 375. After three complete weeks the same joint result earns 739.

- Full processors use frozen relative PassMark CPU Mark values with AMD Ryzen 9 8945HX set to 1. DDR3, DDR4 and DDR5 factors are 0.94, 0.97 and 1. HDD and SSD factors are 0.99 and 1. Capacity is recorded only.
- Count input plus output over the whole task. Cached and reasoning subsets count once. Tokenizers differ, so comparisons use native counts. Use exact context values when available. A historical label of 256K alone means 256000. Model and reasoning effort or mode identify a run. Mode has no extra penalty.
- Specialized algorithms retain separate historical scores. Runs vary in starting material and evidence quality. There is no combined ranking.

## Agent scoring

In the downloaded package run `python -B tools/score.py --receipt receipt.json` or use `--batch-dir runs` with a receipt.json in each subdirectory. Use `--example` for a synthetic receipt and `--list-cpu` for the device table. Unknown processors, CPU quotas or missing baselines require review. Exit code 2 flags input or assumptions for review. Preserve original evidence.

[Download kit](https://github.com/pikaaa345/disk-covering-benchmark/archive/refs/heads/main.zip) · [Scorer](../tools/score.py) · `diskcover-speed-20261214.2`
