# COMP 3511 — Exam Cheat Sheet: Chapters 6–17 + Labs 6–9

> Print-friendly, worked-example-heavy companion to [[COMP3511_Ch6-17_HighLevel_Summary]].
> Existing [[COMP3511_Exam_CheatSheet]] covers Chapters 1–6 + PA1/PA2; this file focuses on **Ch 6–17, Labs 6–9, and PA3 memory-manager patterns**.
> Exam rules: open book/notes, printed material only; ordinary calculator only; bring rough-work sheets; booklet is double-sided.

---

# 1. Synchronization (Ch 6–7, Lab 6)

## 1.1 Race condition / critical section

```
counter++  =  load counter → add 1 → store counter
counter--  =  load counter → sub 1 → store counter
```

Interleaving with initial `counter = 5`:

| Step | Action | Register/result |
|---|---|---|
| S0 | producer `r1 = counter` | r1=5 |
| S1 | producer `r1 = r1 + 1` | r1=6 |
| S2 | consumer `r2 = counter` | r2=5 |
| S3 | consumer `r2 = r2 - 1` | r2=4 |
| S4 | producer `counter = r1` | counter=6 |
| S5 | consumer `counter = r2` | counter=4 (lost update) |

**Critical section structure:** `entry → critical section → exit → remainder`.

**Three requirements (memorise wording):**
1. **Mutual exclusion** — if Pi is in CS, no other Pj in CS.
2. **Progress** — if no one is in CS and someone wants in, selection of next entrant cannot be postponed indefinitely.
3. **Bounded waiting** — after Pi requests entry, there is a bound on how many times others may enter before Pi.

## 1.2 Peterson's algorithm (2 processes, software, busy-wait)

Shared: `boolean flag[2] = {false,false}`; `int turn`.
For process `i`, `j = 1 - i`:

```c
do {
    flag[i] = true;
    turn = j;
    while (flag[j] && turn == j)
        ;                       /* busy wait */
    /* critical section */
    flag[i] = false;
    /* remainder section */
} while (true);
```

Proof sketch:
- **Mutual exclusion**: both cannot pass because if both flags true, `turn` is either i or j, not both; one must wait.
- **Progress**: if no one in CS, either `flag[j]==false` or `turn==i`, so one enters immediately.
- **Bounded waiting**: Pi can be blocked only if `flag[j] && turn==j`; Pj must set `flag[j]=false` on exit or set `turn=i` on re-entry; Pi waits at most one entry.

Posix/atomic C version from lab 6:

```c
static atomic_bool flag[2];
static atomic_int turn;

void enter_region(int i) {
    int j = 1 - i;
    atomic_store_explicit(&flag[i], true, memory_order_seq_cst);
    atomic_store_explicit(&turn, j, memory_order_seq_cst);
    while (atomic_load_explicit(&flag[j], memory_order_seq_cst) &&
           atomic_load_explicit(&turn, memory_order_seq_cst) == j) {
        /* spin */
    }
}
void exit_region(int i) {
    atomic_store_explicit(&flag[i], false, memory_order_seq_cst);
}
```

Limitations: only 2 processes; different code per thread; busy waiting wastes CPU; modern systems use OS primitives.

## 1.3 Hardware synchronization

```c
boolean test_and_set(boolean *target) {   /* entire function atomic */
    boolean rv = *target;
    *target = TRUE;
    return rv;
}
```

Simple spinlock (mutual exclusion, **not** bounded waiting):

```c
do {
    while (test_and_set(&lock)) ;   /* spin */
    /* critical section */
    lock = false;
    /* remainder */
} while (true);
```

`compare_and_swap`:

```c
int compare_and_swap(int *value, int expected, int new_value) {
    int temp = *value;
    if (*value == expected) *value = new_value;
    return temp;
}
```

Atomic increment:

```c
void increment(atomic_int *v) {
    int temp;
    do {
        temp = *v;
    } while (temp != compare_and_swap(v, temp, temp + 1));
}
```

**Bounded-waiting lock using test_and_set:** shared `lock=false`, `waiting[n]={false}`:

```c
do {
    waiting[i] = true;
    key = true;
    while (waiting[i] && key)
        key = test_and_set(&lock);
    waiting[i] = false;
    /* critical section */
    j = (i + 1) % n;
    while ((j != i) && !waiting[j]) j = (j + 1) % n;
    if (j == i) lock = false;       /* no one waiting */
    else waiting[j] = false;        /* hand off to next waiting */
    /* remainder */
} while (true);
```

Why bounded waiting: after exit, scan cyclic order and hand off to first waiting process; any waiting process enters within n-1 turns.
Why progress: exiting process either sets `lock=false` or `waiting[j]=false`, allowing someone to proceed.
Why mutual exclusion: only first `test_and_set` returns false; `waiting[i]` set false only by one exiting process.

## 1.4 Mutex locks

```c
acquire() {
    while (!available) ;   /* busy wait */
    available = false;
}
release() {
    available = true;
}
```

Usage: `acquire(); critical section; release();`.
- Must be atomic; usually built with hardware atomics.
- Busy-wait version is a **spinlock**: wastes CPU, but no context-switch cost; good for short CS on multiprocessor.
- POSIX:

```c
pthread_mutex_t m;
pthread_mutex_init(&m, NULL);
pthread_mutex_lock(&m);
/* critical section */
pthread_mutex_unlock(&m);
pthread_mutex_destroy(&m);
```

## 1.5 Semaphores

Classical busy-wait definition:

```c
wait(S) { while (S <= 0) ;  S--; }
signal(S) { S++; }
```

Blocking implementation (no busy wait):

```c
typedef struct {
    int value;
    struct process *list;
} semaphore;

wait(semaphore *S) {
    S->value--;
    if (S->value < 0) {
        add this process to S->list;
        block();
    }
}
signal(semaphore *S) {
    S->value++;
    if (S->value <= 0) {
        remove a process P from S->list;
        wakeup(P);
    }
}
```

Key facts:
- Negative `S.value` magnitude = number of waiting processes.
- `wait` decrements before checking; `signal` increments before waking.
- FIFO queue avoids starvation; LIFO/priority can starve.
- **Counting semaphore**: controls N resources (init N).
- **Binary semaphore**: 0/1; mutex-like (init 1) or ordering (init 0).
- Binary semaphore ≠ mutex: initial value can be 0 and semantics differ; semaphore can be posted by a different thread, lacks ownership.

**Ordering pattern** (ensure `S1` in P1 before `S2` in P2): `synch = 0`;
P1: `S1; signal(synch);`; P2: `wait(synch); S2;`.

**Strict turn-taking for 3 processes** (P0, P1, P2, P0...): `S0=1, S1=0, S2=0`:

```
P0: wait(S0); CS; signal(S1);
P1: wait(S1); CS; signal(S2);
P2: wait(S2); CS; signal(S0);
```

**Deadlock with semaphores**: `S=Q=1`; P0 `wait(S); wait(Q); ... signal(S); signal(Q);`; P1 `wait(Q); wait(S); ... signal(Q); signal(S);`. If each grabs one, both wait forever.

**Starvation**: process never removed from semaphore queue (LIFO/priority).

**POSIX semaphore:**

```c
#include <semaphore.h>
sem_t s;
sem_init(&s, 0, value);   /* pshared=0: threads within same process */
sem_wait(&s);             /* P / wait */
sem_post(&s);             /* V / signal */
sem_destroy(&s);
```

| Initial value | Behaviour | Use |
|---|---|---|
| 1 | one permit | mutual exclusion |
| 0 | wait blocks until signal | ordering / event |
| N | N permits | N identical resources |

**Semaphore trace example (HW3):** `S.value=1`, FIFO queue; P0 wait, P1 wait, P2 wait, P0 signal:

| Operation | S.value | Queue (front→back) |
|---|---|---|
| P0 wait | 0 | empty |
| P1 wait | -1 | P1 |
| P2 wait | -2 | P1, P2 |
| P0 signal | -1 | P2 |

## 1.6 Condition variables

Always associated with a mutex protecting the shared condition.

```c
pthread_cond_t cond;
pthread_mutex_t mutex;
pthread_cond_init(&cond, NULL);

/* waiter */
pthread_mutex_lock(&mutex);
while (!condition) {
    pthread_cond_wait(&cond, &mutex);   /* atomically releases mutex & sleeps */
}
/* condition true; mutex reacquired here */
pthread_mutex_unlock(&mutex);

/* signaller */
pthread_mutex_lock(&mutex);
condition = true;
pthread_cond_signal(&cond);             /* wake one */
/* or pthread_cond_broadcast(&cond); */
pthread_mutex_unlock(&mutex);

pthread_cond_destroy(&cond);
```

