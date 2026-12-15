# COMP 3511 — High-Level Summary: Chapters 6–17 + Labs 6–9

> **Exam format reminder:** open-book, open-notes, printed materials only; bring your own rough-work sheets; allowed an ordinary electronic calculator only (no phone/tablet/smart glasses). The booklet is double-sided. There may be PA/coding questions using lab APIs, so keep lab code patterns handy.
>
> Companion files in this folder:
> - [[COMP3511_Ch6-17_Exam_CheatSheet]] — formulas, worked examples, code templates.
> - [[COMP3511_HW_Practice_Gaps]] — what HW3/HW4 already cover and extra questions to practise.
> - [[COMP3511_Exam_Review]] / [[COMP3511_Exam_CheatSheet]] — older Chapters 1–6 + Labs/PA review.

---

## Chapter map and dependency chain

| Chapter | Topic | Core exam skill |
|---|---|---|
| 6 | Synchronization tools | Race conditions, critical-section requirements, Peterson, hardware atomics, mutex, semaphore, condition variable |
| 7 | Synchronization examples | Classic problems (bounded-buffer, readers–writers), OS/POSIX synchronization APIs |
| 8 | Deadlocks | 4 necessary conditions, resource-allocation graph, prevention/avoidance/detection/recovery, Banker's algorithm |
| 9 | Main memory | Address binding, MMU, contiguous allocation, fragmentation, segmentation, paging, TLB, multi-level paging |
| 10 | Virtual memory | Demand paging, page faults, COW, page replacement (FIFO/OPT/LRU/second-chance), frame allocation, thrashing, working set |
| 11 | Mass storage | Disk geometry, access time, disk scheduling, SSD, RAID |
| 13 | File-system interface | Files, attributes/operations, access methods, directories, mounting, sharing, protection |
| 14 | File-system implementation | Layered FS, on-disk/in-memory structures, directory implementation, allocation methods, free-space management |
| 17 | Protection | Goals, least privilege, rings, domains, access matrix, ACL/capability/lock-key implementations |

Dependency idea: **Ch 6–7** give synchronization primitives → **Ch 8** studies what happens when synchronization goes wrong → **Ch 9** gives physical memory management → **Ch 10** adds virtual memory → **Ch 11** gives the disk cost model → **Ch 13** defines the file-system interface → **Ch 14** implements it → **Ch 17** defines who may access what.

---

## Chapter 6 — Synchronization Tools

### 6.1 Background and race conditions
- Concurrent processes/threads can be interrupted at any time; shared-data updates may interleave.
- A **race condition** is when the result depends on the execution order/timing of concurrent accesses.
- Example: `counter++` is really `load → add → store`; `counter--` is `load → subtract → store`. Interleaving can lose an update (e.g. final `counter = 4` instead of `5`).
- Kernel data structures (open-file list, process table, PID allocator, memory allocator) also need protection. Non-preemptive kernels are essentially free of kernel races on single-CPU systems; preemptive kernels need explicit protection, especially on SMP.

### 6.2 Critical-section problem
A process structure:
```
entry section → critical section → exit section → remainder section
```
Three requirements for a valid solution:
1. **Mutual exclusion** — at most one process/thread in its critical section.
2. **Progress** — if nobody is in the CS and some want in, one enters without indefinite delay (and a process outside its CS must not block others).
3. **Bounded waiting** — after a process requests entry, there is a bound on how many times others may enter before it does.

### 6.3 Hardware support
- On a uniprocessor, disabling interrupts can protect a short CS but is inefficient/unsafe on multiprocessors.
- Modern hardware provides **atomic instructions**: `test_and_set`, `compare_and_swap` (CAS).
- **Mutex lock**: `acquire()` / `release()`; simplest lock; busy-waiting version is a **spinlock**. Spinlocks waste CPU but avoid context-switch overhead, useful for short critical sections on multiprocessors.
- **Atomic variables**: e.g. `atomic_int`; operations like `increment()` use a CAS retry loop.
- Bounded-waiting mutual exclusion with `test_and_set` uses a `waiting[n]` array and cyclic scan to hand the lock to the next waiting process.

### 6.4 Semaphores
- Semaphore `S` is an integer accessed only through atomic `wait(S)` / `signal(S)` (originally `P()` / `V()`).
- **Counting semaphore**: any non-negative range, controls access to N identical resources.
- **Binary semaphore**: 0/1; can behave like a mutex, and can enforce ordering when initialised to 0.
- Ordering example: `synch = 0`; P1 does `S1; signal(synch);`; P2 does `wait(synch); S2;` ensures `S1` happens before `S2`.
- **Busy-wait implementation**: `wait` loops while `S <= 0`, then decrements; `signal` increments.
- **Blocking implementation with queue**: `wait` decrements first; if `S.value < 0`, enqueue and `block()`. `signal` increments; if `S.value <= 0`, dequeue one and `wakeup()`. Negative value magnitude = number of waiting processes.
- **Deadlock**: two processes each hold one semaphore and wait for the other.
- **Starvation**: indefinite blocking, e.g. LIFO or priority-based semaphore wakeup.

