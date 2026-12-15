# COMP 3511 — HW3/HW4 Coverage Audit and Extra Practice Questions (Ch 6–17)

This file maps what **HW3** and **HW4** already test, finds the gaps for Chapters 6–17 + Labs 6–9, and gives extra questions with brief answers.

> HW1/HW2 mainly cover Chapters 1–5 (OS basics, processes/threads, CPU scheduling) and are already covered by [[COMP3511_Exam_Review]]. HW3/HW4 are the relevant memory/sync/file-system homework.

---

## 1. What HW3 and HW4 already cover

### HW3
| HW3 question | Topic(s) covered | Lab link |
|---|---|---|
| MC1 | Race condition on single CPU; interleaving | Lab 6 |
| MC2 | Semaphore ordering (`S=0`, signal after A, wait before B) | Lab 6 |
| MC3 | Solaris adaptive mutex when owner not running → block | Ch 7 |
| MC4 | `pthread_cond_wait` releases/reacquires mutex | Ch 7 / Lab 6 |
| MC5 | Readers–writers second variation (writer preference) | Ch 7 |
| MC6 | Prevention: request all resources before execution eliminates hold-and-wait | Ch 8 |
| MC7 | RAG cycle with multiple instances only implies possibility | Ch 8 |
| MC8 | Unsafe state = possible deadlock, not proof already deadlocked | Ch 8 |
| MC9 | Multi-instance detection uses `Request_i ≤ Work` | Ch 8 |
| MC10 | Resource preemption recovery: include rollback count to avoid starvation | Ch 8 |
| 2.1 | Interleaved updates: all possible final values; lost update trace | Lab 6 |
| 2.2 | `test_and_set` spinlock; return values; no bounded waiting | Ch 6 / Lab 6 |
| 2.3 | Semaphore blocking implementation trace; negative value meaning | Ch 6 / Lab 6 |
| 3.1 | Bounded buffer with initial values, semaphore blanks, deadlock from wrong lock order | Ch 7 / Lab 6 |
| 3.2 | Readers–writers blocking, last reader release, writer starvation | Ch 7 / Lab 6 |
| 4 | Banker's algorithm: Need matrix, safe sequence, request grant/deny and restore state | Ch 8 / Lab 7 |

**HW3 misses / only touches lightly:**
- Peterson's algorithm proof/code; condition variables (only one MC); monitor/happens-before concepts; semaphore ordering with 3+ threads; producer–consumer with multiple producers/consumers; writer-preference readers–writers construction.
- Deadlock prevention scenarios beyond hold-and-wait; deadlock avoidance with **resource-allocation graph claim edges** (single instance); deadlock **detection algorithm** multi-instance and **wait-for graph**; resource-allocation graph drawing/cycle interpretation; recovery process-termination criteria.
- Lab 7's Banker's 4-resource plus request examples; segmentation/contiguous allocation (these are in HW4/lab7 but not HW3).

### HW4
| HW4 question | Topic(s) covered | Lab link |
|---|---|---|
| MC1 | Base/limit register trap when logical ≥ limit | Ch 9 |
| MC2 | First-fit/best-fit/worst-fit hole selection | Ch 9 / Lab 7 |
| MC3 | Internal fragmentation calculation (4KB pages, 51,350B) | Ch 9 |
| MC4 | Copy-on-write on fork + child write | Ch 10 |
| MC5 | Belady's anomaly (FIFO) | Ch 10 / Lab 9 |
| MC6 | TLB reach = entries × page size | Ch 10/9 |
| MC7 | RAID 5 and RAID 1+0 usable capacity | Ch 11 |
| MC8 | SSTF starvation of distant request | Ch 11 / Lab 9 |
| MC9 | `chmod 754` permission interpretation | Ch 13 |
| MC10 | Per-process vs system-wide open-file table (file offset) | Ch 14 |
| 2.1 | Paging address translation, invalid page trap, bit split, page table entries | Ch 9 / Lab 8 |
| 2.2 | Two-level paging bit split, page-table memory, TLB EAT / minimum hit ratio | Ch 9 / Lab 8 |
| 3.1 | FIFO/LRU/OPT page replacement trace and fault counts | Ch 10 / Lab 9 |
| 3.2 | Demand paging EAT with dirty probability; max fault rate | Ch 10 / Lab 9 |
| 3.3 | Working set at times, thrashing decision/suspend | Ch 10 / Lab 9 |
| 4.1 | Disk average I/O time and effective bandwidth | Ch 11 / Lab 9 |
| 4.2 | FCFS, SSTF, SCAN, C-LOOK seek distances/orders | Ch 11 / Lab 9 |
| 5.1 | Combined indexed allocation max file size, offset pointer/read counts, data/index block count | Ch 14 / Lab 9 |
| 5.2 | FAT chain, growth, cached vs linked read count | Ch 14 |
| 5.3 | Bit-vector free space and counting runs | Ch 14 |

