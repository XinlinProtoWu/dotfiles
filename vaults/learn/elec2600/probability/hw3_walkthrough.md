# HW3 Walkthrough — Final-Formulas only

> Session notes. Every step names (a) the exact box on Final-Formulas.pdf and (b) the concept.
> **Correction to the old solutions file:** Q2's density is $c\,e^{-2x}e^{-y}$ (the PDF), *not* $c\,e^{-x}e^{-y}$.

---

## Question 1 — discrete joint table

| part | box on Final-Formulas | concept |
|---|---|---|
| 1.1 | **Probability of any event** $P[A]=\sum_{(x,y)\in A}p_{X,Y}(x,y)$ | specialise first ($P[Y=2]=0.5$ solves $b$), then normalise |
| 1.2 | **Marginal pmf** $p_X(x)=\sum_y p_{X,Y}(x,y)$ | fix one letter, sum the other |
| 1.3 | **Joint cdf** $F_{X,Y}(x,y)=\sum_{k\le x}\sum_{j\le y}p_{X,Y}(k,j)$ | lower-left rectangle; $-\infty$ bounds = "start at support start" |
| 1.4 | **Correlation $E[XY]$** then **Covariance** $\operatorname{Cov}=E[XY]-E[X]E[Y]$ | $xy$-weighted sum over the table; subtract the independent baseline |
| 1.5 | **Conditional cdf/pmf** event form $p_{Y|C}(y|C)=\dfrac{P[\{Y=y\}\cap C]}{P[C]}$ | denominator is $P[C]$, numerator is $\sum_{x\in C}p_{X,Y}(x,y)$ — not a single cell |
| 1.6 | **Conditional expected value** $E[Y|C]=\sum_y y\,p_{Y|C}(y|C)$ | same averaging formula, new weights |

**Results:** $a=b=0.1$; $p_X=(0.4,0.35,0.25)$, $p_Y=(0.3,0.5,0.2)$; $F_{X,Y}(2,3)=0.75$;
$E[X]=1.85$, $E[Y]=1.9$, $E[XY]=3.45$, $\operatorname{Cov}=-0.065$ → correlated (iff $E[XY]\ne E[X]E[Y]$);
$p_{Y|X<2}=(0.25,0.5,0.25)$; $E[Y|X<2]=2$.

---

## Question 2 — continuous joint, asymmetric support

Density: $f_{X,Y}(x,y)=c\,e^{-2x}e^{-y}$ on $0\le x\le y<\infty$.

**Support** = first quadrant **above** the diagonal $y=x$ (an unbounded wedge).
Method to read it: boundary $x=y$; test point $(2,3)$ in, $(3,2)$ out; slice at fixed $y$ → $x:0\to y$.

| part | box | concept / result |
|---|---|---|
| 2.1 | — | wedge above $y=x$, open to $\infty$ (not a closed triangle) |
| 2.2 | normalisation $1=\iint_R f$ | inner $x:0\to y$, outer $y:0\to\infty$ → $c=3$ |
| 2.3 | **Marginal pdf** $f_X(x)=\int f_{X,Y}\,dy$ | **limits move**: at fixed $x$, $y:x\to\infty$ → $f_X=3e^{-3x}$ (Exp(3)) |
| 2.4 | **Marginal pdf** | fixed $y$, $x:0\to y$ → $f_Y=\frac32(e^{-y}-e^{-3y})$ |
| 2.5 | **Conditional pdf** $f_{X|Y}=\frac{f_{X,Y}}{f_Y}$ | $\frac{2e^{-2x}}{1-e^{-2y}}$ on $0\le x\le y$ (truncated Exp) |
| 2.6 | **Conditional expected value** $E[X|Y=y]=\int x f_{X|Y}dx$ | $\frac{\frac12-(y+\frac12)e^{-2y}}{1-e^{-2y}}$ |

**LIATE** for integration by parts: Logarithmic → Inverse trig → Algebraic → Trigonometric → Exponential (first = $u$).

**Trap:** $\lim_{y\to\infty}E[X|Y=y]=\frac12 \ne E[X]=\frac13$ — that's fine; tower law $E[X]=E[E[X|Y]]$ is a weighted *average*, not a pointwise limit.