### 6.5 Condition variables (also in Ch 7/lab)
- Used to wait for a state change; always associated with a mutex protecting the condition.
- `pthread_cond_wait(&cond, &mutex)` atomically releases the mutex and sleeps; on wakeup it reacquires the mutex before returning.
- Always wait in a `while (!condition)` loop; use `signal` (wake one) or `broadcast` (wake all) while holding the mutex when changing/signalling the condition.

### 6.6 Classic problems preview
- **Bounded buffer**: `mutex=1`, `full=0`, `empty=n`; producer waits `empty` then `mutex`; consumer waits `full` then `mutex`. Resource semaphore must be acquired before the mutex to avoid deadlock.
- **Readers–writers**: multiple readers allowed; one writer at a time. First reader locks `rw_mutex`, last reader unlocks it; `mutex` protects `read_count`. Readers-preference can starve writers; writer-preference can starve readers.

---

## Chapter 7 — Synchronization Examples

### 7.1 Bounded-buffer problem
- n buffers, each holds one item.
- Semaphores: `mutex = 1`, `full = 0`, `empty = n`.
- Producer: produce outside CS → `wait(empty)` → `wait(mutex)` → insert → `signal(mutex)` → `signal(full)`.
- Consumer: `wait(full)` → `wait(mutex)` → remove → `signal(mutex)` → `signal(empty)` → consume outside CS.

### 7.2 Readers–writers problem
- Shared data set; readers only read, writers read/write.
- First variation (readers preference): no reader waits unless a writer already has access; simple but can starve writers.
- Second variation (writers preference): once a writer is waiting, new readers wait; can starve readers.
- Reader-writer locks provide read mode (shared) and write mode (exclusive).
- Shared variables: `rw_mutex=1`, `mutex=1`, `read_count=0`.
- Writer: `wait(rw_mutex)` → write → `signal(rw_mutex)`.
- Reader: `wait(mutex); read_count++; if(read_count==1) wait(rw_mutex); signal(mutex); read; wait(mutex); read_count--; if(read_count==0) signal(rw_mutex); signal(mutex);`

### 7.3 OS-specific synchronization
- **Solaris**: adaptive mutexes (spin if owner is running on another CPU; block if owner is not running), condition variables, reader-writer locks for longer/read-heavy sections.
- **Windows**: interrupt masks on uniprocessor, spinlocks on multiprocessor (never preempt while holding spinlock); user-level **dispatcher objects** (mutex, semaphore, event, timer) with signaled/non-signaled states. Events resemble condition variables; timers notify expiry.
- **Linux**: preemptive kernel since 2.6; semaphores, spinlocks, atomic integers (`atomic_t`), reader-writer locks; on single CPU spinlocks become enable/disable kernel preemption.
- **POSIX (pthreads)**: mutexes, semaphores, condition variables, widely used on UNIX/Linux/macOS.

### 7.4 POSIX APIs
- Mutex: `pthread_mutex_init`, `lock`, `unlock`, `destroy`.
- Condition variable: `pthread_cond_init`, `wait`, `signal`, `broadcast`, `destroy`.
- Semaphore: `sem_init(&s, 0, value)`, `sem_wait`, `sem_post`, `sem_destroy`.

---

## Chapter 8 — Deadlocks

### 8.1 System model and characterization
- Resources types `R1..Rm`, each with `Wi` instances; process cycles request → use → release.
- **Four necessary (not sufficient) conditions**:
  1. **Mutual exclusion** — resource is non-sharable.
  2. **Hold and wait** — holds at least one resource while waiting for others.
  3. **No preemption** — resources released only voluntarily by holder.
  4. **Circular wait** — cycle of waiting processes/resources.
- **Resource-allocation graph (RAG)**: process vertices `P`, resource vertices `R`; request edge `Pi → Rj`, assignment edge `Rj → Pi`.
- No cycle ⇒ no deadlock. Cycle ⇒ possible deadlock; if every resource type has one instance, cycle ⇒ deadlock; with multiple instances, cycle is only a possibility.

### 8.2 Handling strategies
1. **Deadlock prevention** — make at least one necessary condition impossible.
   - Mutual exclusion: not generally avoidable for non-sharable resources.
   - Hold-and-wait: request all resources before execution, or request only when holding none; low utilisation/starvation.
   - No preemption: preempt held resources if request cannot be satisfied; restart when all available; only for saveable/restorable resources.
   - Circular wait: impose total ordering of resource types and request in increasing order (most common).