**HW4 misses / only touches lightly:**
- Address binding stages; dynamic relocation; compaction; segmentation architecture/address translation/protection/sharing; external vs internal fragmentation concept.
- Multi-level paging beyond 2-level, hashed page tables, TLB replacement/wired entries, PTE flag fields, shared pages, Intel IA-32/x86-64/ARM specifics.
- Demand paging page-fault handling steps, prepaging, free-frame list/zero-fill-on-demand, COW details (one MC only), page replacement SECOND-CHANCE/clock, LRU implementation (counters/stack), LFU/MFU, global vs local allocation, proportional allocation, PFF, TLB reach formula (MC only), program structure locality example.
- Disk geometry terms (platter/track/sector/cylinder), transfer time with units, SSD/tape comparison, LOOK/C-SCAN/C-LOOK, disk scheduling comparison/fairness, RAID 0/1/2/3/4/6, bit-level striping, mirroring MTTF/MTTR, snapshot/replication/hot spare.
- File concept/attributes/operations, access methods (sequential/direct/indexed), directory structures (single/two/tree/acyclic/general), mounting, file sharing, ACLs/Windows.
- File-system layers, boot/volume control blocks, directory implementation (linear/hash), extent-based allocation, linked allocation details, indexed multilevel/linked schemes beyond combined calc, free-space linked/grouping methods, `open/read/write/lseek/close/dup` semantics.
- **Chapter 17 entirely**: goals, least privilege, rings, domains, access matrix, copy/owner/control/transfer rights, ACL/capability/lock-key implementations.
- Coding questions: no C/pthread/semaphore/condvar code writing; no PA3 memory-manager exercise in HW.

---

## 2. Extra questions to do (prioritised)

Do these after reworking HW3/HW4 mistakes. Brief answers follow each question so you can self-check.

### Priority A — high-yield gaps

**A1. Peterson's algorithm.**
(a) Show why mutual exclusion holds. (b) Show why bounded waiting holds. (c) What happens if `turn = j` is moved before `flag[i] = true`? Does mutual exclusion still hold? Justify.

*Answer:* (a) If both in CS, both flags true and each must have seen `turn` not equal to itself; impossible since `turn` has one value, only the last writer's turn lets one pass. (b) If Pi is waiting, `flag[j] && turn==j`. When Pj exits, it sets `flag[j]=false`; if Pj immediately re-enters, it sets `turn=i`; Pi can enter after at most one Pj entry. (c) Moving `turn=j` before `flag[i]=true` can break mutual exclusion: both could set turn then flags such that both see the other's flag false at the wrong moment; ordering of flag then turn is essential.

**A2. Bounded-waiting `test_and_set` lock.**
Given `n=3`, `lock=false`, `waiting={false,false,false}`: P0 is in CS, P1 and P2 are spinning in entry. Trace what happens when P0 exits: which variable does P0 set, and which process enters next? What if P1 was not yet waiting and P2 was?

*Answer:* P0 scans `j=(0+1)%3=1`; if `waiting[1]` true, sets `waiting[1]=false` (unblocks P1) rather than `lock=false`; P1's `while(waiting[1] && key)` exits and enters CS. If P1 not waiting, scan continues to P2 and unblocks P2; if none waiting, `lock=false`. Any waiter enters within n−1 turns.