Rules:
- Use `while`, not `if` (recheck after wakeup).
- `wait` releases mutex while sleeping and reacquires before returning.
- Signal while holding mutex when changing/signalling shared state.
- Avoids busy waiting.

## 1.7 Bounded-buffer (producer–consumer)

Shared: `mutex=1`, `full=0`, `empty=n` (or for 8 slots initially 3 jobs: `mutex=1, empty=5, full=3`).

```c
/* producer */                     /* consumer */
do {                               do {
    produce item;                      wait(full);
    wait(empty);                       wait(mutex);
    wait(mutex);                       remove item;
    insert item;                       signal(mutex);
    signal(mutex);                     signal(empty);
    signal(full);                      consume item;
} while (true);                    } while (true);
```

**Order matters**: `wait(empty/full)` BEFORE `wait(mutex)`. If producer does `wait(mutex)` then blocks on `wait(empty)` while buffer full, consumer trying `wait(mutex)` blocks → deadlock.

## 1.8 Readers–writers (first / readers-preference)

Shared: `rw_mutex=1`, `mutex=1`, `read_count=0`.

```c
/* writer */                       /* reader */
do {                               do {
    wait(rw_mutex);                    wait(mutex);
    /* write */                        read_count++;
    signal(rw_mutex);                  if (read_count == 1)
} while (true);                            wait(rw_mutex);
                                       signal(mutex);
                                       /* read */
                                       wait(mutex);
                                       read_count--;
                                       if (read_count == 0)
                                           signal(rw_mutex);
                                       signal(mutex);
                                   } while (true);
```

Key points:
- `rw_mutex` protects data (writers + first reader); `mutex` protects only `read_count`.
- First reader locks `rw_mutex`; last reader unlocks it.
- First variation (readers preference) can starve writers if readers keep arriving.
- Second variation (writer preference): once a writer waits, new readers wait; can starve readers.
- Reader-writer locks: multiple readers in read mode, exclusive writer in write mode.

## 1.9 Synchronization trace questions

**Lab 6 sample output** with `X=Y=0`:

```
Process A: wait(X); print b; signal(Y); wait(Y); print c; signal(Y); signal(X);
Process B: signal(X); print a; wait(Y); print d;
```

Possible outputs when both complete: `abcd`, `bacd`, `bcad`. If B grabs Y first, A blocks forever on `wait(Y)` → outputs `bad`, `abd` with A deadlocked.

**Counting-print example:** `S0=1, S1=S2=S3=0`; P0 `wait(S0); print 1; release(S1/S2/S3)`; P1 `wait(S1); release(S0)`; P2 `wait(S2); release(S0); wait(S3); release(S0)`. Total S0 permits = initial 1 + 1 from P1 + 2 from P2 = 4 ⇒ prints `1` **4 times**.

**Concurrent `c = a - b` example (lab 6):** threads:
T1: `a = b + 1; c = a - b;`
T2: `a = 13; b = 10; c = 2;`
Atomic individual reads/writes, compiler/hardware preserves statement order within each thread.
Possible final `c`: **-6, 1, 2, 3, 10**.

**Three-process semaphore ordering fill-in:** `S0=1, S1=0, S2=0`; P0 `wait(S0); CS; signal(S1)`; P1 `wait(S1); CS; signal(S2)`; P2 `wait(S2); CS; signal(S0)`.

## 1.10 OS-specific sync (Ch 7)

| OS | Key points |
|---|---|
| Solaris | adaptive mutex (spin if owner running on another CPU, block if owner not running); condition variables; reader-writer locks for long/read-heavy sections |
| Windows | interrupt masks on uniprocessor; spinlocks on multiprocessor (no preemption while holding); dispatcher objects in user mode: mutex, semaphore, event, timer; signaled/non-signaled state |
| Linux | preemptive since 2.6; semaphores, spinlocks, `atomic_t`, reader-writer locks; single-CPU spinlocks = disable kernel preemption |
| POSIX/pthreads | mutexes, semaphores, condition variables |

---

# 2. Deadlocks (Ch 8, Lab 7)

## 2.1 Four necessary conditions

1. **Mutual exclusion** — non-sharable resource.
2. **Hold and wait** — holding one resource and waiting for another.
3. **No preemption** — cannot forcibly take resource; holder releases voluntarily.
4. **Circular wait** — `P0→P1→...→Pn→P0` wait cycle.