2. **Deadlock avoidance** — use advance information about maximum claims.
   - Single instance per resource type: resource-allocation graph with **claim edges**; grant only if request converts safely without forming a cycle.
   - Multiple instances: **Banker's algorithm**.
3. **Deadlock detection and recovery** — allow deadlock, detect periodically, recover.
4. Many desktop/mobile OSes ignore deadlocks (overhead), risking manual restart.

### 8.3 Banker's algorithm
- Data: `Available[m]`, `Max[n][m]`, `Allocation[n][m]`, `Need = Max - Allocation`.
- **Safe state**: there exists a safe sequence where each process's remaining need can be satisfied by currently available + resources held by earlier finished processes.
- Safe ⇒ no deadlock; unsafe ⇒ possibility of deadlock (not proof it already happened).
- **Safety algorithm**:
  1. `Work = Available`; `Finish[i] = false` for all i.
  2. Find i with `Finish[i] == false` and `Need[i] ≤ Work`.
  3. `Work += Allocation[i]`; `Finish[i] = true`; repeat.
  4. All `Finish == true` ⇒ safe; otherwise unsafe.
- **Resource-request algorithm for Pi**:
  1. If `Request ≤ Need` else error.
  2. If `Request ≤ Available` else wait.
  3. Pretend allocate: `Available -= Request`, `Allocation[i] += Request`, `Need[i] -= Request`.
  4. Run safety algorithm; safe ⇒ grant, unsafe ⇒ restore old state and wait.

### 8.4 Detection and recovery
- Single instance per resource type: maintain **wait-for graph** (Pi → Pj if Pi waits for Pj); cycle ⇒ deadlock; cycle detection `O(n²)`.
- Multiple instances: detection algorithm analogous to safety but uses `Request` matrix (current requests) and `Allocation`; `Request[i] ≤ Work`; if `Finish[i] == false` at end, Pu is deadlocked. `O(m × n²)`.
- Detection timing depends on frequency of deadlocks and cost; often invoked on intervals or low CPU utilisation.
- **Recovery**:
  - Process termination: abort all deadlocked processes or one at a time until cycle broken; choose by priority, computation time, resources used/needed, impact, interactive/batch.
  - Resource preemption: choose victim (minimise cost), rollback to safe state, avoid starvation (include rollback count in cost).

---

## Chapter 9 — Main Memory

### 9.1 Background and address binding
- Main memory is byte-addressable array; CPU accesses memory/registers directly, secondary storage via I/O controllers.
- **MMU** maps logical/virtual addresses generated by CPU to physical addresses.
- Memory protection via **base** and **limit** registers (loaded only in kernel mode); every user-mode address checked against them.
- **Address binding stages**:
  - **Compile time**: absolute code, must recompile if location changes (MS-DOS).
  - **Load/link time**: relocatable code, binding at load time.
  - **Execution time**: binding delayed to runtime; needs hardware support (base/limit, dynamic loading); most general-purpose OSes.
- **Logical address** = generated by CPU (virtual); **physical address** = seen by memory. They differ only with execution-time binding.
- Relocation register + limit register implement contiguous dynamic relocation/protection.

### 9.2 Contiguous allocation
- Main memory split into OS partition and user partition; each process occupies one contiguous section.
- Holes = free blocks of memory; OS maintains allocation table and free-hole list.
- **Dynamic storage-allocation**:
  - **First-fit**: first hole big enough (fast, stops early).
  - **Best-fit**: smallest hole big enough (search all; smallest leftover).
  - **Worst-fit**: largest hole (search all; largest leftover).
  - Experiments: first-fit and best-fit better than worst-fit; first-fit usually faster.
- **Fragmentation**:
  - **External**: total free space sufficient but not contiguous.
  - **Internal**: allocated block larger than requested (unused space inside partition).
- **Compaction**: shuffle memory to one free block; only possible with dynamic/execution-time relocation; expensive.
- Solution: non-contiguous logical space via **segmentation** (variable segments) or **paging** (fixed pages).

### 9.3 Segmentation
- User view: program is a collection of logical units (main, procedure, function, stack, globals, heap, arrays...).
- Logical address = `<segment-number, offset>`.
- **Segment table** entries: `base` and `limit`; `STBR` points to table, `STLR` gives number of segments; `s < STLR` required.
- Protection bits per segment (valid bit, read/write/execute); sharing at segment level.
- Variable-sized segments ⇒ dynamic storage-allocation problem, external fragmentation (less severe than whole-process contiguous).
- Address translation: if `offset >= limit` ⇒ trap; else physical = `base + offset`.