**A3. Condition variables.**
Give the bug in this consumer code and fix it:
```c
pthread_mutex_lock(&m);
if (!ready) pthread_cond_wait(&cv, &m);
/* use ready data */
pthread_mutex_unlock(&m);
```
Why must the signaller hold the mutex when setting `ready=1` and calling `signal`?

*Answer:* Use `while (!ready)` because of spurious wakeups and because another consumer may consume the condition between wakeup and reacquiring mutex. Signaller should hold mutex so updating `ready` and signalling is not interleaved with a waiter checking `ready` and sleeping (avoids lost wakeup); `pthread_cond_wait` atomically releases mutex while sleeping.

**A4. Readers–writers writer preference.**
Using semaphores `rw_mutex=1`, `mutex=1`, `read_count=0`, add a `turnstile` semaphore (init 1) so that once a writer arrives, new readers wait. Write reader/writer skeletons. Does this risk starving readers? Explain.

*Answer:*
```
Writer: wait(turnstile); wait(rw_mutex); write; signal(rw_mutex); signal(turnstile);
Reader: wait(turnstile); wait(mutex); read_count++; if(read_count==1) wait(rw_mutex);
        signal(mutex); signal(turnstile); read; wait(mutex); read_count--;
        if(read_count==0) signal(rw_mutex); signal(mutex);
```
Once a writer holds `turnstile`, new readers block behind it; existing readers drain, last releases `rw_mutex`, writer proceeds. Continuous writers can starve readers (writer preference).

**A5. Deadlock detection.**
A system has 3 processes, 3 resource types A(4), B(2), C(3). Snapshot:
`Allocation: P0=(0,1,1), P1=(2,0,0), P2=(1,1,2)`;
`Request: P0=(2,0,0), P1=(1,0,1), P2=(0,1,0)`;
`Available=(0,0,0)`.
Run the detection algorithm and state which processes are deadlocked.

*Answer:* `Work=(0,0,0)`; Finish initially false for P0–P2 (all allocate >0). P0 Request (2,0,0) not ≤ Work; P1 (1,0,1) not; P2 (0,1,0) not. No process can finish ⇒ all P0,P1,P2 deadlocked. (If Request had been ≤ Work for one, add its Allocation and continue.)

**A6. RAG / wait-for graph.**
(a) Draw/translate a RAG into a wait-for graph for single-instance resources. (b) A RAG with multiple instances has a cycle `P1→R1→P2→R2→P1`. Is the system necessarily deadlocked? Explain using an extra process/instance.

*Answer:* (a) For each request edge `Pi→Rj` where `Rj` is held by `Pk`, add wait-for edge `Pi→Pk`; cycle in wait-for graph ⇔ deadlock for single instance. (b) No. Example: cycle exists but an instance of R2 is also held by P4 which is not waiting and will release it, breaking the cycle; only possibility of deadlock unless all instances are held within waiting cycle.

**A7. Deadlock prevention scenarios.**
State which necessary condition each policy removes:
(a) A process must request all resources at start and make no requests while holding any.
(b) All resources numbered; processes must request in increasing number order.
(c) If a requested resource is unavailable, a process releases all held resources and restarts later.
(d) Making a read-only file shareable by multiple readers.

*Answer:* (a) hold-and-wait; (b) circular wait; (c) no preemption; (d) mutual exclusion.

**A8. Segmentation & sharing.**
Segment table: `0:(base=1000,limit=400)`, `1:(base=2500,limit=300)`, `2:(base=4000,limit=100)`.
Translate `<0,250>`, `<1,300>`, `<2,99>`, `<1,20>`. How can two processes share code segment 0, and what protection bit should it have?

*Answer:* `<0,250>→1250`; `<1,300>` illegal (`offset == limit`); `<2,99>→4099`; `<1,20>→2520`. Shared code: both segment tables point segment entry to same base region; mark read-only/execute-only (reentrant), keep each process's data segment private/read-write.

**A9. Multi-level paging + TLB.**
A 48-bit virtual address system uses 4KB pages and 8B PTEs, 4-level paging.
(a) How many bits in each level index and offset? (b) How many entries in one page table? (c) If TLB hit ratio is 98%, TLB lookup 2ns, memory access 80ns, compute EAT (4 levels on miss).

