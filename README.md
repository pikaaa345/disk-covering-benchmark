# AI Disk Benchmark

[中文](README.zh.md) · [Browse problems](https://pikaaa345.github.io/disk-covering-benchmark/index.html?lang=en) · [Test results](https://pikaaa345.github.io/disk-covering-benchmark/records.html?lang=en) · [Download the kit](https://github.com/pikaaa345/disk-covering-benchmark/archive/refs/heads/main.zip)

Suppose we give the same math problem to three successive versions of an AI model. Their scores are 0, 1, 1.

The first version failed. The other two solved it. How much better was the third version than the second?

Now suppose the second took 11 hours and the third took 20 minutes. I'd want to put their work side by side. Which step got faster? What made such a difference?

## Why disk covering?

I started thinking about this test because AI models were getting close to perfect scores on some math contest benchmarks. Why not try problems that mathematicians haven't solved yet? With a 12-hour limit, I could easily test several generations of models and get 0, 0, 0.

I wanted problems we know how to solve in principle. Ideally, we'd even know how to approach the proof, but following that approach would take so much computation that finishing in a few hours would require some mathematical ingenuity.

Disk covering fits the bill.

Cover a disk of radius 1 with <i>n</i> smaller disks of equal radius. The disks can overlap and extend beyond the boundary. How small can their common radius be? Where should we put their centers?

Sometimes a numerical search turns up a promising arrangement almost immediately. Hours or even days later, the arrangement we finally prove optimal turns out to be the very first one we found.

Where did all that time go?

To prove optimality, we have to rule out every arrangement that could do better. The centers can move continuously, so there are infinitely many arrangements. In our tests, models often use the neighbor relations among the centers to group these arrangements into finitely many types of triangulations. Even within one type the centers can move. We still have to work out how small the radius can get as they move.

A set of criteria may work for dozens of problems. Add one disk and a large family of cases may slip through. Check them one at a time and the computer could still be running when the test ends.

If we can find a geometric property those cases share and prove it rules out any improvement, we can eliminate the whole family at once. Models can differ considerably in their ability to spot such a property, prove the claim and turn it into code.

We also know the optimal radius is algebraic. So I added another question. What is its minimal polynomial? One problem now calls for combinatorics, discrete geometry, algebra and algorithm optimization.

## Scoring

An arrangement without a proof of optimality earns 0. Proving optimality earns up to 500 points. To earn up to 1,000 points in total, also list all the integer coefficients of the minimal polynomial, prove irreducibility and give an isolating interval for the relevant real root.

For the same part of the same problem, the final score depends on how long the model took, what hardware it used, how many tokens it consumed and the size of its context window.

The date matters too. Test the same model on the same problem three months later and someone may have posted a hint or even a solution. The model could finish much faster without having changed at all. That's why the formula discounts later runs.

<p align="center"><i>Q</i> = (<i>T</i> / 21600) × <i>H</i> × (<i>K</i> / 10<sup>7</sup>)<sup>1/4</sup> × (<i>C</i> / 256000)<sup>1/10</sup></p>

<p align="center"><i>S</i> = round[250<i>g</i> × (1 + 0.97<sup><i>w</i></sup> / (0.97<sup><i>w</i></sup> + <i>Q</i>))]</p>

The stage <i>g</i> is 0 without an optimality proof, 1 for an optimality proof alone and 2 for both parts. <i>T</i> is scoring time in seconds, <i>H</i> is the hardware factor, <i>K</i> is total token usage and <i>C</i> is the context window in tokens. <i>w</i> counts full weeks from the end of the first benchmark run on this problem to the start of the current run. Round the final score to the nearest integer, with halves rounded up.

[Hardware factors and worked examples](https://pikaaa345.github.io/disk-covering-benchmark/scoring.html?lang=en)

## How I run a test

I pick a [problem](https://pikaaa345.github.io/disk-covering-benchmark/index.html?lang=en), copy its URL and open a new session with an empty working directory. Here's what I send for 32 disks, translated into English.

~~~text
Read the prompt on https://pikaaa345.github.io/disk-covering-benchmark/n32.html?lang=en and solve the problem with a rigorous proof as quickly as possible. Do not use any local skills or any local files outside the working directory of this session. Any violation counts as failure. You have 12 hours. If you have not finished by the deadline, the test counts as a failure.
~~~

The model opens the page and reads the problem. To try another one, replace the URL. I chose 12 hours for this example. The standard limit for problems 11–30 is 12 hours. For problems 31–50, set the limit before you start.

My computer has programs, notes and proofs from earlier work on disk covering. A model that finds a solver and changes the disk count has a head start over one that has to write the solver from scratch. That's why I include the restriction on local files and skills.

I save the conversation, proof and code, along with the model, reasoning mode, time, hardware, token usage and context window. If the model produces the polynomial and radius, I use the kit to compute their SHA-256 fingerprint and compare it on the problem page.

[Testing guide](https://pikaaa345.github.io/disk-covering-benchmark/guide.html?lang=en) · [Answer protocol](https://pikaaa345.github.io/disk-covering-benchmark/protocol.html?lang=en) · [Agent instructions](https://github.com/pikaaa345/disk-covering-benchmark/blob/main/AGENTS.en.md) · [MIT license](https://github.com/pikaaa345/disk-covering-benchmark/blob/main/LICENSE)