### 9.4 Paging
- Physical memory divided into fixed-size **frames**; logical memory into same-size **pages**.
- Logical address = `page number p | page offset d`; total `m` bits, offset `n` bits ⇒ page size `2^n`, page count `2^(m-n)`.
- **Page table** maps page number to frame number; `PTBR` points to page table, `PTLR` length.
- Translation: physical address = `frame_number × page_size + offset`.
- Internal fragmentation only in last page/frame; worst case one frame minus 1 byte; average half a frame.
- **TLB** (translation look-aside buffer / associative memory): small fast hardware cache of page-to-frame mappings (typically 64–1024 entries); hit gives frame immediately; miss loads entry. Shared across processes, tagged by process ID; replacement policies LRU/RR/random; some entries wired down.
- **Effective Access Time (TLB)**: if TLB lookup `ε`, memory access `t`, hit ratio `α`:
  `EAT = α(ε + t) + (1-α)(ε + 2t)` (assuming page table in memory, one extra access on miss).
- **Protection**: protection bits per page; valid/invalid bit indicates page in process logical address space; violations trap to kernel.
- **Shared pages**: reentrant read-only code shared by pointing page tables to same frames; private code/data separate.
- **PTE example (Intel x86)**: present, writeable, user, PWT, PCD, accessed, dirty, etc.

### 9.5 Page-table structure
- Large address spaces make flat page tables huge: 32-bit, 4KB pages ⇒ 1M entries × 4B = 4MB per process; page table itself must be paged.
- **Hierarchical paging**: e.g. two-level 32-bit, 4KB page, 4B PTE ⇒ `p1=10, p2=10, d=12`. Outer table index p1, inner table index p2. 64-bit needs more levels (e.g. 3/4 levels) or hashed tables.
- **Hashed page table**: page number hashed into table with chained entries `(page number, frame number, next pointer)`; common for >32-bit address spaces.
- **Intel IA-32**: segmentation + paging; logical → segmentation unit → linear address → paging unit → physical. LDT/GDT segment descriptors (base, limit, protection); 4KB or 4MB pages.
- **Intel x86-64**: 48-bit implemented addressing, 4 levels, page sizes 4KB/2MB/1GB; PAE allows 48-bit virtual / 52-bit physical.
- **ARM**: 32-bit, 4KB/16KB pages, 1MB/16MB sections, one-level for sections and two-level for pages, two-level TLB (micro TLBs + main TLB).

---

## Chapter 10 — Virtual Memory

### 10.1 Background
- Virtual memory separates user logical memory from physical memory; only part of program needs to be in memory.
- Benefits: logical address space can exceed physical memory; more concurrent processes/higher CPU utilisation; less I/O to load/swap; sharing of libraries/pages; efficient `fork()`.
- Virtual address space layout: code/data/heap growing up, stack growing down, holes/gaps not backed until needed; shared libraries mapped in.

### 10.2 Demand paging
- Load a page only when referenced (**lazy swapper/pager**); page table uses valid/invalid bit (`v` in memory, `i` not in memory).
- **Page fault** handling steps:
  1. Trap to OS; save state.
  2. Check reference: illegal ⇒ abort; otherwise page is not in memory.
  3. Find free frame (free-frame list).
  4. Swap/page in from secondary storage (swap space).
  5. Update page table, set valid bit.
  6. Restart the faulting instruction.
- **Pure demand paging**: start with no pages; every first access faults.
- **Free-frame list**: pool of free frames; often **zero-fill-on-demand** to avoid leaking old data.
- **Performance**: `EAT = (1-p) × memory_access + p × page_fault_service_time`; with dirty probability include write-back. Page fault service time is huge (ms vs ns), so `p` must be tiny.
- **Copy-on-Write (COW)**: after `fork()`, parent and child share pages marked COW; only on write is a private copy made. Makes process creation fast; important because child often calls `exec()` immediately.
- If no free frame: **page replacement** chooses victim; write back only if **dirty (modify) bit** set.

### 10.3 Page replacement algorithms
- Evaluate via **reference string** (page numbers only).
- **FIFO**: replace oldest loaded page; simple queue; suffers **Belady's anomaly** (more frames can cause more faults).
- **Optimal (OPT)**: replace page used farthest in future (or never); lowest faults, not implementable, used as benchmark.
- **LRU**: replace least recently used page; approximates OPT using past; 12 faults in standard example; stack algorithm, no Belady anomaly.
  - Implementation: counters/time-of-use (clock increment per reference; search smallest) or stack (move referenced page to top; bottom = LRU).
- **LRU approximations**:
  - **Reference bit**: hardware sets bit on access; replace a page with bit 0 if any.
  - **Second-chance/clock**: FIFO + reference bit; if victim bit 0 replace; if 1 clear bit and give second chance, advance pointer.
  - Counting: LFU (smallest count), MFU (largest count), uncommon.
- **Belady's anomaly**: FIFO/second-chance/random can have more faults with more frames; stack algorithms (LRU/OPT) cannot.