*Answer:* (a) offset=12; PTE 8B ⇒ entries per table = 4096/8 = 512 = 2^9 ⇒ each level index 9 bits; four levels = 36 bits; 48−12−36=0, so address splits 9/9/9/9/12. (b) 512 entries. (c) hit = 2+80=82ns; miss = 2 + 4×80 + 80 = 402ns; EAT=0.98×82+0.02×402 = 80.36+8.04=88.4ns.

**A10. Second-chance page replacement.**
3 frames initially empty; reference string `A,B,C,D,A,B,D,C,B,A`; use FIFO with reference bit (second-chance). Trace and count faults. Compare with FIFO.

*Answer:* Similar to lab 9: A,B,C faults (3); D replaces A (fault 4); A replaces B? Let's trace carefully:
Frames with ref bits, pointer FIFO order A(0),B(0),C(0), hand at A.
- A: fault, load A(1) [A]
- B: fault, load B(1) [A,B]
- C: fault, load C(1) [A,B,C]
- D: fault; hand at A, A bit1→0 give second chance, hand B; B bit1→0, hand C; C bit1→0, hand A; A bit0→replace with D(1). Frames [D,B,C]? If order keeps slots A->D, B, C. Queue concept hand advances. 
- A: reference D? A not in memory (was replaced) => fault; hand at B: B bit1→0, C bit1→0, D bit1→0, B bit0→replace with A(1) [D,A,C].
- B: not in memory? B was replaced => fault; hand C: C bit1→0, D bit1→0, A bit1→0, C bit0→replace with B(1) [D,A,B].
- D: hit, set D bit 1.
- C: not in memory (replaced) => fault; hand D? D bit1→0, A bit1→0, B bit1→0, D bit0→replace with C(1) [C,A,B].
- B: hit, set B=1.
- A: hit, set A=1.
Faults: A,B,C,D,A,B,C = 7? Let's count: A(1) B(2) C(3) D(4) A(5) B(6) D hit C(7) B hit A hit => 7 faults. FIFO without ref bits: A,B,C,D(replace A),A(replace B),B(replace C),D hit? Wait FIFO queue after D [B,C,D], A fault replace B [C,D,A], B fault replace C [D,A,B], D hit, C fault replace D [A,B,C], B hit, A hit => faults A,B,C,D,A,B,C =7. Same here, but second chance can differ on other strings; key point is it may avoid replacing recently referenced page by clearing bit/advancing.

**A11. LRU stack vs counter.**
For reference string `1,2,3,1,4,2` with 3 frames, give LRU fault count and show stack contents after each reference.

*Answer:* Stack (top=MRU):
1:[1]; 2:[2,1]; 3:[3,2,1]; 1 hit→[1,3,2]; 4 fault evict LRU 2→[4,1,3]; 2 fault evict LRU 3→[2,4,1]. Faults: 1,2,3,4,2 = 5 (hits at 1). Check: references 1,2,3 faults=3; 1 hit; 4 fault=4; 2 fault=5.

**A12. Frame allocation and thrashing.**
Process sizes 10, 30, 60 (total 100), total frames m=64. (a) Proportional allocation. (b) If total demand working sets are 15, 30, 20 with 64 frames, is thrashing expected? What action? (c) Difference between global and local replacement.

*Answer:* (a) a1=10/100×64≈6.4, a2=19.2, a3=38.4 (round consistently e.g. 6,19,38 or exact fractions). (b) D=15+30+20=65 > 64 ⇒ thrashing expected; suspend/swap out one process to reduce D ≤ 64. (c) Global: victim any frame in system (process can steal frames from others); better throughput, variable fault rate. Local: victim only from own allocated frames; consistent, may underutilise memory.

**A13. Disk scheduling with direction.**
Disk 0–999, head at 300, previous request 400 (moving toward 999). Queue: `120, 450, 700, 250, 800, 50`.
Give orders/total seek distances for FCFS, SSTF, SCAN, LOOK, C-SCAN, C-LOOK.

