# High-Yield "Cheap" Concepts — Quick Review

> The short list of formulas and definitions that are easy to memorize but **not** drilled
> directly by Homework 3 & 4. Combine this with the homework solutions and you're in good
> shape for a 50%+ target.

---

## PART 3 (Lectures 19–20 + loose ends)

### 1. Mean & variance of a sum (L19)
For **any** RVs $X_1,\dots,X_n$:

$$E\Big[\sum_j X_j\Big] = \sum_j E[X_j]$$

$$\operatorname{Var}\Big(\sum_j X_j\Big) = \sum_j \operatorname{Var}(X_j) + \sum_{j}\sum_{k\ne j}\operatorname{Cov}(X_j,X_k)$$

- Two RVs: $\operatorname{Var}(X+Y) = \operatorname{Var}(X)+\operatorname{Var}(Y)+2\operatorname{Cov}(X,Y)$
- If **uncorrelated**, the covariance terms drop and variances just add.

### 2. Sample mean (L19)
For $n$ independent measurements of $X$ (mean $\mu$, variance $\sigma^2$):

$$M_n = \frac1n\sum_{j=1}^n X_j, \qquad E[M_n]=\mu \ \ (\text{unbiased}), \qquad \operatorname{Var}(M_n)=\frac{\sigma^2}{n}$$

- **Big idea:** more samples → variance shrinks → estimate clusters around $\mu$.

### 3. Markov inequality (L19)
For $X \ge 0$ and any $a>0$:

$$P[X \ge a] \le \frac{E[X]}{a}$$

### 4. Chebyshev inequality (L19)
For any $X$ with mean $m$, variance $\sigma^2$, and any $a>0$:

$$P\big[|X-m| \ge a\big] \le \frac{\sigma^2}{a^2}$$

**Mnemonic:** it's just Markov applied to the squared deviation $D^2=(X-m)^2$.

### 5. Laws of Large Numbers (L19)
For i.i.d. $X_1,X_2,\dots$ with finite mean $\mu$:

- **Weak law:** $\displaystyle\lim_{n\to\infty} P\big[|M_n-\mu|<\varepsilon\big] = 1$ — "in probability".
- **Strong law:** $P\big[\lim_{n\to\infty}M_n=\mu\big] = 1$ — "almost surely".

Special case: if $I$ is the indicator of event $A$, the sample mean is the **relative frequency**
$f_A(n)$, so $f_A(n) \to P[A]$ — this closes the loop between probability axioms and observation.

### 6. Central Limit Theorem (L20)
For i.i.d. $X_i$ with mean $\mu$, variance $\sigma^2$, define $S_n=\sum X_i$ and the standardized sum

$$Z_n = \frac{S_n - n\mu}{\sigma\sqrt n}$$

$$\lim_{n\to\infty} P[Z_n < z] = \Phi(z) = \frac{1}{\sqrt{2\pi}}\int_{-\infty}^{z} e^{-x^2/2}\,dx$$

- **Equivalent statement:** $S_n \approx \mathcal N(n\mu,\ n\sigma^2)$ for large $n$ — **no assumption** on the $X_i$ distribution.
- Integer-valued discrete sum: $P[S_n=k] \approx \dfrac{1}{\sqrt{2\pi n}\sigma}\, e^{-(k-n\mu)^2/(2n\sigma^2)}$ (De Moivre–Laplace for binomials).

### 7. Q-function (L20) — needed for Gaussian tails
$Q(x)$ = tail of the standard Gaussian:

$$Q(x) = P[X > x] = \frac{1}{\sqrt{2\pi}}\int_x^{\infty} e^{-t^2/2}\,dt, \qquad X\sim\mathcal N(0,1)$$

For $Y \sim \mathcal N(m,\sigma^2)$:

$$P[Y > y] = Q\Big(\frac{y-m}{\sigma}\Big), \qquad P\big[|Y-m|<\varepsilon\big] = 1 - 2Q\Big(\frac{\varepsilon}{\sigma}\Big)$$

- Common values: $Q(1.96)\approx 0.025$, $Q(1.58)\approx 0.057$, $Q(2)\approx 0.0228$.
- In Python: `scipy.stats.norm.sf(x)`.

### 8. Correlation vs. independence (L15)
$$\rho = \frac{\operatorname{Cov}(X,Y)}{\sqrt{\operatorname{Var}(X)\operatorname{Var}(Y)}}$$