### 10.4 Frame allocation
- Process needs a minimum number of frames (instruction + operands pages); maximum is total frames.
- **Fixed allocation**: equal allocation (m/n per process) or proportional allocation `ai = (si / S) × m`.
- **Global replacement**: victim can come from any frame/process (better throughput, variable performance).
- **Local replacement**: victim only from process's own frames (consistent, possibly underutilised).

### 10.5 Thrashing and working set
- **Thrashing**: process spends more time paging than executing; page-fault rate very high; CPU utilisation drops; OS may mistakenly increase multiprogramming and worsen it.
- Cause: total locality size of all processes > total memory / insufficient frames for current locality.
- **Locality model**: program accesses a set of pages actively together, migrating between localities over time.
- **Working-set model**: window `Δ` (last Δ page references); `WSSi` = distinct pages referenced in window. `D = Σ WSSi` = total demand frames. If `D > m` ⇒ thrashing; suspend/swap out a process.
- Tracking working set approximated with interval timer + reference bits (e.g. 2 bits per page, timer every Δ/2).
- **Page-fault frequency (PFF)**: directly monitor acceptable fault rate; too high ⇒ give frames, too low ⇒ take frames.
- Working set changes over time and correlates with page-fault peaks/valleys.

### 10.6 Other considerations
- **Prepaging**: bring in pages likely needed; wastes I/O if unused.
- **Page size** trade-offs: fragmentation (small), page table size (large), resolution, I/O overhead (large), number of faults (small), locality, TLB reach. Usually 4KB–4MB power of two, growing over time.
- **TLB reach** = `TLB size × page size`; ideally covers working set. Increase with larger pages or multiple page sizes.
- **Program structure**: row-major array traversal matters. `int data[128][128]`, one row per page: column-major zeroing ⇒ 16,384 faults; row-major ⇒ 128 faults.

---

## Chapter 11 — Mass-Storage Systems

### 11.1 Disk structure and performance
- Platter surfaces, read-write heads on one arm, tracks, sectors, cylinders (same arm position across platters).
- **Seek time**: move arm to cylinder. **Rotational latency**: wait for sector under head; average = half rotation = `1/2 × (60/RPM)`. **Transfer rate**: data flow between drive and computer.
- **Positioning/access time** = average seek + average latency.
- **Average I/O time** = average access time + transfer time (`amount / transfer rate`) + controller overhead.
- Random workloads have low effective bandwidth due to seek/latency; sequential workloads approach transfer rate.
- **SSD**: nonvolatile flash/DRAM, no moving parts, faster (no seek/rotation), lower power, more reliable, but costlier per MB, lower capacity, finite write life; may attach via PCI/system bus or serve as cache tier.
- **Magnetic tape**: cheap, large, very slow random access; mainly backup/archival.

### 11.2 Disk scheduling
- OS queues I/O requests; scheduling reduces seek time and improves bandwidth.
- **FCFS**: fair, simple, often slow (wild head movement).
- **SSTF**: shortest seek time first (nearest request); like SJF, can starve distant requests, frequent direction changes.
- **SCAN (elevator)**: move to one end servicing requests, then reverse; no starvation; waits at ends, not uniform.
- **LOOK**: SCAN but only go as far as last request in each direction.
- **C-SCAN**: move to one end servicing, then return to beginning without servicing, continuing one direction; more uniform wait time.
- **C-LOOK**: like C-SCAN but only to last request each direction.
- Scheduling performance depends on request count/type, file allocation (contiguous vs scattered), directory/index placement; SSTF or LOOK reasonable defaults; algorithm should be modular/replaceable.

### 11.3 RAID
- **RAID** = redundant array of independent disks; goals redundancy/reliability and parallelism/performance.
- Mean time to failure of an array of N disks is ~MTTF/1 disk divided by N; without redundancy data loss risk is high.
- **Mirroring (RAID 1)**: duplicate every disk; high reliability, 50% capacity cost. Mean time to data loss depends on MTTF² / (2 × MTTR).
- **Striping**: spread data across disks; bit-level or block-level; improves throughput/response time but no reliability.
- **RAID levels**:
  - RAID 0: block striping, no redundancy.
  - RAID 1: mirroring.
  - RAID 4/5/6: block-interleaved parity with distributed parity (5), dual parity (6); lower redundancy cost than mirroring; RAID 5 tolerates 1 disk failure, usable = (N-1) disks.
  - RAID 1+0 / 0+1: mirrored stripes / striped mirrors; high performance and reliability.
- Other features: **snapshot** (point-in-time view for recovery), **replication** (synchronous/asynchronous remote writes), **hot spare** (standby disk automatically rebuilds failed mirror/array).

---

## Chapter 13 — File-System Interface