*Answer:* Sorted: 50,120,250,450,700,800. Direction up.
- FCFS: 300→120(180)→450(330)→700(250)→250(450)→800(550)→50(750)=2510.
- SSTF: 300→250(50)→120(130)→50(70)→450(400)→700(250)→800(100)=1000.
- SCAN up to 999 then down to 50: (999−300)+(999−50)=699+949=1648. Order 300,450,700,800,(999),250,120,50.
- LOOK up to 800 then down to 50: (800−300)+(800−50)=500+750=1250. Order 300,450,700,800,250,120,50.
- C-SCAN up to 999, return 0, up to 250: (999−300)+(999−0)+(250−0)=699+999+250=1948. Order 300,450,700,800,(999,0),50,120,250.
- C-LOOK up to 800, jump to 50, up to 250: (800−300)+(800−50)+(250−50)=500+750+200=1450. Order 300,450,700,800,50,120,250.

**A14. RAID + storage reliability.**
(a) 8 disks of 4TB each: usable capacity for RAID 0, RAID 1, RAID 5, RAID 6, RAID 1+0. (b) Single disk MTTF 200,000h, MTTR 20h for RAID 1 pair; compute mean time to data loss. (c) What is a hot spare / snapshot / replication?

*Answer:* (a) RAID0=32TB; RAID1=16TB; RAID5=(8−1)×4=28TB; RAID6=(8−2)×4=24TB; RAID1+0=16TB. (b) MTTF²/(2×MTTR) = (2e5)²/(40)= 1e9 h ≈114,000 years (assuming independent failures and pair repair). (c) Hot spare = standby disk automatically rebuilds failed array; snapshot = point-in-time logical view for recovery; replication = automatic duplicate writes locally/remotely, sync or async, for redundancy/disaster recovery.

**A15. File system directory/mount/open tables.**
(a) Compare single-level, two-level, tree, acyclic-graph and general-graph directories with one strength and one problem each. (b) What does `open()` do to the system-wide and per-process open-file tables? (c) Why is per-process file offset separate from system-wide file data?

*Answer:* (a) Single: simple/global naming collision; Two-level: per-user isolation/path needed, no grouping; Tree: hierarchy/grouping, deleting directory deletes subtree; Acyclic: sharing via links, dangling pointers/cycles must be prevented; General: flexible sharing/cycles need detection. (b) Search directory/cache for file; if not open, copy FCB/inode into system-wide table, set open count 1; add per-process entry with pointer to system entry, offset, access mode; return fd. If already open, increment open count and create per-process entry pointing to same system entry. (c) Two processes can open same file independently and read at different positions; file offset is per-process, while FCB/open count is shared.

**A16. Free-space grouping/counting and linked allocation.**
(a) Disk blocks 0–19; free blocks: 2,3,4, 9, 14,15. Represent using bitmap, counting pairs, and linked list. (b) With linked allocation and 1KB blocks, how many disk accesses to read byte 5000 if directory entry cached? (c) Why is FAT better for direct access than plain linked allocation?

*Answer:* (a) Bitmap `00111000010000110000` (1=free) if index 0 first; counting `(2,3),(9,1),(14,2)`; linked list first free 2→3→4→9→14→15→EOF. (b) 5000/1024=4.88 ⇒ block index 4 (5th block), must read blocks 0,1,2,3 to follow pointers then block 4 = 5 disk accesses (including data block); if byte within first block 1 access. (c) FAT stores all next-block pointers in one in-memory-cacheable table; can follow chain without disk reads of intermediate data blocks, then read target block once.

**A17. Protection access matrix.**
Domains D1,D2,D3; objects F1,F2,process P1. Matrix:
`D1: F1 {read,write}, F2 {read}; D2: F1 {read}, F2 {read,execute}; D3: F2 {*copy}, P1 {control}`.
(a) Is this ACL or capability representation? (b) What does `*copy` on F2 in D3 mean? (c) What does `control` on P1 in D3 mean? (d) Explain rings: if ring 2 and ring 0 domains, which rights are superset?

