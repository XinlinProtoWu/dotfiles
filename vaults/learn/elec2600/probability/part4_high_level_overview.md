# Part IV — Stochastic Processes: High-Level Overview

> A "cheat sheet" for the *ideas*. Derivations and drill come from the homework.
> Part 4 = Lectures 21–24 (slides 1–103 of `Part4.pdf`).

---

## The one-sentence version of the whole part

A **random process** is just a random variable whose value is a *whole function of time*.
Everything else in Part 4 is about describing **how samples of that function at different
times are related**, and about a few **famous examples** (Bernoulli, binomial counting,
Poisson, Gaussian/Wiener).

---

## Lecture 21 — What is a random process?

**Definition.** A random (stochastic) process $X(t, \xi)$ assigns to each outcome $\xi$ of the
sample space a *time function*.

- **Discrete time**: index set is countable — write $X_n$ or $X(n)$.
- **Continuous time**: index set is an interval — write $X(t)$.

**The key trick: one symbol, four meanings.** Hold $t$ fixed or let it vary; hold $\xi$ fixed
or let it vary:

| Fix… | You get… |
|---|---|
| both $t$ and $\xi$ | a plain number |
| $\xi$ fixed | a **realization / sample path / sample function** (one waveform) |
| $t$ fixed | a **random variable** |
| nothing | the **ensemble** (the whole family of waveforms) |

> Intuition (from the slides): 100 songs on a phone. Pick one at random ($\xi$), play it.
> The sound-pressure waveform $X(t,\xi)$ is a random process. One $\xi$ = one song = one
> realization. One $t$ = the volume at that instant across all possible songs = an RV.

**Examples to recognize:**

- **Random binary sequence** — $\xi$ uniform on $[0,1]$, $X_n$ = the $n$-th bit of $\xi$'s
  binary expansion. This *is* a Bernoulli process with $p=1/2$.
- **Random amplitude sinusoid** — $X(t,\xi)=\xi\cos(2\pi t)$, $\xi\in[-1,1]$. All realizations
  are cosines scaled up/down.
- **Random phase sinusoid** — $X(t,\xi)=\cos(2\pi t+\xi)$, $\xi\in[-\pi,\pi]$. All realizations
  are phase-shifted cosines.
- **QAM** — modulates both amplitude and phase.

**Events.** An event about a process is translated back to the *original sample space*. E.g. for
the binary sequence, $P[X_1=0, X_2=1]$ = probability $\xi$ lands in a certain interval. The
general fact: any sequence of $k$ bits corresponds to an interval of length $2^{-k}$.

### Specifying a process: joint distributions of time samples

You can't describe a process with a single pdf. You describe it by giving **all finite-order
distributions**: for any times $t_1,\dots,t_n$, the joint distribution of
$(X_{t_1},\dots,X_{t_n})$.

- 1st-order: $F_{X(t)}(x) = P[X(t)\le x]$ — distribution at one instant.
- 2nd-order: $F_{X(t_1),X(t_2)}(x_1,x_2)$ — how two instants are jointly distributed.
- $n$-th order: joint distribution of $n$ samples.
- Densities are derivatives; for discrete-valued processes use the joint pmf instead.

### I.I.D. processes

A discrete-time process is **i.i.d.** if *any finite collection of samples* is independent and
identically distributed. Equivalently, there is one marginal $F$ such that

$$F_{X_1,\dots,X_k}(x_1,\dots,x_k) = \prod_{i=1}^{k} F(x_i).$$

That $\prod$ is just "the product" — multiply $F(x_1)F(x_2)\cdots F(x_k)$ together.
**An i.i.d. process is fully specified by a single marginal.**

**Two canonical i.i.d. processes:**

- **Bernoulli process** — each $X_n\in\{0,1\}$ with $P[1]=p$. Infinite independent coin flips.
  For $p=1/2$, any specific $k$-bit pattern has probability $2^{-k}$.
- **White Gaussian noise** — each $X_n \sim \mathcal N(0,\sigma^2)$, independent. The joint pdf
  of $k$ samples is the product of the marginal Gaussian pdfs (a multivariate Gaussian with
  diagonal covariance $\sigma^2 I$).