### 13.1 File concept and attributes
- File = named collection of related information recorded on secondary storage; contiguous logical address space; sequence of bits/bytes/lines/records.
- Types: ordinary (text/binary/executable/database), directory, special (character/block device).
- Attributes: name, identifier, type, location, size, protection, timestamps, user/owner, extended attributes/checksums.
- File operations: create, write, read, reposition (seek), delete, truncate, open, close.
- **Open files** structures: per-process and system-wide open-file tables; file pointer (per process), file-open count, disk location cache, access rights.

### 13.2 Access methods
- **Sequential**: read next/write next/reset/rewrite; simple, common for compilers/logs.
- **Direct (relative)**: read n/write n/position to n/rewrite n; arbitrary block addressing; databases.
- **Indexed**: built on direct access; index table in memory points to blocks; e.g. IBM ISAM, VMS relative/indexed files.

### 13.3 Directory and disk structure
- Disk partitioned into volumes/partitions/slices; each volume with file system has device directory/volume table of contents; raw or formatted.
- Directory operations: search, create, delete, list, rename, traverse.
- Goals: efficiency, naming, grouping.
- **Single-level**: one directory for all users; naming/grouping problems.
- **Two-level**: per-user directory; path names; same names across users; no grouping.
- **Tree**: hierarchical; absolute/relative paths; current/working directory; `cd`, `mkdir`, `rm`; deleting a directory removes subtree.
- **Acyclic graph**: shared subdirectories/files via links; aliasing; dangling pointers on deletion; must avoid cycles.
- **General graph**: can have cycles; prevent with link restrictions or cycle detection.

### 13.4 Mounting, sharing, protection
- File system must be **mounted** at a mount point before access; unmounted volume attached at mount point.
- Sharing: user IDs, group IDs, owner/group; network file systems (NFS) for distributed sharing.
- Protection: access types read/write/execute/append/delete/list; UNIX mode bits owner/group/public; `chmod` and `chgrp`; ACLs in Windows/other systems.

---

## Chapter 14 — File-System Implementation

### 14.1 Structure and layers
- Disk properties useful for FS: in-place rewrite of blocks; direct access to any block; I/O in blocks (one or more sectors, typically 4KB or 512B).
- **Layers**:
  - **I/O control/device drivers**: translate physical block commands to device commands, interrupt handlers.
  - **Basic file system**: generic block read/write, buffers/caches, memory allocation.
  - **File organization module**: logical→physical block mapping, free-space management, disk block allocation.
  - **Logical file system**: metadata, directory structure, file names → FCB/file handle, protection.
- **FCB (inode in UNIX)**: ownership, permissions, size, dates, location of contents, pointers.
- Layering reduces complexity but adds overhead.
- Many file systems: ISO 9660 (CD), UFS/FFS (Unix), FAT/FAT32/NTFS (Windows), ext2/ext3/ext4, ZFS, GoogleFS, FUSE.

### 14.2 On-disk and in-memory structures
- **On-disk**:
  - **Boot control block** (per volume): boot info; e.g. UFS boot block, NTFS partition boot sector.
  - **Volume control block** (per volume): total blocks, free blocks, block size, free FCB count/pointers; e.g. UFS superblock, NTFS master file table.
  - **Directory structure** (per FS): file names + inode numbers; NTFS MFT.
  - **Per-file FCB**.
- **In-memory**:
  - Mount table.
  - Directory-structure cache.
  - System-wide open-file table (copy of FCB per open file; open count).
  - Per-process open-file table (pointer to system-wide entry, file position, access mode).
  - Buffers for blocks being read/written.
- `open()` returns a pointer/index to per-process table (file descriptor in UNIX, file handle in Windows); subsequent reads/writes use it without directory search.
- Basic syscalls: `open`, `read`, `write`, `lseek`, `close`, `dup`.

### 14.3 Directory implementation
- **Linear list** of names + pointers: simple, linear search; improve with sorted list/B+ tree/cache.
- **Hash table**: hashes name to location; faster search; collisions; fixed size and hash-function dependence.

### 14.4 Allocation methods
- **Contiguous allocation**: file occupies contiguous blocks; directory stores start block + length.
  - Best performance, supports sequential and direct access easily.
  - Difficult to grow; external fragmentation; dynamic allocation; compaction expensive/offline.
  - Extent-based: allocate in extents (pointer + length) to reduce large contiguous requirement.
- **Linked allocation**: file = linked list of blocks; directory stores first/last pointer; block stores next pointer; end null.
  - No external fragmentation, file can grow; sequential access good.
  - Direct access inefficient (traverse from start); pointer overhead; reliability if pointer lost.
  - **FAT**: variation used by MS-DOS; table at beginning of volume, one entry per block indexed by block number; directory stores first block; chain in FAT; unused = 0; can be cached for better direct access.