---

## Question 3 — independent exponentials

$X\sim\text{Exp}(\lambda=1/5)$ (Alice, mean 5), $Y\sim\text{Exp}(\mu=1/10)$ (Bob, mean 10), independent.

**Rate vs mean:** $\lambda = 1/E[X]$ (units: rate = events/min, mean = min).
Key boxes: **Independence** $f_{X,Y}=f_Xf_Y$, $F_{X,Y}=F_XF_Y$; **Probability of event** $P[A]=\iint_A f$.

| part | result | idea |
|---|---|---|
| 3.1 | $f_{X,Y}=\frac1{50}e^{-x/5}e^{-y/10}$, $x,y\ge0$ | multiply (independence builds joint from marginals) |
| 3.2 | $F_{X,Y}=(1-e^{-x/5})(1-e^{-y/10})$ | multiply the two exponential cdfs |
| 3.3 | $P[Y>X]=2/3$ | wedge region; inner $x:0\to y$; result $=\frac{\lambda}{\lambda+\mu}$ |
| 3.4 | $P[X>7,Y>7]=e^{-21/10}\approx0.122$ | rectangle → product of tails |
| 3.5 | $P[X+Y<8]=(1-e^{-4/5})^2\approx0.303$ | triangle; inner $y:0\to 8-x$ |

**Decision rule for $P[A]$ on a joint density:**

| region shape | method |
|---|---|
| rectangle / product-form ($X>a$, $Y>b$) | multiply one-variable probabilities |
| wedge / triangle / slanted ($Y>X$, $X+Y<c$) | genuine nested integral (no splitting) |

---

## Question 4 — sum of two uniforms (in progress)

$X\sim U[4,8]$, $Y\sim U[2,6]$, independent, $Z=X+Y$.

**Endpoint check:** $Z\in[6,14]$.

**Joint is uniform on a rectangle:** $f_{X,Y}=\frac14\cdot\frac14=\frac1{16}$ on $[4,8]\times[2,6]$ (area 16).
So the cdf is pure geometry:

$$F_Z(z)=P[X+Y\le z]=\frac{\text{area of }\{x+y\le z\}\cap\text{rect}}{16}$$

**Why the formula changes form:** the two opposite corners $(8,2)$ and $(4,6)$ both have sum $10$, so the line $x+y=z$ passes through both at once; the clipping bound differs below vs above $z=10$.

**⚠️ Convolution $f_Z=\int f_X(z-y)f_Y(y)dy$ is NOT on the sheet** — derive via cdf first ($P[A]$ box), then $f_Z=F_Z'$ (**pdf** box).

### How to get $f_Z(z)$ at all

Three steps, no convolution needed:

1. **Write the cdf as an area.** Because $f_{X,Y}$ is constant on the rectangle,

$$F_Z(z)=P[X+Y\le z]=\frac{1}{16}\times\big(\text{area of } \{x+y\le z\}\cap[4,8]\times[2,6]\big)$$

2. **Find that area for each range of $z$.** The line $x+y=z$ sweeps the rectangle; the shape changes when it passes a corner.
3. **Differentiate:** $f_Z(z)=F_Z'(z)$ (the pdf box, single-variable column).

Corner sums: $(4,2)\to 6$, $(8,2)\to 10$, $(4,6)\to 10$, $(8,6)\to 14$. So three ranges: $z<6$, $6\le z\le10$, $10\le z\le14$, $z>14$.

### Range $6\le z\le 10$ — the region is a triangle

The line enters at the corner $(4,2)$ and cuts the bottom edge ($y=2$) at $x=z-2$ and the left edge ($x=4$) at $y=z-4$. Region inside: triangle with vertices $(4,2),(z-2,2),(4,z-4)$.

Both legs have length $z-6$, so

$$\text{area}=\frac{(z-6)^2}{2}\quad\Longrightarrow\quad F_Z(z)=\frac{(z-6)^2}{32}\quad\Longrightarrow\quad f_Z(z)=\frac{z-6}{16}$$