- $\rho=0$ means **uncorrelated**.
- **Independent $\Rightarrow$ uncorrelated. Uncorrelated $\not\Rightarrow$ independent** (the
  slides' "uncorrelated but dependent" example proves the converse is false).
- For **jointly Gaussian** RVs, uncorrelated $\Leftrightarrow$ independent (this is special!).

---

## PART 4 (Lectures 21–24) — definitions & one-line facts

### 9. Random process — the 4 interpretations (L21)
$X(t,\xi)$ assigns a time function to each outcome $\xi$.

| What you hold fixed | What you get |
|---|---|
| both $t$ and $\xi$ | a number |
| $\xi$ only | a **realization / sample path / sample function** |
| $t$ only | a **random variable** |
| nothing | the **ensemble** of all waveforms |

- Discrete-time ($X_n$) vs. continuous-time ($X(t)$).
- Events on a process translate back to events in the original sample space.

### 10. i.i.d. process (L21)
Every finite set of samples is independent and identically distributed. One marginal $F$ suffices:

$$F_{X_1,\dots,X_k}(x_1,\dots,x_k) = \prod_{i=1}^k F(x_i)$$

- Examples: **Bernoulli process** (coin flips, $p$), **white Gaussian noise** ($\mathcal N(0,\sigma^2)$).

### 11. Increments: independent & stationary (L22)
- **Increment** = $X(t_2)-X(t_1)$.
- **Independent increments:** non-overlapping increments are independent RVs.
- **Stationary increments:** an increment's distribution depends only on interval **length**, not position.
- A **sum process** $S_n=\sum_{i=1}^n X_i$ (i.i.d. $X_i$) is **i.s.i.**, and any discrete-time i.s.i.
  process is a sum process.

### 12. Stationary vs. Wide-Sense Stationary (L24)
- **Stationary (strict):** the joint distribution of any samples is unchanged by shifting all times
  by the same $\Delta$ (time-invariant statistics).
- **WSS:** (1) mean is constant, $m_X(t)=m$; (2) $R_X(t_1,t_2)$ (and $C_X$) depends only on the lag
  $\tau = t_1 - t_2$.
- **Stationary $\Rightarrow$ WSS. WSS $\not\Rightarrow$ stationary** (the "interleaved" example).
- **If a process is Gaussian and WSS, then it is also stationary** (joint Gaussians are fixed by
  mean + covariance).

### 13. Autocorrelation properties (L24)
For a WSS process with $R_X(\tau)$, $\tau=t_1-t_2$:

- $R_X(0) = E[X(t)^2]$ = **average power**.
- $R_X(\tau)$ is **even**: $R_X(-\tau)=R_X(\tau)$.
- $|R_X(\tau)| \le R_X(0)$ — maximum at the origin.
- **Slower decay of $R_X(\tau)$ $\Leftrightarrow$ smoother/slower-changing realizations.**

### 14. The covariance "cheat table" (L23)
| Process | Covariance |
|---|---|
| i.i.d. | $C_X(m,n)=\sigma^2\,\delta(m-n)$ (zero unless $m=n$) |
| sum / i.s.i. | $C_S(m,n)=\sigma^2\min(m,n)$ |
| Binomial counting | $C_S=p(1-p)\min(n_1,n_2)$ |
| Poisson counting | $C_N(t_1,t_2)=\lambda\min(t_1,t_2)$ |
| Wiener | $C_W(t_1,t_2)=\sigma^2\min(t_1,t_2)$ |

**Why $\min$:** two samples share the earlier $\min(m,n)$ steps; the rest are independent, so the
covariance is the variance of the shared history.

### 15. Gaussian random process (L23)
All finite sets of samples are jointly Gaussian, so it is **completely specified by $m_X(t)$ and
$C_X(t_1,t_2)$**:

$$f(\mathbf x) = \frac{1}{(2\pi)^{k/2}|C|^{1/2}}\exp\!\Big(-\tfrac12(\mathbf x-\mathbf m)^T C^{-1}(\mathbf x-\mathbf m)\Big)$$

- **Wiener process:** continuous-time Gaussian i.s.i., $m_W=0$, $C_W=\sigma^2\min(t_1,t_2)$
  (Brownian motion, stock prices).

### 16. Poisson process (L22)
$$P[N(t)=k] = \frac{(\lambda t)^k}{k!} e^{-\lambda t}, \qquad E[N(t)]=\operatorname{Var}[N(t)]=\lambda t$$

- $N(t)$ = number of events up to time $t$; $\lambda$ = rate.
- **Inter-arrival times are i.i.d. exponential($\lambda$):** $F_T(t)=1-e^{-\lambda t}$.
- Time to the $m$-th event is **$m$-Erlang** (sum of $m$ exponentials).
- Given $n$ events in $[0,t]$, their arrival times are **i.i.d. uniform on $[0,t]$**.
- Joint: $P[N(t_1)=k,\ N(t_2)=n] = P[N(t_1)=k]\,P[N(t_2-t_1)=n-k]$ for $t_2>t_1$.

---

# PART 1 & 2 SURVIVAL GUIDE — the 5 things HW3/HW4 don't give you

> Everything above assumes you've done HW3/HW4. But HW1/HW2 cover Parts I–II, which is roughly
> half the course and is **not** reachable from HW3/HW4 alone. These five items are the minimum
> add-on. Everything else from Parts I–II is safe to skip at a 50% target.

### S1. Counting + conditional probability (HW1 Q2, HW1 Q3)

**Combinatorics you need — nothing more:**

$$\binom{n}{k} = \frac{n!}{k!\,(n-k)!}, \qquad P = \frac{\text{# favourable outcomes}}{\text{# total outcomes}}$$

**The three sampling patterns** (box of $R$ red, $W$ white, total $N$):

| Pattern | Probability of 2 red | Note |
|---|---|---|
| Without replacement, one box | $\dfrac{R}{N}\cdot\dfrac{R-1}{N-1}$ | second factor uses *reduced* counts |
| One from each of two boxes | $\dfrac{R_1}{N_1}\cdot\dfrac{R_2}{N_2}$ | boxes don't interact → multiply |
| One red AND one white, no order | $2\cdot\dfrac{R}{N}\cdot\dfrac{W}{N-1}$ | factor 2 = two orderings (RW, WR) |

**Skeleton for "given the draw came out red, what's the chance it was box 2?"**
Use total probability in the denominator, Bayes in the numerator:

$$P[\text{Box 2}\mid \text{red}] = \frac{P[\text{red}\mid\text{Box 2}]\,P[\text{Box 2}]}{P[\text{red}\mid\text{Box 1}]P[\text{Box 1}] + P[\text{red}\mid\text{Box 2}]P[\text{Box 2}]}$$

### S2. Bayes' theorem (HW1 Q3, HW2 Q2.6) — highest marks per minute

$$P[A\mid B] = \frac{P[B\mid A]\,P[A]}{P[B]}, \qquad P[B] = \sum_i P[B\mid A_i]\,P[A_i]$$

**Note:** §16 gives you $P[B\mid A]$ when $B$ is a Poisson count — that's why HW2 Q2.6 is a Bayes
problem *with* a Poisson likelihood. You already have half of this:

$$P[\text{Hut}\mid X=10] = \frac{P[X=10\mid\text{Hut}]\cdot 0.4}{P[X=10\mid\text{Express}]\cdot 0.6 + P[X=10\mid\text{Hut}]\cdot 0.4}$$

**Medical-test pattern (HW1 Q3):** sensitivity $= P[+\mid D]$, specificity $= P[-\mid \text{no }D]$.

- $P[\text{error}] = P[+\mid\text{no }D]\,P[\text{no }D] + P[-\mid D]\,P[D] = (1-\text{spec})\,P[\text{no }D] + (1-\text{sens})\,P[D]$
- $P[D\mid +] = \dfrac{\text{sens}\cdot P[D]}{\text{sens}\cdot P[D] + (1-\text{spec})\,(1-P[D])}$

### S3. Binomial and geometric pmfs (HW1 Q4)

| Distribution | Situation | pmf | Mean / Var |
|---|---|---|---|
| **Binomial** | # successes in $n$ trials | $\dbinom{n}{k}p^k(1-p)^{n-k}$, $k=0,\dots,n$ | $np$, $np(1-p)$ |
| **Geometric** | # trials until *first* success | $(1-p)^{k-1}p$, $k=1,2,\dots$ | $1/p$, $(1-p)/p^2$ |

**Key phrasings:**

- "at most 5 successes" → cumulative sum $\sum_{k=0}^{5}$
- "first success **on** the 3rd shot" → $(1-p)^2 p$
- "first success **on or after** the 4th" → that's the tail $= (1-p)^3$ (fail 3 times first)
- "failed **only once**, and it happened on or after the 6th" → binomial on the first 5 trials
  ($\binom{4}{4}p^4 \cdot$ ...) combined with a geometric-style tail — count positions, don't force one formula.

### S4. Function of one random variable — the cdf method (HW2 Q1.6, Q5.3–5.4)

**This is the biggest technique gap.** Two ways:

**Discrete — table method.** $Y = g(X)$: list every $x$, compute $g(x)$, then **merge duplicates**:

$$p_Y(y) = \sum_{\{x\,:\,g(x)=y\}} p_X(x)$$

Example: $Y=|X-2|$, $X\in\{0,1,2,3,4,5\}$ → $x=1$ and $x=3$ both give $Y=1$, so add their probabilities.

**Continuous — cdf method.** Never differentiate blindly; always go through $F$:

1. Write $F_Y(y) = P[Y \le y] = P[g(X) \le y]$.
2. Solve $g(X)\le y$ for $X$ — this gives a **region in $x$**, which you integrate $f_X$ over.
3. Differentiate: $f_Y(y) = \dfrac{d}{dy}F_Y(y)$.

Example (HW2 Q5): $Y = aX+b$ with $a>0$ ⇒ $F_Y(y) = P\big[X \le (y-b)/a\big] = F_X\big((y-b)/a\big)$, so

$$f_Y(y) = \frac{1}{a}\,f_X\Big(\frac{y-b}{a}\Big)$$

**Linear-combination shortcut** (also covers HW3 Q5 and HW4 Q4): if $Y=aX+b$ then

$$E[Y]=aE[X]+b, \qquad \operatorname{Var}[Y]=a^2\operatorname{Var}[X]$$

and if $Z=aX+bY$ with $\operatorname{Cov}(X,Y)=\rho\sigma_X\sigma_Y$:

$$E[Z]=aE[X]+bE[Y], \qquad \operatorname{Var}[Z]=a^2\sigma_X^2+b^2\sigma_Y^2+2ab\,\rho\sigma_X\sigma_Y$$

*(For jointly Gaussian $X,Y$, $Z$ is exactly Gaussian — this is HW3 Q5 and HW4 Q4.3.)*

### S5. Exponential: pdf, mean/variance, memorylessness (HW2 Q4)

$$f_T(t)=\lambda e^{-\lambda t},\quad t\ge 0; \qquad E[T]=\frac{1}{\lambda},\qquad \operatorname{Var}[T]=\frac{1}{\lambda^2}$$

$$F_T(t) = 1-e^{-\lambda t}, \qquad P[T>t]=e^{-\lambda t}$$

**Memorylessness** — the one-liner examiners love:

$$P[T > s+t \mid T > s] = P[T > t]$$

Interpretation: a component that has already survived $s$ weeks behaves exactly like a brand-new one.
So HW2 Q4.7 ("at least 2 more weeks, given it's been 5 weeks") is simply $e^{-2\lambda}=e^{-1}$.

**Conditional-on-a-range:** $T \mid \{T \le a\}$ has density $\dfrac{f_T(t)}{F_T(a)}$ for $t\le a$ —
normalize by the conditioning probability (same idea as HW3 Q2.5).

### What to keep vs. drop from Parts I–II

| Keep (above) | Drop (safe at 50%) |
|---|---|
| Counting + sampling patterns | De Morgan / set-algebra proofs (HW1 Q1) |
| Bayes + total probability | Negative-binomial counting (HW1 4.5) |
| Binomial, geometric | Mixture variance formula (HW2 2.5) |
| cdf method for $Y=g(X)$ | Sketching/plotting questions |
| Exponential memorylessness | "Explain briefly" justification marks |

---

## 30-second recall test (before the exam)
1. Markov: $P[X\ge a] \le$ ?
2. Chebyshev: $P[|X-m|\ge a] \le$ ?
3. Weak vs. strong LLN — which is "in probability", which is "almost surely"?
4. CLT: $Z_n =$ ? and $S_n \approx$ ?
5. $Q(x)$ = ? and $P[|Y-m|<\varepsilon]=$ ?
6. Independent vs. uncorrelated: which implies which? When are they equivalent?
7. Fixed $\xi$, varying $t$ → ? Fixed $t$, varying $\xi$ → ?
8. Stationary vs. WSS: which implies which? When is the converse true?
9. $C(m,n)$ of i.i.d. = ? of a sum/i.s.i. process = ?
10. Poisson: $P[N(t)=k]=$ ? inter-arrival distribution = ?

### Extra recall for Parts I–II (the S-list)
11. $P[\text{2 red, no replacement}]$ from $R$ red, $W$ white = ?
12. Bayes: $P[A\mid B]=$ ? and what goes in the denominator?
13. Binomial pmf = ? Geometric pmf = ? Their means?
14. Discrete $Y=g(X)$: how do you handle two $x$'s giving the same $y$?
15. Continuous $Y=g(X)$: what are the 3 steps of the cdf method?
16. Exponential: $E[T]$, $\operatorname{Var}[T]$, and $P[T>s+t\mid T>s]=$ ?