These are necessary but **not sufficient** (all four must hold, but holding them doesn't always mean deadlock complete).

## 2.2 Resource-allocation graph (RAG)

- Vertices: processes `P` and resource types `R` (dots inside `R` = instances).
- Request edge: `Pi → Rj` (process requests one instance).
- Assignment edge: `Rj → Pi` (instance assigned to process).
- **No cycle ⇒ no deadlock** (sufficient).
- **Cycle ⇒ possible deadlock**; if all resource types have **one instance**, cycle ⇒ deadlock. If multiple instances, cycle may not be deadlock (another process may release an instance).

## 2.3 Prevention

| Condition | Prevention method | Cost |
|---|---|---|
| Mutual exclusion | make resource sharable where possible; not for non-sharable | often impossible |
| Hold and wait | request all resources before execution, or request only when holding none | low utilisation, starvation |
| No preemption | if request denied, release all held and restart later | only for saveable resources (registers/memory/DB), not locks/semaphores |
| Circular wait | total order of resource types; request increasing order | most common; needs discipline |

Circular-wait proof: if all request in increasing order, circular wait would require `R0 < R1 < ... < Rn < R0`, impossible.

## 2.4 Avoidance: RAG with claim edges (single instance)

- Claim edge `Pi → Rj` (dashed): Pi may request Rj in future.
- Claim edge → request edge when requested; request → assignment when granted; assignment → claim when released.
- Grant request only if converting request edge to assignment edge does **not** create a cycle.

## 2.5 Banker's algorithm (multiple instances)

Data structures (`n` processes, `m` resource types):
- `Available[m]`: available instances per type.
- `Max[n][m]`: max claim of each process.
- `Allocation[n][m]`: currently allocated.
- `Need[n][m] = Max[n][m] - Allocation[n][m]`.

### Safety algorithm

```
Work = Available
Finish[i] = false for all i
repeat:
    find i with Finish[i]==false and Need[i] <= Work (component-wise)
    if none: break
    Work = Work + Allocation[i]
    Finish[i] = true
if all Finish true -> safe, else unsafe
```

Note: some lab versions initialise `Finish[i]=true` for processes with `Allocation=0 or Need=0` and immediately add their Allocation to Work; standard algorithm just picks them via `Need=0` check. Either is fine if applied consistently; do not forget Work update.

### Resource-request algorithm for Pi with Request vector

1. If `Request[i] > Need[i]` ⇒ error (exceeds max claim).
2. If `Request[i] > Available` ⇒ Pi waits.
3. Pretend allocate:
   - `Available = Available - Request`
   - `Allocation[i] = Allocation[i] + Request`
   - `Need[i] = Need[i] - Request`
4. Run safety algorithm:
   - Safe ⇒ grant.
   - Unsafe ⇒ restore old state; Pi waits.

### Worked Banker's example (HW3)

`Available=(2,1,1,1)`.

| Process | Allocation (A,B,C,D) | Max | Need = Max−Alloc |
|---|---|---|---|
| P0 | (1,0,1,0) | (2,0,1,1) | (1,0,0,1) |
| P1 | (1,1,0,1) | (2,3,1,2) | (1,2,1,1) |
| P2 | (0,1,1,0) | (2,2,3,1) | (2,1,2,1) |
| P3 | (1,0,0,1) | (1,1,1,3) | (0,1,1,2) |
| P4 | (0,1,0,1) | (2,2,2,1) | (2,1,2,0) |

Safe sequence: `P0 → P2 → P1 → P3 → P4`:
- Work initially (2,1,1,1)
- after P0: (3,1,2,1)
- after P2: (3,2,3,1)
- after P1: (4,3,3,2)
- after P3: (5,3,3,3)
- after P4: (5,4,3,4)

Request P2=(1,0,1,0): ≤Need(2,1,2,1) ✓, ≤Available(2,1,1,1) ✓. Tentative: Available=(1,1,0,1), Alloc[P2]=(1,1,2,0), Need[P2]=(1,1,1,1). Safety still safe: `P0 → P2 → P1 → P3 → P4`. Grant.

Request P1=(0,1,0,0): tentative Available=(2,0,1,1), Alloc[P1]=(1,2,0,1), Need[P1]=(1,1,1,1). P0 can finish ⇒ Work=(3,0,2,1), but every remaining process needs B=1 and Work[B]=0 ⇒ unsafe. P1 must wait; restore original state.

### Lab 7 4-resource example (quick check)

Available=(2,1,2,0), Need:
P0=(0,0,2,0), P1=(0,7,5,0), P2=(6,6,2,2), P3=(2,0,0,2), P4=(0,3,2,0).
Safe sequence `<P0,P3,P4,P1,P2>`:
Work (2,1,2,0)→(2,1,3,2)→(4,4,8,6)→(4,7,11,8)→(6,7,11,8)→(6,7,14,12).
Request P0=(0,1,2,0) fails step 1 because >Need[P0]=(0,0,2,0).
Request P2=(0,1,2,0) passes both checks but tentative state unsafe (no process Need ≤ Work=(2,0,0,0)) ⇒ not granted.

## 2.6 Detection and recovery

- **Single instance per resource type**: wait-for graph (nodes processes; edge Pi→Pj if Pi waits for a resource held by Pj). Cycle ⇒ deadlock. Detection O(n²).
- **Multiple instances**: matrices `Available`, `Allocation`, `Request`. Algorithm:
  ```
  Work = Available
  Finish[i] = (Allocation[i] == 0)   # if no allocation, not part of any deadlock
  repeat:
      find i with Finish[i]==false and Request[i] <= Work
      if none: break
      Work += Allocation[i]
      Finish[i] = true
  any Finish[i]==false -> Pi deadlocked
  ```
  O(m × n²).
- **Recovery**:
  - Process termination: abort all deadlocked processes, or one at a time until cycle broken. Choose by priority, computation done, resources used/needed, number affected, interactive/batch.
  - Resource preemption: select victim (min cost), rollback to safe state, avoid starvation (include rollback count in cost).

---

# 3. Main Memory (Ch 9, Labs 7–8)

## 3.1 Address binding and protection

| Binding time | When absolute address known | Example |
|---|---|---|
| Compile time | at compile | MS-DOS absolute code; recompile if location changes |
| Load/link time | at load | relocatable code; reload if start address changes |
| Execution time | at run time | base/limit registers; most general-purpose OS |

- Logical/virtual address = generated by CPU. Physical address = seen by memory. MMU translates.
- Base + limit registers: legal address range `[base, base+limit-1]`; CPU checks `logical < limit` in user mode; hardware traps if violated. Loaded only in kernel mode.
- Relocation register holds smallest physical address; limit holds logical range. Physical = logical + relocation (if logical < limit).

## 3.2 Contiguous allocation: first/best/worst-fit

Example (lab 7): partitions `200, 600, 500, 100, 400 KB`, processes `150, 350, 450, 550 KB` in order.

| Algorithm | Placement |
|---|---|
| First-fit | 150→200 (50 left), 350→600 (250 left), 450→500 (50 left), 550 waits |
| Best-fit | 150→200 (50), 350→400 (50), 450→500 (50), 550→600 (50) — all fit |
| Worst-fit | 150→600 (450), 350→500 (150), 450→400 (wait), 550→200? (no; largest remaining 450 <550) ⇒ 550 waits |

Lab 7 second example: holes `100,500,200,300,600 KB`, processes `212,417,112,426 KB` best-fit:
- 212→300 (88 left), 417→500 (83 left), 112→200 (88 left), 426→600 (174 left). Answer B.

Facts: first-fit and best-fit generally better than worst-fit; first-fit faster; best-fit leaves smallest leftover; worst-fit largest leftover.

## 3.3 Fragmentation

- **External fragmentation**: free memory total enough but scattered in holes.
- **Internal fragmentation**: allocated block larger than requested; unused inside allocation.
- **Compaction**: move memory to coalesce free space; requires dynamic relocation (execution-time binding); costly.
- Solutions: paging (fixed size, internal fragmentation only) and segmentation (variable logical units, external fragmentation).

## 3.4 Segmentation

Logical address = `<segment-number s, offset d>`.
Segment table entry: `base`, `limit` (+ protection/valid bits).
Registers: `STBR` points to table; `STLR` = number of segments; require `s < STLR`.

Translation:
```
if d >= segment[s].limit: trap (illegal address)
else physical = segment[s].base + d
```

Protection: valid bit, read/write/execute bits per segment; code sharing at segment level.

Lab 7 example: segments `(base,length)`:
`0:(160,128), 1:(320,64), 2:(576,192), 3:(1024,256), 4:(2048,32)`.
- `<0,63> → 160+63 = 223`
- `<1,23> → 320+23 = 343`
- `<3,288> → illegal (288 ≥ 256)`
- `<4,16> → 2048+16 = 2064`
- Physical 170 → `<0,10>` (170−160=10)
- 400 → illegal (gap between seg1 end 384 and seg2 base 576)
- 603 → `<2,27>` (603−576=27)
- 1298 → illegal (gap between seg3 end 1280 and seg4 base 2048)

Segments are not packed; holes belong to nobody.

## 3.5 Paging and address translation

- Physical memory = fixed-size **frames**; logical memory = same-size **pages**.
- Logical address `m` bits = page number `p` high bits | page offset `d` low bits.
- Page size = `2^d` bytes; number of pages = `2^p`; logical address space = `2^m` bytes.
- Page table maps page number → frame number; `PTBR` base, `PTLR` length.
- Physical address = `frame × page_size + offset`.
- Internal fragmentation only in last page: `allocated - requested`, worst = `page_size - 1`, average ≈ half page.

**Typical questions:**
- Page size = `2^offset_bits`
- Number of pages = `2^page_number_bits`
- Page-table size = number of pages × PTE size
- Example 32-bit, 4KB page, 8B PTE: offset 12 bits, page number 20 bits, page table = `2^20 × 8B = 8MB`.
- For a 15-bit logical address, 2KB page: offset 11 bits, page number 4 bits, 16 entries.
- Every PTE may include valid bit, protection bits, dirty bit, accessed bit, etc. Physical frame number bits = PTE size bits − flag bits.

**Worked translation (HW4):** logical 15-bit, page size 2KB (offset 11 bits), page table:
`0→5v, 1→9v, 2→i, 3→2v, 4→14v, 5→0v, 6→i, 7→11v`.

| Logical | Page | Offset | Physical / result |
|---|---|---|---|
| 0x0A3C | 1 | 0x23C=572 | 9×2048+572 = 19004 = 0x4A3C |
| 0x1F00 | 3 | 0x700=1792 | 2×2048+1792 = 5888 = 0x1700 |
| 0x2C15 | 5 | 0x415=1045 | 0×2048+1045 = 1045 = 0x415 |
| 0x3456 | 6 | 0x456=1110 | invalid page (i) ⇒ trap to OS |

**Lab 8 exercise:** physical memory 4096 B, 16 frames ⇒ page size 256 B. Page table `0→5,1→2,2→7,3→0`.
- Logical 717 = 2×256 + 205 ⇒ page 2→frame 7 ⇒ 7×256 + 205 = 1997.
- Logical 508 = 1×256 + 252 ⇒ page 1→frame 2 ⇒ 2×256 + 252 = 764.
- Physical 444 = 1×256 + 188 ⇒ frame 1 is not in table ⇒ illegal.
- Physical 700 = 2×256 + 188 ⇒ frame 2 is page 1 ⇒ 1×256 + 188 = 444.

**Hard hex translation (lab 8 past paper):** 36-bit virtual, 4KB page ⇒ offset 12 bits; 32-bit PTE with flags 8 bits ⇒ physical page number 24 bits. Virtual `0x000003F59` → 9 hex digits = 36 bits; page number upper 24 bits = `0x000003`, offset = `0xF59`. PTE is 4 bytes; locate entry #3 (4th entry); extract upper 24 bits of PTE as physical page number; combine with original 12-bit offset. Watch for tricky table layouts: 2 PTEs per row, PTE spanning rows, cuts in middle of hex digit — always expand hex to binary nibble-by-nibble.

## 3.6 TLB and Effective Access Time

TLB (translation look-aside buffer): small associative cache of `(page#, frame#)`; parallel search; typical 64–1024 entries; shared with PID tag; miss loads entry from page table; replacement LRU/RR/random; wired entries for kernel.

Let:
- `α` = TLB hit ratio
- `ε` = TLB lookup time
- `t` = main memory access time

```
EAT = α(ε + t) + (1 − α)(ε + 2t)
    = ε + t + (1−α)t
```

(On miss: TLB lookup + page table memory read + data memory read. Some problems assume page table access counts as one memory access; if multi-level, use number of levels.)

Lab 8 example: `α=0.85`, `ε=10ns`, `t=100ns`:
`EAT = 0.85(110) + 0.15(210) = 93.5 + 31.5 = 125ns`.

HW4 example: 32-bit, 8KB page, 4B PTE, two-level:
- offset `d = 13` bits (8KB = 2^13).
- inner table fits one frame: `8KB / 4B = 2048 = 2^11` entries ⇒ `p2 = 11` bits.
- `p1 = 32 − 13 − 11 = 8` bits.
- TLB 5ns, memory 100ns, hit: `5+100=105`; miss: `5+2×100+100=305`.
- EAT at 95%: `0.95×105 + 0.05×305 = 115ns`.
- Minimum hit ratio for EAT ≤110ns: `105α + 305(1−α) ≤ 110 ⇒ 305 − 200α ≤ 110 ⇒ α ≥ 0.975 = 97.5%`.

## 3.7 Multi-level / hashed page tables

- **Two-level paging**: split page number into `p1` (outer) and `p2` (inner); outer table points to inner tables. Advantage: inner tables can be allocated non-contiguously / on demand; unused regions need no inner table. 32-bit, 4KB page, 4B PTE ⇒ `10/10/12`.
- For 64-bit with 4KB pages: page number 52 bits; two-level with 10-bit inner gives `42/10/12`; outer table still huge; need 3+ levels or hashed tables. UltraSPARC used 7 levels.
- **Hashed page table**: hash page number; bucket chain entries `(page#, frame#, next)`; compare page numbers along chain; common for >32-bit address spaces.
- **Intel IA-32**: segmentation then paging; logical → linear (segmentation) → physical (paging); LDT/GDT 8-byte descriptors; 4KB or 4MB pages; 16K segments/process (8K private LDT + 8K shared GDT).
- **x86-64**: 48-bit effective virtual addressing, 4 levels, page sizes 4KB/2MB/1GB; PAE 48-bit virtual / 52-bit physical.
- **ARM**: 32-bit mobile; 4KB/16KB pages, 1MB/16MB sections; 1-level for sections, 2-level for pages; two-level TLB (micro TLBs + main TLB).

## 3.8 Two-level page-table size calculation

Lab 8 example: 32-bit, 4KB pages, 8B PTE, two-level 10/10/12; process has 128MB virtual space allocated.
- Page number entries per level = `2^10 = 1024`, each table = `1024 × 8B = 8KB`.
- Process pages = `128MB / 4KB = 32K = 2^15` pages.
- Inner tables needed = `2^15 / 2^10 = 32`.
- Outer table = 1.
- Total = `(1+32) × 8KB = 264KB`.
- A flat single-level table for full 32-bit = `2^20 × 8B = 8MB`.

HW4 variant: 32-bit, 8KB pages, 4B PTE, 8/11/13 split; one inner table covers `2048×8KB = 16MB`.
- 64MB code/data starting at 0 ⇒ 4 inner tables.
- 8MB stack at top ⇒ 1 inner table.
- Plus 1 outer ⇒ 6 tables × 8KB = 48KB.
- Flat single-level for full 32-bit: `2^19 entries × 4B = 2MB`.

## 3.9 Memory protection/paging details

- Valid-invalid bit: valid = page in process logical address space; invalid = not in space (or not in memory under demand paging).
- Protection bits: read-only, read-write, execute-only, etc.
- Shared pages: read-only reentrant code shared by mapping multiple page tables to same frames; private code/data separate.
- `PTLR` indicates page table size to avoid allocating entries for unused address range.

---

# 4. Virtual Memory (Ch 10, Lab 9)

## 4.1 Demand paging and page faults

Virtual memory separates logical memory from physical; only needed pages loaded. Benefits: logical > physical; more processes; less I/O; sharing; efficient fork.

Page table valid/invalid bit:
- `v` = in memory
- `i` = not in memory ⇒ reference triggers **page fault**.

Page-fault service steps:
1. Trap to OS; save process state/registers.
2. Check reference: illegal ⇒ abort process; else page is not resident.
3. Find free frame (from free-frame list; zero-fill-on-demand).
4. Read page from secondary storage/swap into frame.
5. Update page table (frame #, valid bit).
6. Restart instruction.

Pure demand paging: start with no pages; every first reference faults. Prepaging: load likely pages before start (may waste I/O if unused).

**Performance formula (demand paging):**

```
EAT = (1 − p) × memory_access_time
    + p × page_fault_service_time
```

If page fault service depends on dirty/clean:

```
t_pf = p_clean × t_clean + p_dirty × t_dirty
EAT = (1−p) × t_mem + p × t_pf
```

Example (lab 9): `t_mem=100ns`, clean fault 8ms, dirty fault 20ms, dirty 70%, `p=0.0000025`:
`t_pf = 0.3×8ms + 0.7×20ms = 16.4ms = 16,400,000ns`
`EAT = (1−2.5e−6)×100 + 2.5e−6×16,400,000 = 141ns`.

HW4 example: `t_mem=150ns`, clean 10ms, dirty 22ms, dirty 30%:
`t_pf = 0.7×10 + 0.3×22 = 13.6ms = 13,600,000ns`.
- `p=1/500,000=2e−6`: `EAT = 150 + 2e−6×(13,600,000−150) ≈ 177ns`.
- EAT ≤165ns: `150 + p×13,599,850 ≤165 ⇒ p ≤ 1.1029e−6`.

Rule of thumb: page fault rate must be tiny because fault service is ~10^5–10^6 times slower than memory access.

**Copy-on-Write (COW)**: after `fork()`, parent and child share pages marked COW (read-only); on write, OS copies only that page for writer. Parent retains original. Speeds fork; avoids copying pages child won't touch (especially before `exec()`).

## 4.2 Page replacement algorithms

Reference string examples:
- Standard (Ch 10): `7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1`; 3 frames: FIFO 15, OPT 9, LRU 12.
- Lab 9: `2,1,3,7,1,4,3,5,6,2,2,7,0,4,5,6,1`; 3 frames: OPT 12, FIFO 14, LRU 15.
- HW4: `7,6,4,1,7,1,4,2,4,1,3,2,7,0,4,2`; 3 frames: FIFO 14, LRU 12, OPT 8.

### FIFO
Replace oldest loaded page (queue). Simple. Suffers **Belady's anomaly** (more frames can cause more faults). Example lab 9: 3 frames 14 faults; 4 frames may be 10 faults (classic anomaly string `1,2,3,4,1,2,5,1,2,3,4,5`: 9 faults with 3 frames, 10 with 4 frames).

### OPT (Optimal)
Replace page not used for longest time in future (or never). Lowest faults; impossible in practice; benchmark. Ties allowed; total faults same despite multiple possible sequences.

### LRU (Least Recently Used)
Replace page whose last use was farthest in past (approximates OPT looking backward). Stack algorithm, no Belady anomaly. Implementation:
- **Counters**: each PTE has time-of-use; increment logical clock every reference; store clock in PTE; victim = smallest counter. Search table each time; write PTE each reference.
- **Stack**: keep stack of page numbers; referenced page removed and pushed to top; MRU top, LRU bottom; victim = bottom. Update many pointers per reference; no search for victim.

### LRU approximation
- **Reference bit**: hardware sets bit on reference; replace page with bit 0 if exists (coarse, no order among pages).
- **Second-chance / clock**: FIFO circular list + reference bit. If pointer's page bit=0 ⇒ replace; if bit=1 ⇒ clear to 0 and advance (second chance). Repeat. Can suffer Belady's anomaly.
- **Counting**: LFU (smallest reference count) / MFU (largest); not common.

### Belady / stack algorithms
- **Stack algorithm**: set of pages with n frames is always subset of set with n+1 frames. LRU and OPT are stack algorithms ⇒ no Belady's anomaly.
- FIFO, second-chance, random can suffer Belady's anomaly.

## 4.3 Frame allocation

- Minimum frames per process depends on instruction/operand pages (e.g. IBM 370 SS MOVE needed 6 pages: 6-byte instruction may span 2 pages + 2 pages source + 2 pages dest).
- **Fixed allocation**:
  - Equal: `m/n` frames per process.
  - Proportional: `ai = (si / S) × m`, where `si`=process size, `S`=sum sizes, `m`=total frames.
- **Global replacement**: victim from all frames (process can take frames from another); better throughput, variable per-process fault rate.
- **Local replacement**: victim only from process's own allocated frames; consistent, may waste memory.

## 4.4 Thrashing and working set

- **Thrashing**: process spending more time paging than executing; high fault rate; CPU utilization low; OS may increase multiprocessing and make it worse.
- Cause: `Σ locality sizes > total memory` / insufficient frames for current locality. Local replacement limits spread of thrashing.
- **Locality**: set of pages actively used together; program migrates across localities over time.
- **Working-set model**:
  - Window `Δ` = last Δ page references (moving window).
  - `WSSi` = number of distinct pages referenced in last Δ references for Pi.
  - `D = Σ WSSi` = total demand frames.
  - If `D > m` ⇒ thrashing; suspend/swap out one process.
  - `Δ` too small misses locality; too large includes multiple localities; `Δ=∞` = whole program.
- Tracking approximation: interval timer + reference bits. Example Δ=10,000, timer every 5,000, 2 bits per page; on interrupt copy/shift bits and clear; page in working set if any bit 1. More bits/smaller interval = more accurate, higher cost.
- **PFF (page-fault frequency)**: set acceptable fault-rate bounds; if too high give process more frames; if too low take a frame away.
- Working sets change over time; fault rate peaks/valleys correlate with locality transitions.

## 4.5 Page size / TLB reach / program structure

Page size trade-offs:
- Small page: less fragmentation, higher resolution, better locality match, but larger page tables and more faults.
- Large page: smaller page table, better TLB reach, less I/O count, but more fragmentation/I/O time.
- Power of 2, typically 4KB–4MB; grows over time; some systems multiple page sizes.

TLB reach = `TLB size × page size`. Ideal: process working set fits in TLB. Increase with larger pages or multiple page sizes.

Program structure example: `int data[128][128]`, each row = one page:
- Column-major `for j: for i: data[i][j]=0` ⇒ 16,384 page faults (each access different row/page).
- Row-major `for i: for j: data[i][j]=0` ⇒ 128 page faults.

---

# 5. Mass Storage (Ch 11, Lab 9)

## 5.1 Disk geometry and access time

```
Average rotational latency = (1/2) × (60 / RPM) seconds
Positioning/access time = average seek time + average rotational latency
Average I/O time = seek + latency + transfer_time + controller_overhead
Transfer time = bytes_to_transfer / transfer_rate
Effective bandwidth = bytes_transferred / total_time
```

Common conversions: `1 KB=2^10 B`, `1 MB=2^20 B`, `1GB=2^30 B`, `1TB=2^40 B`; `1 Gb/s = 2^30 bits/s` (watch bits vs bytes).

Example Ch 11: 7200 RPM (120 rps) ⇒ rotation 8.33ms, average latency 4.17ms; 5ms seek, 1Gb/s transfer, 4KB block, 0.1ms controller:
`5 + 4.17 + 0.0305 + 0.1 ≈ 9.3ms`; effective bandwidth `4KB/9.3ms ≈ 3.5 Mb/s`.

HW4 example: seek 5ms, 6000 RPM (rotation 10ms, avg latency 5ms), transfer 200MB/s, controller 0.2ms, 512KB = 0.5MB:
`transfer = 0.5MB / 200MB/s = 0.0025s = 2.5ms`;
`I/O time = 5 + 5 + 2.5 + 0.2 = 12.7ms`;
`effective bandwidth = 0.5MB / 0.0127s ≈ 39.4 MB/s`.

Random vs sequential: random 4KB reads pay seek+latency every time (low bandwidth); sequential large file pays one seek/latency then transfer at full rate.

## 5.2 SSD and tape

SSD: nonvolatile memory/flash (SLC/MLC), no moving parts, no seek/rotation, faster, lower power, more reliable; costlier per MB, lower capacity, finite write endurance; may connect directly to system bus or act as cache tier.
Magnetic tape: permanent, huge capacity, very slow random access; backup/archival only.

## 5.3 Disk scheduling algorithms

Request queue example (lab 9): cylinders 0–4999, head at **2150**, previous request **1280** (so moving toward higher cylinders), queue `2069, 1212, 2296, 2800, 544, 1618, 356, 1523, 4965, 3681`.

Sort: `356, 544, 1212, 1523, 1618, 2069, 2296, 2800, 3681, 4965`.

| Algorithm | Service order (from 2150) | Seek distance |
|---|---|---|
| FCFS | 2150→2069→1212→2296→2800→544→1618→356→1523→4965→3681 | **13011** |
| SSTF | 2150→2069→2296→2800→3681→4965→1618→1523→1212→544→356 | **7586** |
| SCAN (up to end 4999 then back) | 2150→2296→2800→3681→4965→(4999)→2069→1618→1523→1212→544→356 | **7492** |
| C-SCAN (up to 4999, return to 0, continue up) | 2150→2296→2800→3681→4965→(4999,0)→356→544→1212→1523→1618→2069 | **9917** |
| LOOK (only to 4965, reverse to lowest) | 2150→2296→2800→3681→4965→2069→1618→1523→1212→544→356 | **7424** |
| C-LOOK (to 4965, jump to 356, continue up to 2069) | 2150→2296→2800→3681→4965→356→544→1212→1523→1618→2069 | **9137** |

Lab 9 smaller example: head 50, direction left→right, queue `82,170,43,140,24,16,190`:
- FCFS 642
- SSTF 208
- SCAN (to 199 then back to 16) 332
- LOOK (to 190 then back to 16) 314
- C-SCAN (199 then 0 then 43) 391
- C-LOOK (190 then 16 then 43) 341

HW4 example: cylinders 0–1999, head 1043, previous 1210 (moving toward 0), queue `1470,912,1801,133,1288,607,1095,1956,480,54`:
- FCFS 8629
- SSTF 2995
- SCAN (to 0 then up to 1956) 2999
- C-LOOK (down to 54, return to 1956, down to 1095) 3752

Algorithm properties:
- **FCFS**: fair, simple, poor average seek; head moves wildly.
- **SSTF**: nearest request first (SJF-like), may starve distant requests, frequent direction changes.
- **SCAN**: elevator, no starvation, end-cylinder waiting, less uniform than C-SCAN.
- **LOOK**: SCAN only to last request; avoids unnecessary end travel.
- **C-SCAN**: one-direction service with circular return; more uniform wait; extra seek movement.
- **C-LOOK**: C-SCAN only to last request each direction.
- Choose default SSTF or LOOK; modular implementation. Performance depends on file allocation locality and directory/index placement.

## 5.4 RAID

- **RAID** = redundant array of independent disks; reliability via redundancy + performance via parallelism (striping).
- MTTF of an array of N disks ≈ single-disk MTTF / N; mirroring mean time to data loss ≈ `MTTF² / (2 × MTTR)` (for one mirrored pair with repair time MTTR).
- **Striping**: bit-level or block-level spreads across disks; improves throughput (load balancing for small accesses, parallel transfer for large); no reliability.
- **Levels**:
  - **RAID 0**: block striping, no redundancy; capacity N disks; failure of any disk loses data.
  - **RAID 1**: mirroring; capacity N/2; tolerates one failure per pair.
  - **RAID 1+0 / 0+1**: mirrored pairs striped / striped set mirrored; high performance + reliability; capacity N/2.
  - **RAID 4/5/6**: block-interleaved parity; RAID 5 distributed parity, tolerates 1 disk failure, capacity (N−1)/N; RAID 6 dual parity tolerates 2 failures, capacity (N−2)/N. Much less redundancy than mirroring.
- **Exam capacity example (HW4):** 6 × 2TB disks:
  - RAID 5: `(6−1)×2TB = 10TB` usable.
  - RAID 1+0: 3 mirrored pairs = `3×2TB = 6TB` usable.
- Other features: **snapshot** (logical point-in-time view), **replication** (sync/async remote writes), **hot spare** (standby disk automatically replaces failed disk/rebuilds).

---

# 6. File-System Interface (Ch 13, Lab 9)

## 6.1 File concept / operations

- File = named collection of related info on secondary storage; sequence of bytes/records; type defined by creator/user.
- Types: ordinary (text/source/binary/database), directory, special (character device: terminals/printers char-by-char; block device: disks/tapes in blocks).
- Attributes: name, identifier, type, location, size, protection, timestamps, owner/group, extended attributes/checksum.
- File operations: `create`, `write`, `read`, `seek/reposition`, `delete`, `truncate`, `open`, `close`.
- **Open-file bookkeeping**:

| Structure | Scope | Contains |
|---|---|---|
| per-process open-file table | each process | file descriptor/handle, pointer to system entry, file position pointer, access mode/rights |
| system-wide open-file table | system | copy of FCB/inode, disk location, file-open count (number of processes opening it) |
| directory structure cache | system | recently accessed directory info |
| mount table | system | mounted volumes |
| buffers | system | blocks being read/written |

- `open()` searches directory (or cache), copies FCB into system-wide table, creates per-process entry, returns descriptor. `close()` decrements open count; removes system entry when zero.
- `dup()` creates new fd referring to same open file entry; `lseek()` repositions file offset.

## 6.2 Access methods

- **Sequential**: `read next`, `write next`, `reset`, no read after last write (rewrite). Good for compiled/log files.
- **Direct/relative**: `read n`, `write n`, `position to n`, `rewrite n`; arbitrary relative block number. Good for databases.
- **Indexed**: index in memory points to data blocks; built on direct access; e.g. IBM ISAM (master index → secondary index blocks, file sorted by key), VMS indexed/relative files.

## 6.3 Directory structures

| Structure | Properties |
|---|---|
| Single-level | one directory all users; naming/grouping problems |
| Two-level | per-user directory; pathname required; same filename across users; no grouping |
| Tree | hierarchical; absolute/relative paths; working directory; `cd`, `mkdir`, `rm`; deleting dir deletes subtree |
| Acyclic graph | shared subdirs/files via links; aliasing; must avoid traversing shared structures twice; dangling pointers; cycle prevention |
| General graph | cycles allowed; need cycle detection or restrict links to files |

- Directory operations: search, create file, delete file, list, rename, traverse.
- Disk/partition/volume: disk divided into partitions/slices; can be raw or formatted; volume = partition containing file system; volume table of contents/device directory tracks FS info.

## 6.4 Mounting and sharing

- File system must be **mounted** at a mount point before access; unmounted volume attached to directory tree.
- Sharing: user IDs identify users; group IDs grant group rights; owner/group of file; NFS/network file sharing; distributed systems.

## 6.5 Protection (UNIX mode)

Access types: read, write, execute, append, delete, list.
UNIX three classes: **owner (u), group (g), public/other (o)**, each with `rwx` bits.
`chmod 754 game`:
- 7 = owner `rwx` (4+2+1)
- 5 = group `r-x` (4+0+1)
- 4 = other `r--` (4+0+0)
`chgrp G game` attaches group.

HW4 example: file `game`, owner alice, group staff, mode 754; bob in staff but not owner ⇒ bob gets group `r-x`: can read/execute, cannot write. A user neither alice nor staff gets other `r--`: read only, cannot write/execute. (Root bypasses; ignored.)

---

# 7. File-System Implementation (Ch 14, Lab 9)

## 7.1 Layers and structures

Layers (top→bottom logical view):
1. **Logical file system** — metadata, directory management, file name → FCB/handle, protection.
2. **File organization module** — logical block → physical block, free-space management, allocation.
3. **Basic file system** — generic block read/write, buffers/caches, memory allocation.
4. **I/O control / device drivers** — translate physical block commands to device-specific hardware commands; interrupt handlers.

**FCB (inode)**: unique identifier, permissions, owner, size, dates, pointers/location of data blocks, file type, link count.

**On-disk structures**:
- Boot control block (per volume): boot info (UFS boot block, NTFS partition boot sector).
- Volume control block (per volume): block count, free block count/pointers, block size, free FCB count/pointers (UFS superblock, NTFS master file table).
- Directory structure: names + inode numbers (per FS).
- Per-file FCB/inode.

**In-memory structures**:
- Mount table.
- Directory-structure cache.
- System-wide open-file table (FCB copy + open count).
- Per-process open-file table (pointer to system entry, file offset, access mode).
- Buffers.

**Basic syscalls**: `open(path, flags, mode)`, `read(fd, buf, count)`, `write(fd, buf, count)`, `lseek(fd, offset, whence)`, `close(fd)`, `dup(oldfd)`.
- `open` returns fd/handle; subsequent I/O uses per-process entry, no directory search.
- `read` returns 0 at EOF, -1 error.

## 7.2 Directory implementation

- **Linear list**: names + pointers; simple; linear search time; can cache recently used entries; can keep sorted or use B+ tree.
- **Hash table**: hash filename to location; faster lookup; collisions resolved by chaining; fixed table size; hash function depends on size.

## 7.3 Allocation methods

| Method | Directory entry | Direct access | External frag | Growth | Overhead/reliability |
|---|---|---|---|---|---|
| Contiguous | start block + length | Excellent | Yes | Hard (need space after end) | compaction costly; internal frag if overestimate/extent |
| Linked | first/last block | Poor (traverse chain) | No | Easy | pointer per block (e.g. 4B/512B = 0.78%); lost pointer breaks file |
| FAT | first block | Good if FAT cached | No | Easy | FAT table memory/disk; 0=free, EOF=end |
| Indexed | index block pointer(s) | Excellent | No | Easy | index block wasted for tiny file; pointer overhead; data may scatter |

- **Extent-based**: allocate contiguous extents (pointer + length); file = one or more extents; reduces need for one huge contiguous free chunk.
- **FAT (File Allocation Table)**: one entry per disk block, indexed by block number; directory entry gives first block; chain = `FAT[b]` gives next block; `EOF` ends; `0` = free; can cache in memory for direct access.
  - Example HW4: directory start 12; `FAT[12]=27, FAT[27]=5, FAT[5]=33, FAT[33]=18, FAT[18]=EOF` ⇒ blocks `12, 27, 5, 33, 18`.
  - Grow by one block: lowest free block 9 ⇒ `FAT[18]=9` (old EOF becomes pointer), `FAT[9]=EOF`.
  - Read 4th block (33): FAT cached ⇒ 0 disk reads to follow chain + 1 data read = **1**; plain linked allocation ⇒ read blocks 12, 27, 5 to follow pointers, then 33 = **4** disk reads.
- **Indexed allocation variants**:
  - **Linked index blocks**: chain multiple index blocks for large file.
  - **Multilevel**: first-level index → second-level index → data; e.g. 4KB block, 4B pointer ⇒ 1024 pointers/block; 2 levels ⇒ 1024² = 1,048,576 blocks = 4GB.
  - **Combined (UNIX UFS)**: inode has direct pointers + single indirect + double indirect + triple indirect.
- **Inode max size example (lab 9)**: 8KB blocks, 4B pointers ⇒ `2048` pointers per index block; 12 direct + single + double + triple:
  ```
  max = (12 + 2048 + 2048² + 2048³) × 8KB
      = (12 + 2048 + 4,194,304 + 8,589,934,592) × 8KB
      ≈ 64 TB
  ```
- **HW4 combined-index example**: 2KB blocks, 4B pointers ⇒ 512 pointers/block; 10 direct + single + double + triple:
  ```
  direct:   10 blocks                    = 20 KB
  single:   512 blocks                   = 1 MB
  double:   512² = 262,144 blocks        = 512 MB
  triple:   512³ = 134,217,728 blocks    = 256 GB
  total blocks = 10 + 512 + 262,144 + 134,217,728 = 134,480,394
  total bytes  = 134,480,394 × 2048 = 275,415,846,912 B ≈ 256.50 GB
  ```
  Offset (i) 15,000: direct (block index 7) ⇒ 1 disk read (data only, inode cached).
  Offset (ii) 1,000,000: single indirect (10×2048=20,480 first; single reaches 10 + 512 blocks ≈ 1.07MB) ⇒ 2 reads (single index + data).
  Offset (iii) 600,000,000: triple indirect (double covers up to ~537.9MB, so beyond) ⇒ 4 reads (triple + double + single + data).
  File size 5,263,360B = 2570 data blocks; 10 direct + 512 single = 522; remaining 2048 via double (needs 1 double-indirect block + 4 single-indirect blocks because 2048/512=4). Total index blocks = 1+1+4 = 6.

## 7.4 Free-space management

- **Bit vector / bitmap**: bit per block (`1=free`, `0=occupied`); easy to find first free or n consecutive; can be kept in memory; extra space. Example: 1TB disk, 4KB blocks ⇒ `2^40 / 2^12 = 2^28 bits = 32MB`.
- **Linked list**: first free block pointer; each free block points to next; easy to get one free block; hard to get contiguous; traversal expensive I/O.
- **Grouping**: first free block stores addresses of n free blocks; last of those points to next group.
- **Counting**: list of `(address of first free block, count of consecutive free blocks)`; good for contiguous/extent allocation.
- Bit-vector counting example (HW4): 32 bits `0000 1111 0001 1100 0000 0011 1111 0100` (1=free)
  - free indices: 4–7, 11, 12–13, 22–23, 24–27, 29
  - first free = **4**
  - counting runs: `(4,4), (11,1), (12,2), (22,2), (24,4), (29,1)`.

## 7.5 File-system misc

- Directory entry and file data on different cylinders causes excessive head movement; cache directory/index blocks.
- Contiguously allocated files give locality/low head movement; linked/indexed scatter blocks.
- Snapshot/replication/hot spare (storage-level, also Ch 11).

---

# 8. Protection (Ch 17)

## 8.1 Concepts

- Objects: hardware (CPU, memory segments, printers, disks, tape) and software (files, programs, semaphores).
- Protection: every object accessed correctly and only by authorised processes.
- **Mechanism vs policy**: mechanism = how; policy = what. Separating allows policy changes without mechanism changes.
- **Principle of least privilege**: just enough privileges to do the job; limits damage from bugs/abuse.
- **Protection rings**: hierarchical privilege; ring 0 innermost/full privileges; if `j < i` then `Di ⊆ Dj` (more privileged contains rights of less privileged). Gates (syscall/trap/interrupt) transfer rings. Hypervisor ring (VMM) / ARM TrustZone ring for crypto/secure element.
- **Domain**: generalisation of rings without hierarchy; set of access rights `{<object-name, rights-set>}`. Process executes in a domain specifying objects and operations allowed.
  - Domain switching dynamic or static; domain can be per user, per process, per procedure.

## 8.2 Access matrix

- Rows = domains; columns = objects; `Access[i,j]` = operations domain i may perform on object j.
- Process in domain Di may do op on object Oj only if op ∈ Access[i,j].
- Creating new object adds column with initial rights chosen by creator.
- Dynamic rights: add/delete entries; special rights:
  - **owner** — add/remove any right in object's column.
  - **copy (`*`)** — copy a right from another object in same column (object-to-object right propagation).
  - **control** — Di may modify Dj's access rights (row modification).
  - **transfer** — switch from Di to Dj.
- Revocation may be required when shared rights should be removed.

## 8.3 Implementation options

| Option | Structure | Pros | Cons |
|---|---|---|---|
| Global table | triples `<domain, object, rights>` | simple | large; cannot easily group objects/domains |
| ACL (per object) | each column = list `<domain, rights>` | matches user/object needs; easy to specify on object creation | determining all rights for a domain requires searching; every access checks list |
| Capability list (per domain) | each row = list `(object, rights)`; capability = pointer/name | easy local check for process; possession = access | revocation difficult; capability list must be OS-protected/not user-modifiable |
| Lock-key | object has locks `(L, α)`; domain has keys `K`; match key to lock | flexible compromise; keys can be passed; easier revocation | depends on key length; OS manages lists |

- Most systems use combination of ACLs and capabilities.
- Access matrix is sparse; ACL discards empty entries; capability list associated with domain and protected by OS; lock-key is compromise.

---

# 9. Lab / Coding API Templates

## 9.1 Pthreads basics

```c
#include <pthread.h>

void *worker(void *arg) {
    int *p = (int *)arg;         /* cast void* back to real type */
    /* ... */
    return NULL;
}

int main(void) {
    pthread_t t0, t1;
    int x = 42;
    pthread_create(&t0, NULL, worker, &x);
    pthread_create(&t1, NULL, worker, &x);
    pthread_join(t0, NULL);
    pthread_join(t1, NULL);
    return 0;
}
```

Compile: `gcc program.c -o program -lpthread`.

## 9.2 Mutex protecting a counter (lab 6 sample)

```c
unsigned int counter = 0;
#define TOTAL_ITERATIONS 5000

void *add(void *arg) {
    int i;
    pthread_mutex_t *m = (pthread_mutex_t *)arg;
    for (i = 0; i < TOTAL_ITERATIONS; i++) {
        pthread_mutex_lock(m);
        ++counter;
        pthread_mutex_unlock(m);
    }
    return NULL;
}

int main(void) {
    pthread_t tid1, tid2;
    pthread_mutex_t mutex;
    pthread_mutex_init(&mutex, NULL);
    pthread_create(&tid1, NULL, add, &mutex);
    pthread_create(&tid2, NULL, add, &mutex);
    pthread_join(tid1, NULL);
    pthread_join(tid2, NULL);
    printf("final counter = %u\n", counter);  /* 10000 */
    pthread_mutex_destroy(&mutex);
    return 0;
}
```

## 9.3 Semaphore producer/consumer

```c
#include <pthread.h>
#include <semaphore.h>
#define N 8

sem_t mutex, full, empty;
int buffer[N];

void init(void) {
    sem_init(&mutex, 0, 1);
    sem_init(&full,  0, 0);
    sem_init(&empty, 0, N);
}

void *producer(void *arg) {
    for (;;) {
        item = produce();
        sem_wait(&empty);
        sem_wait(&mutex);
        insert(item);
        sem_post(&mutex);
        sem_post(&full);
    }
}

void *consumer(void *arg) {
    for (;;) {
        sem_wait(&full);
        sem_wait(&mutex);
        item = remove();
        sem_post(&mutex);
        sem_post(&empty);
        consume(item);
    }
}
```

For buffer of 8 slots initially holding 3 jobs: `mutex=1, empty=5, full=3`.

## 9.4 Condition variable pattern

```c
pthread_mutex_t m = PTHREAD_MUTEX_INITIALIZER;
pthread_cond_t cv = PTHREAD_COND_INITIALIZER;
int ready = 0;

/* producer */
pthread_mutex_lock(&m);
ready = 1;
pthread_cond_signal(&cv);
pthread_mutex_unlock(&m);

/* consumer */
pthread_mutex_lock(&m);
while (!ready) {
    pthread_cond_wait(&cv, &m);
}
pthread_mutex_unlock(&m);
```

## 9.5 Readers–writers (pthread mutex version)

```c
pthread_mutex_t rw_mutex, mutex;
int read_count = 0;

/* writer */
pthread_mutex_lock(&rw_mutex);
/* write */
pthread_mutex_unlock(&rw_mutex);

/* reader */
pthread_mutex_lock(&mutex);
read_count++;
if (read_count == 1)
    pthread_mutex_lock(&rw_mutex);
pthread_mutex_unlock(&mutex);

/* read */

pthread_mutex_lock(&mutex);
read_count--;
if (read_count == 0)
    pthread_mutex_unlock(&rw_mutex);
pthread_mutex_unlock(&mutex);
```

## 9.6 PA3 simplified memory manager (first-fit + coalescing)

Block layout: `MetaData` (9 bytes packed: `size_t size` + `char status`), then data. `size` = data bytes only.

```
block_start -> [ MetaData (9B) ][ data (md->size bytes) ]
next block  =  block_start + 9 + md->size
```

Packed struct and traversal:

```c
struct __attribute__((__packed__)) MetaData {
    size_t size;
    char status;       /* 'f' free, 'o' occupied */
};
const size_t meta_data_size = sizeof(struct MetaData); /* 9 */

void *cur = heap_start;
void *break_point = mm_sbrk(0);
while (cur < break_point) {
    struct MetaData *md = (struct MetaData *)cur;
    /* inspect or act on md */
    cur += meta_data_size + md->size;
}
```

`mm_malloc(size)` first-fit:
- Scan blocks; if `md->status == 'f' && md->size >= size`, candidate.
- Splitting condition: `md->size >= size + meta_data_size + 1` (need room for new metadata + at least 1 data byte):
  - Allocate front: set old block status `'o'`, size `size`; create new free `MetaData` at `block_start + 9 + size` with `size = old_size - size - 9`, status `'f'`.
- If not big enough to split, use whole block (`status='o'`).
- If no fit, grow heap with `mm_sbrk` for `size + meta_data_size`:
  - old break = new block start; `mm_sbrk(size + meta_data_size)`; set metadata size=size, status='o'; return block_start+9.
- `mm_free(p)`: metadata at `p - 9`; set status='f'.
- `mm_combine_nearby_free()`: walk heap; if current free and next free, merge: `current.size += meta_data_size + next.size`, keep current metadata (next becomes inside merged data); continue until no merge; preserve last block/break.

## 9.7 PA1/PA2 reminders (already in older cheat sheet)

- PA1: shell built-ins `cd`/`exit`; `fork`+`execvp` external; `open`+`dup2` redirection; N-stage pipes with `pipe(fd[N-1][2])`, close unused ends, `wait` all; no `system()`/`popen()`.
- PA2: MLFQ with N queues, last queue FCFS; new arrivals to Q0; higher-priority non-empty queue runs; Q0 not preempted by new arrivals; preempted lower-queue job returns to front with remaining quantum; merge consecutive same-process Gantt intervals.

---

# 10. Rapid-fire formulas and numbers

| Topic | Formula / fact |
|---|---|
| Race condition | result depends on interleaving of concurrent accesses |
| CS requirements | mutual exclusion, progress, bounded waiting |
| Peterson | `flag[i]=true; turn=j; while(flag[j]&&turn==j);` for 2 processes |
| Test-and-set bounded wait | cyclic scan of `waiting[]`, handoff to next waiting process |
| Semaphore blocking impl | `wait`: `value--`; if `<0` enqueue/block. `signal`: `value++`; if `<=0` wake one |
| Negative semaphore | `|value|` = number waiting |
| Bounded buffer | `mutex=1, full=0, empty=n`; resource wait before mutex wait |
| Readers–writers | `rw_mutex=1, mutex=1, read_count=0`; first reader locks rw_mutex, last unlocks |
| Deadlock conditions | mutual exclusion, hold & wait, no preemption, circular wait |
| RAG | no cycle ⇒ no deadlock; single instance cycle ⇒ deadlock; multi-instance cycle ⇒ possible |
| Banker's | `Need = Max − Allocation`; safe if `Need_i ≤ Work` sequence exists; unsafe possible future deadlock |
| Safety Work update | `Work += Allocation_i` after choosing Pi |
| Request checks | Request ≤ Need, Request ≤ Available, pretend allocate, run safety; restore if unsafe |
| Detection multi-instance | `Request_i ≤ Work`; unfinished processes are deadlocked |
| Address binding | compile, load, execution time; logical vs physical |
| Base/limit | physical = base + logical; if logical ≥ limit ⇒ trap |
| First/best/worst-fit | first big enough / smallest big enough / largest |
| External vs internal frag | scattered holes vs wasted inside allocated block |
| Segmentation | `<seg, offset>`; check `offset < limit`; physical = base + offset |
| Paging split | `m` bits = `p` page bits + `d` offset bits; page size = 2^d; pages = 2^p |
| Page table size | `2^p × PTE bytes` |
| Physical address | `frame × page_size + offset` |
| TLB EAT | `α(ε+t) + (1−α)(ε+2t)` |
| Two-level paging | outer `p1`, inner `p2`, offset `d`; inner tables on demand |
| Two-level table size | inner tables needed = ceil(pages / entries_per_inner_table) |
| Demand paging EAT | `(1−p)×t_mem + p×t_fault` |
| Dirty fault mix | `t_fault = p_clean×t_clean + p_dirty×t_dirty` |
| COW | fork shares pages; copy only on write |
| FIFO | oldest page; Belady anomaly possible |
| OPT | farthest future; benchmark; stack algorithm |
| LRU | least recently used; stack algorithm; counters or stack |
| Second-chance | FIFO + reference bit; bit 1 ⇒ clear and advance |
| Working set | pages in last Δ refs; `D = Σ WSSi`; `D > m` ⇒ thrash |
| Frame proportional | `ai = (si / S) × m` |
| PFF | high fault rate ⇒ more frames; low ⇒ fewer |
| TLB reach | `TLB entries × page size` |
| Disk latency | `average latency = 0.5 × 60/RPM` seconds |
| Disk I/O time | `seek + latency + transfer + controller` |
| Disk transfer | `bytes / transfer_rate` |
| SSD | no seek/rotation; faster; expensive; limited writes |
| RAID 0 | striping, no redundancy |
| RAID 1 | mirroring, usable N/2 |
| RAID 5 | distributed parity, usable (N−1)/N, tolerates 1 failure |
| RAID 6 | dual parity, usable (N−2)/N, tolerates 2 failures |
| RAID 1+0 | mirrored pairs striped, usable N/2 |
| Disk scheduling | FCFS, SSTF, SCAN, LOOK, C-SCAN, C-LOOK |
| File attributes | name, id, type, location, size, protection, timestamps |
| Open file tables | per-process (offset, access, pointer) + system-wide (FCB copy, open count) |
| Directory types | single/two/tree/acyclic/general graph |
| Contiguous alloc | start+length; fast; external frag/growth |
| Linked alloc | chain of blocks; no external frag; poor direct access |
| FAT | one table entry per block; cached for direct access; 0 free, EOF end |
| Indexed alloc | index block; multilevel/combined |
| Combined inode max | `(direct + pointers + pointers² + pointers³) × block_size` |
| Bitmap free space | 1 bit/block; 1=free or occupied as specified; check convention |
| Counting free space | `(first block, run length)` pairs |
| Protection | objects, domains, access rights `<object, rights-set>` |
| Rings | ring 0 most privileged; `j<i ⇒ Di⊆Dj` |
| Access matrix | rows domains, columns objects; ACL = columns; capability = rows |
| Special rights | owner, copy, control, transfer |
| Lock-key | object locks, domain keys; match grants access |
| chmod 754 | owner rwx, group r-x, other r-- |

---

# 11. Last-minute traps

1. **Semaphore order**: always `wait(resource_count)` before `wait(mutex)`; reversing causes deadlock.
2. **`pthread_cond_wait`**: releases mutex, reacquires before returning; use `while (!cond)`.
3. **Banker's**: `Need = Max − Allocation`; do NOT subtract Request from Max; check `Request ≤ Need` first, then `Request ≤ Available`; restore all three arrays if unsafe.
4. **Unsafe ≠ deadlocked**: unsafe means possibility of future deadlock.
5. **RAG cycle with multiple instances** is not proof of deadlock; with single instance it is.
6. **Paging vs segmentation**: paging fixed size/internal frag; segmentation variable/logical units/external frag; segmentation check offset < limit; paging check valid bit.
7. **TLB miss** costs page-table access(es) plus data access; multi-level paging adds one memory access per level on miss. TLB lookup time often spent on both hit/miss (check wording).
8. **Page-table size bits**: PTE may include flags; physical frame bits = PTE bits − flags. Two-level split: inner table entries = page_size / PTE_size; inner index bits = log2(entries); offset bits = log2(page_size); outer bits = total − inner − offset.
9. **Demand paging EAT**: use same time units (ns vs ms); include dirty probability; p is probability per access.
10. **Page replacement**: identify whether frames start empty; count initial loads as faults; tie-breaking for OPT; Belady anomaly only FIFO/second-chance/random (not LRU/OPT). Second-chance clears reference bit and gives second chance rather than evicting.
11. **Working set**: window `Δ` includes current reference and previous `Δ−1` refs; distinct pages only; `D > total frames` ⇒ thrash.
12. **Disk scheduling direction**: use previous request vs current head to determine initial direction; SCAN goes to **end of disk**, LOOK only to last request; C-SCAN returns to 0/end without servicing; C-LOOK jumps to opposite extreme pending request. Count optional endpoint stop movement if problem says so.
13. **Disk time units**: RPM → rotations/sec = RPM/60; average latency = half rotation; transfer rate units and MB vs Mb; 1 MB = 2^20 B in this course unless stated.
14. **RAID capacity**: RAID 5 loses one disk; RAID 1+0 loses half; RAID 6 loses two.
15. **File offsets**: direct covers first `direct_count × block_size` bytes; single indirect covers next `ptr_per_block × block_size`; check boundary carefully. Disk reads include data block; inode assumed cached per question.
16. **FAT**: directory entry stores first block; follow FAT chain; writing/growing updates old last entry to new block and new block to EOF.
17. **Free-space bitmap**: check convention `1=free` vs `0=free`; follow the problem statement.
18. **UNIX protection**: 3 octal digits `owner group other`; each digit = r(4)+w(2)+x(1); non-owner group match uses group bits even if also owner? Owner bits take precedence; group only if not owner.
19. **Protection matrix**: ACL per object = column; capability per domain = row; owner/copy affect columns, control affects rows, transfer switches domains.
20. **Code questions**: check return/error handling, cast `void*` appropriately, close unused pipe ends, join threads, destroy primitives; never busy-wait when condition variable expected unless asked.