(Check: $f_Z(6)=0$ and $f_Z(10)=\frac{4}{16}=\frac14$.)

### Range $10\le z\le 14$ — use the complement

Clipping the lower-left region is now awkward; the *upper-right* corner is a triangle. Outside piece: vertices $(8,6)$, $(z-6,6)$, $(8,z-8)$, legs $14-z$. So

$$F_Z(z)=1-\frac{(14-z)^2}{32}\quad\Longrightarrow\quad f_Z(z)=\frac{14-z}{16}$$

(Chain rule: $-\frac{d}{dz}\frac{(14-z)^2}{32}=-\frac{2(14-z)(-1)}{32}=\frac{14-z}{16}$.)

### Final answer (4.1)

$$f_Z(z)=\begin{cases}\dfrac{z-6}{16},&6\le z\le10\\[4pt]\dfrac{14-z}{16},&10\le z\le14\\[4pt]0,&\text{otherwise}\end{cases}$$

Triangular because both uniforms have the same width 4. Area under it: $\frac12\cdot8\cdot\frac14=1$ ✓

### 4.2–4.4 (for reference)

- **4.2** Peak $\frac14$ at $z=10$; rises linearly from $(6,0)$, falls to $(14,0)$.
- **4.3** $E[X]=6,E[Y]=4$, $\operatorname{VAR}=\frac43$ each → $E[Z]=10$, $\operatorname{VAR}[Z]=\frac83$ (variance box: $\operatorname{VAR}[X+Y]=\operatorname{VAR}[X]+\operatorname{VAR}[Y]+2\operatorname{COV}$, independence kills the covariance).
- **4.4** $P[10\le Z\le13]=\int_{10}^{13}\frac{14-z}{16}dz=\frac{15}{32}=0.46875$.

---

## Sidebar — why "cdf first, then differentiate"? And what if $Z$ were something else?

**The pdf has no independent definition.** On the sheet, $f_X(x)=\dfrac{dF_X(x)}{dx}$ — a density *is* the derivative of a cdf. So to get a density for $Z$ you must have its cdf first. There is no escape hatch unless a formula for that particular operation is given.

**Why the cdf is the easy handle.** A probability about $Z$ is a statement about $(X,Y)$:

$$F_Z(z)=P[Z\le z]=P\big[g(X,Y)\le z\big]=\iint_{\{g(x,y)\le z\}}f_{X,Y}(x,y)\,dx\,dy$$

That is the **Probability of any event** box. So the task is always: *which region of the plane does $\{g(x,y)\le z\}$ carve out, and what changes as $z$ grows?* The function $g$ only decides the **shape of the boundary curve**:

| $Z$ | event $\{g\le z\}$ | boundary | where the formula breaks |
|---|---|---|---|
| $X+Y$ | $x+y\le z$ | straight line, slope $-1$ | when the line crosses a corner of the support |
| $X\cdot Y$ | $xy\le z$ | **hyperbola** $y=z/x$ | when it crosses corners / the asymptotes |
| $X/Y$ | $x\le zy$ | line through the origin, slope $1/z$ | when it sweeps the support |
| $\max(X,Y)$ | $x\le z$ and $y\le z$ | a **corner** (rectangle) | when $z$ passes the support edges |
| $\min(X,Y)$ | complement of a corner | union of two strips | when $z$ passes support edges |

**Then differentiate.** $f_Z(z)=F_Z'(z)$. For the sum case the cdf looks like

$$F_Z(z)=\int_{-\infty}^{\infty}\!\!\int_{-\infty}^{z-y}f_{X,Y}(x,y)\,dx\,dy$$

and differentiating under the integral (the upper limit contains $z$) directly gives the convolution

$$f_Z(z)=\int_{-\infty}^{\infty}f_{X,Y}(z-y,\,y)\,dy \;\overset{\text{indep}}{=}\;\int f_X(z-y)f_Y(y)\,dy$$

So convolution is **not a new idea** — it is "cdf method, already differentiated". It is still only valid for $Z=X+Y$.

**For $Z=XY$ the same derivation** (with $X,Y>0$, so $y\le z/x$) gives