- **Indexed allocation**: all pointers in one **index block** per file; supports direct access, no external fragmentation.
  - Overhead: index block wasted for tiny files; data may still be scattered; pointer overhead.
  - Large files: linked index blocks, multilevel index (two levels with 4KB blocks/4B pointers ⇒ 1024 pointers/block, 2 levels ⇒ 1,048,576 blocks ⇒ 4GB), combined scheme (UNIX: direct + single/double/triple indirect).
  - Example inode with 12 direct + single/double/triple indirect, 8KB blocks, 4B pointers ⇒ 2048 pointers per index block; max file ≈ 64 TB.

### 14.5 Free-space management
- **Bit vector/bitmap**: one bit per block (`1=free`, `0=occupied`); easy to find first free or n consecutive free blocks; needs extra memory/kept in memory. E.g. 1TB disk with 4KB blocks ⇒ 2^28 bits = 32MB.
- **Linked free list**: pointer to first free block; each free block points to next; easy to allocate one, hard to get contiguous blocks; traversal expensive I/O.
- **Grouping**: first free block stores addresses of n free blocks; last one points to next group.
- **Counting**: store `(first free block, count of contiguous free blocks)`; good for contiguous/extent allocation.

---

## Chapter 17 — Protection

### 17.1 Goals and principles
- Protection: ensure each object (hardware: CPU, memory, devices; software: files, programs, semaphores) is accessed correctly and only by authorised processes.
- **Mechanism vs policy**: mechanism *how*, policy *what*; separating them allows policy changes without redesigning mechanism.
- **Principle of least privilege**: give programs/users/systems just enough privileges to perform tasks; limits damage from bugs/abuse.

### 17.2 Protection rings and domains
- Rings extend user/kernel separation; hardware-supported. Ring 0 innermost/most privileged; if `j < i`, `Di ⊆ Dj` (higher privilege domain has superset of rights). Gates (syscall/trap/interrupt) transfer between rings.
- Hypervisor ring for VMMs; ARM TrustZone/TZ ring for crypto/secure storage.
- **Domain**: set of access rights; generalises rings without hierarchy. A process executes in a domain specifying resources and operations it may access.
- Access right = `<object-name, rights-set>`; domain = set of access rights.
- Domain switching can be dynamic; association process↔domain may be static or dynamic.
- Realisations: each user is a domain, each process is a domain, each procedure is a domain.

### 17.3 Access matrix
- Rows = domains, columns = objects; `Access[i,j]` = set of operations domain i can invoke on object j.
- Mechanism implements matrix/enforces semantics; policy chooses rights and domain of each process.
- Creating object adds a column; owner/creator can define rights.
- Dynamic protection operations: add/delete rights; special rights:
  - **owner**: add/remove any right in object column.
  - **copy (`*`)**: copy right from object column to another object column (within same column/object type).
  - **control**: domain Di can modify rights of domain Dj (row).
  - **transfer**: switch from domain Di to Dj.
- Revocation of shared access rights may be needed.

### 17.4 Implementations
- Access matrix is sparse; four options:
  1. **Global table**: triples `<domain, object, rights>`; simple but large, grouping difficult.
  2. **Access-control list (ACL) for objects**: each column = list of `<domain, rights-set>` for that object; matches user needs; search on every access.
  3. **Capability list for domains**: each row = list of `(object, rights)`; possessing capability grants access; must be OS-protected and not user-modifiable; revocation harder.
  4. **Lock-key**: each object has locks `(L, α)` (bit patterns + access attribute); each domain has keys `K`; access if key matches a lock; compromise between ACL and capability; keys can be passed, revocation easier; lists managed by OS.
- Most systems use combination of ACLs and capabilities.

---

## Labs 6–9 — What was actually practised

### Lab 6 — Synchronization review
- Critical section requirements; race condition with singleton counter.
- **Peterson's algorithm** (2 processes): `flag[2]`, `turn`; proof of mutual exclusion/progress/bounded waiting; C/pthread + `atomic_bool`/`atomic_int` version; busy-waiting and complexity limitations.
- **Mutex locks**: `pthread_mutex_init/lock/unlock/destroy`; always lock → critical section → unlock; crash while holding blocks others.
- **Semaphores**: POSIX `sem_init(&sem, 0, value)`, `sem_wait`, `sem_post`, `sem_destroy`; value table: 1=mutex, 0=ordering, N=resource count; binary semaphore not equivalent to mutex because can be initialised to 0 and used for ordering.
- **Condition variables**: `pthread_cond_init/wait/signal/broadcast/destroy`; always with mutex; `wait` releases mutex and reacquires on return; while loop; producer/consumer example.
- Sample questions: three-thread strict ordering semaphores (`S0=1, S1=0, S2=0` each waits own and signals next); mutex counter fill-in; semaphore output trace (`X,Y=0`; possible `abcd`, `bacd`, `bcad` and deadlock outputs `bad`, `abd`); counting prints with 4 semaphores (answer 4); readers-writers fill-in; concurrent `c=a-b` possible values (`-6, 1, 2, 3, 10`).