---

## Lecture 22 — Sum processes, i.s.i. processes, Poisson

### Sum processes

A **sum process** adds up an i.i.d. sequence:

$$S_n = \sum_{i=1}^n X_i, \qquad S_0 = 0.$$

- Recursion: $S_n = S_{n-1} + X_n$ (a unit delay in the feedback loop).
- Think **random walk**: $S_n$ = current position, $X_n$ = last step.

**Binomial counting process** — $X_n$ is Bernoulli($p$), so $S_n$ = number of 1's in the first
$n$ trials. Then $S_n \sim \text{Binomial}(n,p)$.

**1-D random walk** — steps are $+1/-1$ (from Bernoulli $I_n$ via $D_n = 2I_n-1$). Then
$S_n = 2k-n$ where $k$ = number of $+1$ steps.

### I.S.I. processes (independent, stationary increments)

An **increment** is a difference $X(t_2)-X(t_1)$.

- **Independent increments**: non-overlapping increments are independent RVs.
- **Stationary increments**: an increment's distribution depends only on the *length* of the
  interval, not where it starts.

**Key theorem:** every sum process is i.s.i. (overlapping increments share $X$'s; non-overlapping
ones don't, hence independence; and an increment of length $h$ is always a sum of $h$ i.i.d.
terms, hence stationary). Converse: any discrete-time i.s.i. process *is* a sum process.

**How to use i.s.i. to compute joint probabilities** — convert a joint event into one sample
plus a shifted increment:

$$P[S_m=j,\ S_n=k] = P[S_m=j]\, P[S_{n-m}=k-j] \qquad (n>m).$$

This factorizes any joint pmf/pdf of an i.s.i. process into first-order pieces. So **an i.s.i.
process is fully specified by its first-order distribution** (plus the statement "it is i.s.i.").

### The Poisson process

**Construction:** split time into $m$ tiny sub-intervals, flip a coin with $p=\lambda/m$ in each,
step forward on heads, let $m\to\infty$. By the Poisson theorem you get the **Poisson counting
process** $N(t)$:

$$P[N(t)=k] = \frac{(\lambda t)^k}{k!} e^{-\lambda t}.$$

$N(t)$ = number of events up to time $t$; $\lambda$ = average rate of events per unit time.
Applications: customer arrivals, component breakdowns, requests to a server.

**You must know these Poisson facts:**

- $N(t)$ is a continuous-time, non-negative integer-valued i.s.i. process.
- **Inter-arrival times are i.i.d. exponential($\lambda$)** — the time between events, and the
  time to the *first* event, have cdf $F_T(t) = 1 - e^{-\lambda t}$.
- Time to the $m$-th event is **$m$-Erlang** (sum of $m$ exponentials).
- Given exactly $n$ events in $[0,t]$, their arrival times are **independent uniforms** on
  $[0,t]$ — this is what "events occur at random" means.
- Joint pmf: $P[N(t_1)=k,\ N(t_2)=n] = P[N(t_1)=k]\,P[N(t_2-t_1)=n-k]$ for $t_2>t_1$.

---

## Lecture 23 — Mean, autocorrelation, covariance

A process changes with time, so its summary statistics are **functions of time** (or of two
times).

### Mean and variance functions

$$m_X(t) = E[X(t)], \qquad \operatorname{Var}[X(t)] = E\big[(X(t)-m_X(t))^2\big].$$

- For the random-amplitude and random-phase sinusoids, $m_X(t)=0$ (the randomness averages out),
  and the variance is a periodic function (constant $1/2$ for the phase sinusoid).
- **i.i.d. process:** mean and variance are *constant* ($m$ and $\sigma^2$) — same marginal at
  every $n$.
- **i.s.i. (sum) process:** they grow *linearly*: $m_S(n)=n\mu$, $\operatorname{Var}[S_n]=n\sigma^2$.

### Autocorrelation and covariance (two-time quantities)