$$F_Z(z)=\int_{0}^{\infty}\!\!\int_{0}^{z/y}f_{X,Y}(x,y)\,dx\,dy\quad\Longrightarrow\quad f_Z(z)=\int_0^\infty f_{X,Y}\!\left(\tfrac{z}{y},y\right)\frac{1}{y}\,dy$$

The $1/y$ is the Jacobian/factor from the substitution — the price of not having a straight boundary. Note the quotient rule analogue $f_Z(z)=\int |y|f_{X,Y}(zy,y)dy$ for $Z=X/Y$.

**Rule of thumb.** *Never* try to guess $f_Z$; write $\{g(X,Y)\le z\}$, find the region, integrate, differentiate. Shortcuts (convolution) are just memorised derivatives of that.

---

### Sidebar — may I just use convolution even though it's not on the sheet?

**Yes, but write one line to justify it.** Convolution is not an unlisted axiom; it is the sheet's own boxes already differentiated:

$$f_Z(z)=\frac{d}{dz}P[X+Y\le z]=\frac{d}{dz}\int_{-\infty}^{\infty}\!\!\int_{-\infty}^{z-y} f_{X,Y}(x,y)\,dx\,dy=\int_{-\infty}^{\infty}f_{X,Y}(z-y,y)\,dy$$

So a grader who wants "derive" is satisfied by that single chain; a grader who only wants the answer gets it faster. What you should *not* do is quote $f_Z=\int f_X(z-y)f_Y(y)dy$ from memory with no justification and no support range — that is where the marks actually are.

**It is also not easier in the piecewise part.** Convolution still needs the limits from the two supports:

* $y\in[2,6]$ (support of $Y$)
* $z-y\in[4,8]\iff y\in[z-8,\,z-4]$ (support of $X$)

so the overlap is $y\in\big[\max(2,z-8),\ \min(6,z-4)\big]$ and

$$f_Z(z)=\int_{\max(2,z-8)}^{\min(6,z-4)}\tfrac14\cdot\tfrac14\,dy=\tfrac{1}{16}\Big(\min(6,z-4)-\max(2,z-8)\Big)$$

* $6\le z\le10$: $\max=2$, $\min=z-4$ → $\frac{z-6}{16}$
* $10\le z\le14$: $\max=z-8$, $\min=6$ → $\frac{14-z}{16}$

**Comparison.** Area method: think in geometry, differentiate once at the end. Convolution: no differentiation, but you must explain *why* the pdf of a sum has that form. Both need the $z=10$ split. Pick one and be consistent; the piecewise analysis is the real content either way.

---

## 4.1 from the top — why the answer is piecewise

### Step 0 — what we are given

* $X\sim U[4,8]$: density $\frac14$ on $x\in[4,8]$, zero outside.
* $Y\sim U[2,6]$: density $\frac14$ on $y\in[2,6]$, zero outside.
* Independent, so the joint density is the product:

$$f_{X,Y}(x,y)=\frac14\cdot\frac14=\frac{1}{16}\quad\text{on the rectangle } [4,8]\times[2,6]$$

That rectangle has area $(8-4)(6-2)=16$, so a constant height $\frac{1}{16}$ integrates to 1. ✓
**Key consequence:** the joint density is *flat*. So any probability about $(X,Y)$ is just

$$P[A]=\frac{\text{area of }A}{16}$$

because summing a constant density over a region = $\frac{1}{16}\times$ area.

### Step 1 — turn "pdf of $Z$" into an area

You cannot add two pdfs. What you *can* compute is a cdf, and a cdf is an area:

$$F_Z(z)=P[Z\le z]=P[X+Y\le z]=\frac{\text{area of }\{x+y\le z\}\ \text{inside the rectangle}}{16}$$

The region $\{x+y\le z\}$ is "everything on the lower-left side of the line $x+y=z$", a line of slope $-1$.

### Step 2 — slide the line and watch the area

The line is **not** in a fixed position: it moves as $z$ changes. That single fact is the reason for the piecewise answer.