### Lab 7 — Deadlock + memory allocation + segmentation
- Deadlock handling strategies; **Banker's algorithm** safety and resource-request algorithms; worked 4-resource example with `Available`, `Need`, `Work`, safe sequence; request examples including rejecting request exceeding Need or leading to unsafe state.
- **Contiguous allocation**: holes, first-fit/best-fit/worst-fit; worked example with partitions 200/600/500/100/400 KB and processes 150/350/450/550 KB; best-fit vs first-fit vs worst-fit; practice 100/500/200/300/600 KB with 212/417/112/426 KB (answer B).
- **Segmentation**: logical address `<segment, offset>`, segment table base/length, STBR/STLR, protection bits, sharing segments; translation examples; illegal offsets; finding logical address from physical address accounting for gaps.

### Lab 8 — Paging + address translation + TLB + two-level paging
- Memory arithmetic shortcuts: K=2^10, M=2^20, G=2^30, T=2^40; binary/hex mapping.
- 1-level paging: address split; page size = 2^d; page count = 2^p; page-table size = 2^p × PTE size; why 1-level is huge (32-bit/4KB/8B PTE ⇒ 8MB per process).
- Address translation examples: given physical memory 4096B / 16 frames ⇒ page size 256B; logical→physical and physical→logical (illegal if frame not mapped).
- Hard past-paper example with 36-bit virtual address, 4KB pages, 4-byte PTE with 24-bit physical page number, tricky 2 PTEs per row, hex/binary bit extraction.
- **TLB**: key/value tag; hit ratio; EAT formula example (85% hit, 10ns TLB, 100ns memory ⇒ 125ns).
- **Two-level paging**: 32-bit, 10/10/12 split; advantage: small pieces, no need to allocate whole page table contiguously; size calculation example: 128MB virtual space, 4KB pages, 1K entries per level ⇒ 1 outer + 32 inner tables ⇒ `(1+32) × 8KB = 264KB` (note: if each table 8KB; be careful with exact wording; see lab slide 40 answer).

### Lab 9 — Virtual memory + mass storage + file system
- Virtual memory motivation; demand paging page-fault steps; EAT with dirty probability (100ns, 8ms clean/20ms dirty, 70% dirty, p=2.5e-6 ⇒ 141ns).
- Page replacement: OPT, FIFO, LRU step-by-step on string `2,1,3,7,1,4,3,5,6,2,2,7,0,4,5,6,1` with 3 frames: OPT 12 faults, FIFO 14 faults, LRU 15 faults; second-chance/clock example (A,B,C,D,A,B,D,C,B,A... faults 8); Belady's anomaly; stack algorithms.
- Thrashing, locality, working-set window; working set examples; suspend/swap out when demand > frames.
- Disk mechanism and scheduling: FCFS/SSTF/SCAN/LOOK/C-SCAN/C-LOOK on request list with head at 50 (order 82,170,43,140,24,16,190): totals FCFS 642, SSTF 208, SCAN 332, LOOK 314, C-SCAN 391, C-LOOK 341; larger 5000-cylinder example (head 2150, previous 1280): FCFS 13011, SSTF 7586, SCAN 7492, C-SCAN 9917, LOOK 7424, C-LOOK 9137.
- File-system examples: demand paging vs swapping; working set explanation; in-memory file-system structures; FCFS disadvantage; fairness of disk scheduling; linked allocation disk accesses for 20680 bytes with 4KB blocks (6 accesses); inode maximum file size with 8KB blocks, 4B pointers, 12 direct + single/double/triple indirect (2048 pointers/block ⇒ max ≈ 64 TB).

---

## Most likely exam question types (Ch 6–17)

1. **Sync trace / fill-in-the-blank**: semaphore ordering, mutex counter, condition variables, bounded buffer, readers–writers, possible outputs/deadlocks.
2. **Banker's algorithm**: compute Need, safety sequence, test a request, restore state if unsafe.
3. **Paging/segmentation translation**: bit splits, hex/binary extraction, physical↔logical, page-table size, multi-level tables, TLB EAT.
4. **Virtual memory**: page replacement trace (FIFO/LRU/OPT/second-chance), Belady, working set/thrashing, demand-paging EAT.
5. **Disk**: access time/bandwidth, scheduling seek distance for all six algorithms, RAID capacity/reliability.
6. **File systems**: inode/combined index max size and disk reads, FAT chain, free-space bitmap/counting, open-file tables, directory/protection.
7. **Protection**: access matrix, ACL vs capability vs lock-key, rings/domains/least privilege.
8. **Coding/API**: pthread mutex/semaphore/condition variable, maybe simple producer–consumer/readers–writers or PA3 first-fit/coalescing.