*Answer:* (a) Matrix can be viewed both ways: rows are capability lists for domains, columns are ACLs for objects. (b) D3 can copy its F2 rights to another object in same column/object type (copy right). (c) D3 can modify access rights in domain P1's row (control over another domain). (d) Ring 0 is most privileged; if `j<i`, `Di ⊆ Dj`; ring 0 has superset of ring 2's rights.

**A18. Coding: 3-thread strict order with pthread mutex + condvar or semaphores.**
Write a C/pthread program skeleton where T0 prints `0`, then T1 prints `1`, then T2 prints `2`, repeated 5 times, using semaphores `s0=1,s1=0,s2=0`.

*Answer:*
```c
sem_t s[3];
void *t0(void *a){ for(int i=0;i<5;i++){ sem_wait(&s[0]); puts("0"); sem_post(&s[1]); } return NULL; }
void *t1(void *a){ for(int i=0;i<5;i++){ sem_wait(&s[1]); puts("1"); sem_post(&s[2]); } return NULL; }
void *t2(void *a){ for(int i=0;i<5;i++){ sem_wait(&s[2]); puts("2"); sem_post(&s[0]); } return NULL; }
int main(void){
    pthread_t t[3];
    sem_init(&s[0],0,1); sem_init(&s[1],0,0); sem_init(&s[2],0,0);
    pthread_create(&t[0],NULL,t0,NULL); pthread_create(&t[1],NULL,t1,NULL);
    pthread_create(&t[2],NULL,t2,NULL);
    for(int i=0;i<3;i++) pthread_join(t[i],NULL);
    for(int i=0;i<3;i++) sem_destroy(&s[i]);
    return 0;
}
```

**A19. Coding: condition-variable producer/consumer with 1-slot buffer.**
Write `producer()`/`consumer()` using `mutex`, `cond_empty`, `cond_full`, `count`.

*Answer:*
```c
pthread_mutex_lock(&m);
while (count == 1) pthread_cond_wait(&cond_empty, &m);
buf = item; count = 1;
pthread_cond_signal(&cond_full);
pthread_mutex_unlock(&m);

/* consumer */
pthread_mutex_lock(&m);
while (count == 0) pthread_cond_wait(&cond_full, &m);
item = buf; count = 0;
pthread_cond_signal(&cond_empty);
pthread_mutex_unlock(&m);
```

**A20. PA3 memory manager edge cases.**
Heap has one free block of size 100 at `heap_start`. Call `mm_malloc(40)` then `mm_malloc(30)` then `mm_free(first)` then `mm_combine_nearby_free()`. Show block metadata/layout and sizes. What if `mm_malloc(100)` is requested?

*Answer:* Block metadata 9B.
- Initial: `[Meta size=100, status='f']` at H.
- malloc(40): fits and splits because `100 >= 40+9+1`: block H becomes size 40 status 'o'; new free metadata at H+9+40=H+49 size `100−40−9=51` status 'f'.
- malloc(30): free block size 51 at H+49; `51 >= 30+9+1=40` so split: H+49 becomes size30 'o'; new free at H+49+9+30=H+88 size `51−30−9=12` 'f'.
- free(first): H metadata status 'f' size40.
- combine: H free adjacent to H+49 occupied → no merge; H+49 occupied adjacent to H+88 free → no merge. (If second also freed, merge H(40) + 9 + H+49(30) + 9 + H+88(12) = 100 with metadata at H size100 status 'f'.)
- malloc(100): not enough contiguous free unless all freed; allocation grows heap via `mm_sbrk(100+9)` and returns H_new+9.

---

## 3. Suggested study order

1. Re-do HW3 and HW4 from scratch without looking at solutions; check every fill-in/trace/calculation.
2. Do **A1–A4** (sync/code), **A5–A8** (deadlock/memory), **A9–A11** (paging/VM), **A13–A16** (disk/FS), **A17–A20** (protection/coding/PA3).
3. Re-do Lab 7 Banker's 4-resource example and Lab 8 two-level page-table calculation; Lab 9 page replacement traces (OPT/FIFO/LRU/second-chance).
4. For coding: memorise pthread mutex, semaphore, condition-variable templates in the cheat sheet; know PA3 metadata layout `[MetaData 9B][data]` and first-fit split/coalesce loop.