| $z$ | where the line $x+y=z$ sits | overlap with rectangle |
|---|---|---|
| $z<6$ | left/below the corner $(4,2)$ | nothing — $F_Z=0$ |
| $z=6$ | through $(4,2)$ | a point |
| $6<z<10$ | cuts the **bottom edge** $y=2$ and the **left edge** $x=4$ | a **triangle** in the bottom-left |
| $z=10$ | through $(8,2)$ *and* $(4,6)$ | exactly **half** the rectangle |
| $10<z<14$ | cuts the **top edge** $y=6$ and the **right edge** $x=8$ | all but a **triangle** in the top-right |
| $z>14$ | right/above the corner $(8,6)$ | everything — $F_Z=1$ |

**Why the corner sums are $6,10,10,14$:** each corner $(x,y)$ of the rectangle enters the line $x+y=z$ at $z=x+y$:

$$(4,2)\to6,\qquad (8,2)\to10,\qquad (4,6)\to10,\qquad (8,6)\to14$$

Because the two coordinate widths are *equal* (both 4), the two middle corners share the sum $10$ — so only **one** switch point, at $z=10$. The formula breaks precisely when the line stops cutting one pair of edges and starts cutting another, because the *length* of the chord changes formula there.

*(If the widths differed — say $X\sim U[0,4]$, $Y\sim U[0,2]$ — the middle corners would sum to different values ($2$ and $4$), the line would spend a stretch cutting the top and right edges with a **trapezoid** rather than a triangle, and you'd get **four** ranges. A triangular sum pdf happens exactly when the two uniforms have equal width.)*

### Step 3 — compute the two areas

**(a) $6\le z\le10$: triangle in the bottom-left.**
Vertices $(4,2)$, $(z-2,2)$, $(4,z-4)$. Both legs have length $z-6$.

$$\text{area}=\frac{(z-6)^2}{2}\;\Longrightarrow\;F_Z(z)=\frac{(z-6)^2}{32}\;\Longrightarrow\;f_Z(z)=\frac{2(z-6)}{32}=\frac{z-6}{16}$$

**(b) $10\le z\le14$: everything except a top-right triangle.**
The excluded triangle has vertices $(8,6)$, $(z-6,6)$, $(8,z-8)$; legs both $14-z$.

$$\text{area}_{\text{excluded}}=\frac{(14-z)^2}{2}\;\Longrightarrow\;F_Z(z)=1-\frac{(14-z)^2}{32}$$

$$f_Z(z)=0-\frac{2(14-z)(-1)}{32}=\frac{14-z}{16}$$

(the $-1$ is the chain rule on $(14-z)$ — the most common slip in this problem).

$$f_Z(z)=\begin{cases}\dfrac{z-6}{16},&6\le z\le10\\[4pt]\dfrac{14-z}{16},&10\le z\le14\\[4pt]0,&\text{otherwise}\end{cases}$$

### Step 4 — checks that catch most errors

1. **Integrates to 1:** two triangles, $\frac12(4)(\frac14)\times2=1$ ✓
2. **Continuity:** $f_Z(10^-)=\frac{4}{16}=\frac14=f_Z(10^+)$ ✓ (no jump)
3. **Symmetry:** $F_Z(10)=\frac{16}{32}=\frac12$ ✓ — half the rectangle is below the line through both middle corners
4. **Mean:** the pdf is symmetric about $z=10=6+4=E[X]+E[Y]$ ✓
5. **Mid-point spot check:** at $z=8$, legs $2$, area $2$, $F_Z(8)=\frac{2}{16}=\frac18$; at $z=12$, excluded area $2$, $F_Z(12)=1-\frac{2}{16}=\frac78$ ✓

### Why "piecewise" is unavoidable, in one sentence

**A cdf is an area, and the area formula depends on which edges of the rectangle the moving line is currently cutting — which changes at the corners.**

### Variant — if **both** were $U[4,8]$

Then $Z=X+Y\in[8,16]$, corners $8,12,12,16$, so ranges $[8,12]$ and $[12,16]$ (still a triangle: equal widths).

Convolution limits: $y\in[4,8]$ and $z-y\in[4,8]\Rightarrow y\in[z-8,z-4]$, so $y$ runs over

$$\big[\max(4,z-8),\ \min(8,z-4)\big]=\begin{cases}[4,\ z-4],&8\le z\le12\\[2pt] [z-8,\ 8],&12\le z\le16\end{cases}$$

$$f_Z(z)=\frac{1}{16}\times\text{length}=\begin{cases}\dfrac{z-8}{16},&8\le z\le12\\[4pt]\dfrac{16-z}{16},&12\le z\le16\end{cases}$$

**Careful with the notation:** $[4,\,z-4]$ and $[z-8,\,8]$ are ranges of the *dummy variable $y$*, not of $z$. The ranges of $z$ are $[8,12]$ and $[12,16]$. Mixing the two up is how "$z$ from 4 to 12" appears — but $Z$ can never be $4$ here.

### 4.3 — mean and variance of $Z$ (the one place a box does all the work)

* **Linearity of expectation** (sheet): $E[aX+bY+c]=aE[X]+bE[Y]+c$ — no independence needed.
* **Variance of a sum** (sheet, "Sum of random variables"):
$$\operatorname{VAR}[X+Y]=\operatorname{VAR}[X]+\operatorname{VAR}[Y]+2\operatorname{COV}(X,Y)$$
 Independence ⇒ $\operatorname{COV}=0$, so the third term drops.
* **Uniform variance** (sheet table): $\operatorname{VAR}[X]=\dfrac{(b-a)^2}{12}$.

Numbers: $E[X]=\frac{4+8}{2}=6$, $E[Y]=\frac{2+6}{2}=4$, $\operatorname{VAR}[X]=\operatorname{VAR}[Y]=\frac{4^2}{12}=\frac43$.

*Target answers:* $E[Z]=10$, $\operatorname{VAR}[Z]=\frac83\approx2.67$.

**Traps.** (i) $\operatorname{VAR}(X+Y)=\operatorname{VAR}(X)+\operatorname{VAR}(Y)$ **only if uncorrelated** — HW3 Q5.2 is the version where it fails. (ii) The mean is *not* affected by correlation, ever, so 5.1 and 5.2 share the same $E[Z]$.

### 4.4 — $P[10\le Z\le13]$

**Step 1 — which branch?** The interval $[10,13]$ lies entirely inside $[10,14]$, so use the falling branch $f_Z(z)=\frac{14-z}{16}$. No split needed. (If the interval had straddled $10$ — e.g. $[9,11]$ — you'd split at $10$.)

**Step 2 — integrate** (or use the trapezium area):

$$P[10\le Z\le13]=\int_{10}^{13}\frac{14-z}{16}dz=\frac{1}{16}\left[14z-\frac{z^2}{2}\right]_{10}^{13}=\frac{1}{16}\left(97.5-90\right)=\frac{15}{32}=0.46875$$

**Geometry check** (faster, and a good self-test): trapezium of width 3, heights $f_Z(10)=\frac14$ and $f_Z(13)=\frac{1}{16}$:

$$\frac{\frac14+\frac1{16}}{2}\times3=\frac{5/16}{2}\times3=\frac{15}{32}\;\checkmark$$

**Sanity check:** the interval has length 3 out of the pdf's width 8 — naively $\frac38=0.375$; the answer $0.469$ is larger because the interval sits *just below the peak*, where the density is high. Had the interval been $[6,9]$ (equal width, at the thin end) the probability would be much smaller. Probability is area, not length.

---

## When to use the **cdf** vs **$P[A]=\iint_A f$**

They are not rivals — a cdf *is* the probability of a special event: $F_Z(z)=P[\{Z\le z\}]$. Choose by the **shape of the event**, and by whether a closed-form cdf is available.

| event looks like | use | box |
|---|---|---|
| $\{Z\le z\}$, $\{a<Z\le b\}$ on a **single** variable | cdf, subtract | cdf box, $P[a<Z\le b]=F(b)-F(a)$ |
| the variable is uniform / exponential / Gaussian | tabulated cdf (or $\Phi$, $Q$) | tables on the sheet |
| a **rectangle** in the pair: $x_1<X\le x_2$, $y_1<Y\le y_2$ | joint cdf, four-corner inclusion–exclusion | $F(x_2,y_2)-F(x_2,y_1)-F(x_1,y_2)+F(x_1,y_1)$ |
| product-form and independent: $\{X>a\}\cap\{Y>b\}$ | multiply one-variable probabilities | Independence + tail/cdf |
| a **slanted** region: $X+Y\le c$, $Y>X$, $|X-Y|<1$, $XY\le z$ | region integral (nested limits) | $P[A]=\iint_A f_{X,Y}$ |
| you need the **density** of a new variable $Z=g(X,Y)$ | cdf first, then differentiate | pdf $=dF/dz$ |

**The dividing line:** a cdf answers "everything up to $z$ along one axis" — one number per variable. The moment the event's boundary is a *line or curve* in the plane (a sum, a difference, a ratio), no single cdf value describes it; you must integrate. Conversely, if a closed-form cdf exists, integration is wasted effort — $P[X>7]=e^{-7/5}$ needs no integral.

**Order of preference in an exam:** (1) tabulated distribution? use it. (2) rectangle/product-form? use cdf differences or independence. (3) otherwise? region integral — the last resort, not the first.

---

## Question 5 — linear map of a Gaussian pair

Given: $E[X]=70$, $E[Y]=75$, $\operatorname{VAR}[X]=1.5$, $\operatorname{VAR}[Y]=2.5$, and $Z=2X-Y$.

### Why the words "jointly Gaussian" are the whole question

You are **not** given the joint pdf. You are told the pair is jointly Gaussian and given only means, variances (and later $\rho$). That is enough because of one closure fact:

> **An affine map of a jointly Gaussian vector is Gaussian.** For $Z=aX+bY+c$ with $(X,Y)$ jointly Gaussian, $Z$ is Gaussian.

So you never build $f_{X,Y}$ and integrate. **Two numbers — mean and variance — determine $Z$ completely**, then you write the Gaussian pdf box:

$$f_Z(z)=\frac{1}{\sqrt{2\pi\,\sigma_Z^2}}\exp\left(-\frac{(z-m_Z)^2}{2\sigma_Z^2}\right)$$

(Non-Gaussian case: this shortcut is invalid — mean and variance would *not* pin down the distribution, and you'd be back to the cdf/convolution machinery of Q4.)

⚠️ Note this is not a box on the sheet either — like convolution, it is a standard result the question is testing you to *use*. State it in one line.

### Boxes used

| need | box |
|---|---|
| $E[Z]=2E[X]-E[Y]$ | **Linearity of expectation** |
| $\operatorname{COV}(X,Y)=\rho_{X,Y}\sigma_X\sigma_Y$ | **Correlation coefficient** |
| $\operatorname{VAR}[aX+bY]=a^2\operatorname{VAR}[X]+b^2\operatorname{VAR}[Y]+2ab\operatorname{COV}(X,Y)$ | **Variance of a sum** |
| $f_Z$ from $m_Z,\sigma_Z^2$ | **Gaussian pdf** |

**Sign trap:** with $Z=2X-Y$, the coefficient of $Y$ is $-1$, so $2ab=2(2)(-1)=-4$. The covariance term enters with a **minus**: $\operatorname{VAR}[Z]=4\operatorname{VAR}[X]+\operatorname{VAR}[Y]-4\operatorname{COV}(X,Y)$. A positive correlation therefore *reduces* $\operatorname{VAR}[Z]$ — intuitive, since $Y$ moves with $X$ and subtracting it cancels noise.

### Targets

* **5.1** ($\rho=0\Rightarrow\operatorname{COV}=0$): $m_Z=65$, $\sigma_Z^2=4(1.5)+2.5=8.5$.
* **5.2** ($\rho=0.6$): $\operatorname{COV}=0.6\sqrt{1.5\cdot2.5}=0.3\sqrt{15}\approx1.162$;
$\sigma_Z^2=8.5-4(0.3\sqrt{15})=8.5-1.2\sqrt{15}\approx3.852$.
* Mean is the same in both parts — correlation never changes means.