$$R_X(t_1,t_2) = E[X(t_1)X(t_2)],$$
$$C_X(t_1,t_2) = \operatorname{Cov}(X(t_1),X(t_2)) = R_X(t_1,t_2) - m_X(t_1)m_X(t_2).$$

- $R_X$ measures **how much the process at two times "goes together"** (self-similarity across
  time).
- $C_X$ is the same thing after removing the mean; $\operatorname{Var}[X(t)] = C_X(t,t)$.
- Correlation coefficient $\rho_X(t_1,t_2) = \dfrac{C_X(t_1,t_2)}{\sqrt{C_X(t_1,t_1)\,C_X(t_2,t_2)}}$.

**These are the quantities to memorize:**

| Process | Covariance / autocorrelation |
|---|---|
| i.i.d. | $C_X(m,n) = \sigma^2\,\delta(m-n)$ (a delta: zero unless $m=n$) |
| i.i.d. | $R_X(m,n) = \sigma^2\,\delta(m-n) + \mu^2$ |
| i.s.i. / sum | $C_S(m,n) = \sigma^2 \min(m,n)$ |
| Binomial counting | $m_S(n)=np$, $\operatorname{Var}=np(1-p)$, $C_S = p(1-p)\min(n_1,n_2)$ |
| Poisson counting | $m_N(t)=\lambda t$, $\operatorname{Var}=\lambda t$, $C_N=\lambda\min(t_1,t_2)$ |

**Why $\min$?** $S_{25}$ and $S_{50}$ share the first 25 steps; steps 26–50 are independent of
steps 1–25, so $\operatorname{Cov}(S_{25},S_{50}) = \operatorname{Var}(S_{25}) = 25\sigma^2$.
The covariance is the variance of the *shared history* — hence $\min(m,n)$.

### Gaussian processes and the Wiener process

A process is **Gaussian** if *every* finite set of samples is jointly Gaussian. Its joint pdf is
completely determined by the mean vector and covariance matrix $C$:

$$f(\mathbf x) = \frac{1}{(2\pi)^{k/2}|C|^{1/2}} \exp\!\Big(-\tfrac12 (\mathbf x-\mathbf m)^T C^{-1}(\mathbf x-\mathbf m)\Big).$$

**Consequence:** a Gaussian process is fully specified by $m_X(t)$ and $C_X(t_1,t_2)$ — nothing
else.

**Wiener process** $W(t)$: continuous-time Gaussian i.s.i. process with
$m_W(t)=0$ and $C_W(t_1,t_2)=\sigma^2\min(t_1,t_2)$. Models Brownian motion, stock prices.
(Note: Wiener and Poisson share the *same* covariance function but look completely different —
proof that covariance alone doesn't pin down a process unless it's Gaussian.)

---

## Lecture 24 — Stationarity and WSS

### Stationary (strict-sense)

A process is **stationary** if the joint distribution of any set of samples is unchanged when
you shift all times by the same amount $\Delta$ — i.e. **time-invariant statistics**.

$$F_{X(t_1),\dots,X(t_k)} = F_{X(t_1+\Delta),\dots,X(t_k+\Delta)}.$$

- i.i.d. processes are stationary (every sample has the same marginal and samples are independent).
- Sum processes are **not** stationary (mean and variance grow with $n$).
- A stationary process has constant mean and variance.

### Wide-sense stationary (WSS)

Checking full stationarity is hard, so we settle for the two things we can usually compute:

> $X(t)$ is **WSS** iff
> (1) $m_X(t) = m$ (constant), and
> (2) $R_X(t_1,t_2)$ (equivalently $C_X$) depends only on $\tau = t_1 - t_2$.

Write $R_X(\tau)$ (a function of *one* variable, the lag).

- **Every stationary process is WSS. The converse is false** (the "interleaved" example: even/odd
  samples come from different distributions, so not stationary, yet mean is 0 and covariance is
  still a delta, so WSS).
- For **Gaussian** processes, WSS $\implies$ stationary (joint Gaussians are determined by
  mean+covariance).

### Properties of $R_X(\tau)$ (WSS)

- $R_X(0) = E[X(t)^2]$ — the **average power**.
- $R_X(\tau)$ is even: $R_X(-\tau)=R_X(\tau)$.
- $|R_X(\tau)| \le R_X(0)$ — max at the origin.
- **The slower $R_X(\tau)$ decays, the smoother/slower the realizations** (small $R$ decay =
  rapidly changing process; constant $R$ = a process that barely changes, e.g. $X_n=x$ for all
  $n$).

### Extra examples to be aware of

- **Random telegraph signal:** $\pm1$ value, flips at Poisson-event times; mean 0, and
  $R_X(\tau) = e^{-2\lambda|\tau|}$.
- **Shot noise:** sum of current pulses $h(t-S_i)$ triggered by Poisson arrivals; its mean is
  $\lambda\int_0^t h(u)\,du$ (found by conditioning on $N(t)$ and using uniform arrival times).
- **Multiple processes:** cross-correlation $R_{XY}(t_1,t_2)=E[X(t_1)Y(t_2)]$ and
  cross-covariance $C_{XY}=R_{XY}-m_X m_Y$; independent $\Rightarrow$ uncorrelated
  ($C_{XY}=0$). Example: $Y=X+N$ (signal + noise).

---

## The big picture (how it all fits)

1. **Describe** a process → all finite-order distributions (L21).
2. **Simplify** using structure → i.i.d. (one marginal) and i.s.i. (one marginal + increments) (L21–22).
3. **Summarize** with two-time statistics → mean, autocorrelation, covariance (L23).
4. **Special case** → Gaussian processes are fully determined by those two statistics (L23).
5. **Time-invariance** → stationary / WSS, where autocorrelation depends only on the lag (L24).
6. **Flagship examples** → Bernoulli, binomial counting, Poisson (and its exponential/Erlang/uniform
   arrival-time properties), Wiener, Gaussian noise.

---

## Will homework 4 alone be "sufficient" to learn all of this?

**Mostly yes for the core, but not 100% — here's the honest accounting.**

Homework 4 directly drills these slides:

- **Q1** — Central Limit Theorem (this is Lecture 20 material, but it's a prerequisite tool).
- **Q2** — Poisson process: $P[N(t)=k]$, independent+stationary increments, exponential
  inter-arrival times (first/second bus) → solid coverage of **Lecture 22's Poisson section**.
- **Q3** — Sum processes / binomial counting / random walk: mean, variance, covariance
  $\min(\cdot,\cdot)$, joint/conditional probabilities → solid coverage of **Lecture 22's sum/i.s.i.
  section** and **Lecture 23's covariance-of-i.s.i.**.
- **Q4** — Mean, autocorrelation, covariance of a *filtered* process $Y_i = X_i - \tfrac12 X_{i-1}$,
  plus Gaussian joint pdf from a covariance matrix → solid coverage of **Lecture 23** and the
  **Gaussian + WSS** machinery of **Lecture 24**.

**What homework 4 will *not* force you to internalize** (still on the slides, could show up on an
exam):

- The *definition/interpretations* of a random process, realization vs. random variable vs.
  number (L21) — conceptual, easy to forget without deliberate review.
- Random amplitude / random phase sinusoids and their exact first-order pdfs, mean, variance,
  autocorrelation derivations (L21–23 examples).
- The **Wiener process** and its $\sigma^2\min(t_1,t_2)$ covariance (L23) — only tangentially
  tested via Q4.
- **Strict stationarity vs. WSS** distinction, and the "WSS but not stationary" interleaved
  counterexample (L24).
- Random telegraph signal, shot noise, multiple-process cross-covariance (L24) — not tested.
- White Gaussian noise / Bernoulli process formal definitions (L21).

**Recommendation:** use this file as your map, then do HW4 for the procedural mastery. For the
gaps above, spend ~30 minutes re-reading the specific slide ranges: L21 (slides 2–22), the
Wiener process (slides 64–66, 96–99), the stationarity vs WSS slides (70–83), and the tail-end
examples (88–103). That combination — HW4 for technique + a skim of the untested examples — will
cover the whole part comfortably.
