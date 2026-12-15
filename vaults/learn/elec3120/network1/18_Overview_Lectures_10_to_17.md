# Lectures 10–17 — High-Level Orientation

> **Purpose.** A first pass, in plain language, over everything from [[10_IP]] to [[17]] — the material the final covers. No worked exercises, no arithmetic: just *what problem each lecture is solving*, *what the big idea is*, and *what the vocabulary means*. Read this once for the mental map, then go back to the detailed notes / HW3 / HW4 to consolidate.
>
> Companion: [[99_Cheat_Sheet]] (formulas and facts to memorise).

---

## 0. Where the course had got to by lecture 9

Lectures 2–9 all lived **inside one connection**: HTTP and video above it, TCP/UDP inside it, congestion control and queue management keeping the pipe honest.

The question left open at lecture 9 is the one the second half of the course answers:

> **How do billions of independently owned machines actually find each other and cooperate?**

That splits into four nested questions, taken in this order:

| Question                                                                                                                                    | Lecture | Answer                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------- |
| How do we *name* things, and how do hosts on different networks agree to talk?                                                              | 10      | IP addresses + DNS                                                                 |
| How is the Internet divided into *organisations*, and how do they route between each other?                                                 | 11      | CIDR, subnetting, NAT, ASes, BGP                                                   |
| How should the whole thing be *structured* into layers, and where should functionality live?                                                | 12      | Five-layer model, encapsulation, end-to-end argument                               |
| How does a *single* network work underneath — identification, delivery, routing, sharing the wire; and what changes when the wire is radio? | 13–16   | MAC/ARP/DHCP, switching, spanning tree, DV, link state, CSMA/CD, CSMA/CA, mobility |
| What does the modern Internet look like in practice — datacentres, CDNs, P2P, attacks?                                                      | 17      | Fat-tree/Clos, ECMP, virtualisation, RDMA congestion control, CDNs, P2P, DDoS      |

A useful slogan for the whole half: **names, addresses, and paths — and who is allowed to know what.**

---

## 1. Lecture 10 — Internetworking and DNS

### The problem
In the 1970s every university had its own network with its own rules. Cerf and Kahn listed why gluing them together is hard: different **addressing**, different **maximum packet sizes**, data that gets **lost or corrupted** irrecoverably, and different notions of **status, routing and fault detection**.

### The idea
Agree on **one address format** and **one common network-layer protocol**. That protocol is IP. Every network, whatever it is underneath, agrees to carry IP packets, and every host gets one Internet address. IP is deliberately **best effort** — it promises nothing, and reliability is somebody else's problem (the endpoints'.

Three identifiers stack up, and mixing them up is the classic exam error:

| Identifier | Says | Example |
|---|---|---|
| **Domain name** | which host, for humans | `www.ece.ust.hk` |
| **IP address** | which host, for the network | `143.89.13.184` |
| **Port** | which *process* on that host | `443` |

### DNS: the naming system
A single central `hosts` file (still present as `/etc/hosts`) cannot scale. DNS solves it by being **hierarchical in three ways at once**: the *namespace* is a tree (`.hk` → `ust` → `ece` → `www`), *administration* is delegated zone by zone, and the *server set* is distributed.

Key mental pictures:

- **Zones** — a zone is a contiguous slice of the tree owned by one authority; that authority's **authoritative name servers** hold the real records.
- **Referrals, not answers** — the root and TLD servers usually just point downward. Only the authoritative server for a zone knows the actual IP.
- **Recursive vs iterative** — the client asks its *local resolver* a **recursive** question ("finish this for me"); the resolver then asks a chain of servers **iteratively**, each of which either answers or refers it on.
- **Anycast** — 13 root server *identities*, replicated everywhere, all advertising the *same* address; routing naturally delivers you to the nearest one.
- **Caching + TTL** — this, more than anything, is why DNS is fast and why the hierarchy is not overloaded.

**Records** you must recognise: **A** (name → IPv4), **NS** (zone → its name server), **CNAME** (alias → real name), **MX** (domain → mail server).

### Why it matters beyond memorisation
DNS is really an **indirection layer**. One name → many IPs gives you load balancing, geographic performance, and painless migration. Many names → one IP gives you virtual hosting. Almost every later system (CDNs, mobility, cloud) exploits exactly this indirection.

---

## 2. Lecture 11 — IP addressing, NAT and BGP

### The problem
You cannot put an entry per host in every router. Two failed alternatives frame the lecture: **flat addressing** (table size explodes) and **source routing** (hosts must know the topology). The answer is **hierarchy**: addresses are split into a **prefix** (where you are in the Internet) and a **host suffix** (who you are there).

### The address story, in four steps
1. **Classful** (A/B/C) — fixed 8/16/24-bit boundaries. Too coarse: class B wastes 65k addresses, class C is too small. Address space runs out.
2. **CIDR (Classless Inter-Domain Routing)** — the boundary can be *anywhere* (`/23`, `/26`). This is what makes **route aggregation** possible: advertise one big prefix instead of hundreds of small ones, so forwarding tables stay small and stable.
3. **Longest prefix match (LPM)** — a packet may match several prefixes; forward on the **most specific** one. `0.0.0.0/0` is the default route, used only when nothing else matches. This is the single most examinable forwarding rule.
4. **Subnetting + NAT (Network Address Translation)** — subnetting adds a third level of hierarchy *inside* an organisation (invisible from outside). NAT lets many hosts share one public address by rewriting **port numbers** as well as addresses.

### NAT's real cost
NAT works well, but it holds **per-connection state inside the network**, which violates **fate sharing** (state relevant to a connection may only be lost if the endpoint itself is lost). If the NAT reboots, every session through it dies even though both endpoints are healthy. Port forwarding is the workaround for inbound connections.

### Autonomous Systems and policy
Above addresses sits ownership. An **AS** is one administrative domain with one number; internally it runs an **IGP**, and between ASes it runs an **EGP** — **BGP**.

The point of BGP is that **routing follows money**, not distance. ASes are **customers**, **providers** or **peers**, and:

- you carry **transit** for your customers (they pay you),
- you do **not** carry transit between two peers or two providers,
- therefore real routes are **valley-free**: up to a provider (or across a peer), then down to the destination, never down-then-up.

BGP's four defining features: it is **policy-based** (not shortest-path), it is a **path vector** (announces the whole AS path, which also gives free loop detection), it allows **selective export** (reachability is *not* guaranteed by connectivity), and it **aggregates**.

Two policy levers, easy to confuse: **route selection** controls traffic *leaving* you; **route export** controls traffic *entering* you.

Useful attributes: **AS PATH** (propagated, loop detection, length), **NEXT HOP** (rewritten each AS), **LOCAL PREF** (local to one AS, higher wins), **ORIGIN** (`e` > `i` > `?`), **IGP cost** (drives **hot-potato** routing — dump traffic out of the nearest exit). Typical preference order: **customer > peer > provider**, then shortest AS path, then nearest exit.

### Why BGP is worth studying
It exposes the tensions of the real Internet: **policy beats performance**, **connectivity ≠ reachability**, arbitrary policies may not even converge, and a single withdrawal of a DNS prefix (Facebook, Oct 2021) can take a service off the planet while the machines are still running.

---

## 3. Lecture 12 — Internetworking and layering

### The problem
Once many networks are glued together, you need an **architecture**: a story about what the pieces are and, crucially, **which layer is responsible for what**.

### The five layers
**Application → Transport → Network → Data link → Physical.** Read it **bottom-up** and each layer is an **API** offered to the one above; read it **top-down** and each layer **encapsulates** what it receives, adding its own header.

The one thing to remember about each:

- **Physical** — bits on a medium.
- **Data link** — local delivery on *one* link: framing, link addresses, medium access, error detection.
- **Network** — IP. **Global** addressing and routing. Best effort. There is only one.
- **Transport** — end-to-end (process-to-process) services over IP: reliability, ordering, pacing. Two flavours: **TCP** (reliable byte stream) and **UDP** (nothing).
- **Application** — your program; HTTP, DNS, video, games.

### The narrow waist
Many link technologies below, many applications above, **one** network layer in the middle. This is *the* architectural insight of the Internet: a new link technology only has to carry IP, a new app only has to use IP, and neither needs to know about the other.

### Encapsulation ≠ encryption
A packet is a set of nested envelopes: link header around IP header around transport header around application data. Each router strips the link header and puts on a new one; the IP header survives end to end. That single sentence explains lecture 13's addressing puzzle.

### The end-to-end argument (the lecture's real content)
The "careful file transfer" thought experiment: a file arrives corrupted. The cause could be the disk, the file system, a memory error, the network, or a crash. A **perfectly reliable network does not fix this** — the endpoints can still break it. So the only *complete* fix is an **end-to-end check and retry**: checksum at the source, checksum at the destination, verify the bytes actually written to disk.

> If a function can be implemented completely and correctly with the knowledge available at the endpoints, then implementing it in the network is not necessary — and cannot be complete without endpoint help anyway.

Nuances worth internalising:

- A **lower-layer incomplete version** may still be worth having as a **performance optimisation** (if 90% of loss happens in one link, fixing it there is worth it).
- The **strong** version goes further: unnecessary lower-layer functionality is **harmful** — it costs bandwidth and latency and, worse, constrains what applications can do. A firewall that only permits ports 80 and 443 is the canonical example.

---

## 4. Lecture 13 — Local area networks

### The two questions
Zoom into a single network: **who is who** (identification), and **how does a frame get there** (delivery)?

### Who is who: MAC addresses
A **48-bit**, flat, manufacturer-assigned identifier, written as six hex pairs. Three schemes now coexist, and the difference is *meaning*:

- **IP says where you are** — topological, changes when you move, assigned by DHCP.
- **MAC says who you are** — flat, never changes, burned in.
- **Names say what humans call you.**

Flat is perfect inside one LAN (cheap, no coordination) and useless globally (no aggregation). That is why we need both.

### The Ethernet frame
Preamble + SFD (clock synchronisation) → **destination MAC**, **source MAC** (so the receiver can reply) → **EtherType** (what's inside) → payload → **FCS** (CRC for error detection).

The **64-byte minimum frame** is not arbitrary: the sender must still be transmitting when a collision signal comes back from the far end, i.e. **min transmission time > 2 × max propagation delay**. That `2` is the round trip. It reappears in lectures 15 and 16.

### Two addresses in one packet
The most examinable idea of the lecture: **IP destinations are end-to-end; Ethernet destinations are per hop.**

- Destination inside my LAN → Ethernet destination is *its* MAC.
- Destination outside → Ethernet destination is *my gateway's* MAC, while the IP destination never changes.

Switches read only the Ethernet header, and never look at IP. Routers strip the link header and forward on IP.

### ARP and DHCP — the two bootstrapping broadcasts
- **DHCP**: "what is *my* IP?" — broadcast because the host has no address yet. Returns address **plus gateway plus netmask** (the netmask is what lets the host decide "is this destination local?").
- **ARP**: "what is *your* MAC?" — broadcast to `FF:FF:FF:FF:FF:FF`, answered by unicast, then cached.

### How does a frame get there: three generations
1. **Flood everything.** Works, needs no config, wastes bandwidth, and lets everyone eavesdrop.
2. **Learning switch.** Learn from the **source**, forward by the **destination**, age out stale entries. One broadcast, then unicast forever. State is O(hosts that have spoken).
3. **Loops break it.** Loops are how you buy redundancy, and flooding in a loop multiplies copies exponentially — a **broadcast storm**.

### Spanning Tree Protocol
Keep the redundant *cabling*, but make the *forwarding* topology a tree by **blocking ports**. Every bridge stores `(Root, PathLength, NextHop)`, the root is the **lowest-ID** bridge, and the algorithm is fully distributed and asynchronous — you can only reason about it one node at a time. Ports that do not point at the root or a child get blocked (on one side, which is enough).

Two consequences that motivate the rest of the course: a spanning tree is **loop-free but not shortest-path** (traffic takes silly detours), and it **throws away capacity** (every blocked port is bandwidth you paid for).

---

## 5. Lecture 14 — Distance vector routing

### The idea
Spanning tree computes shortest paths to **one** destination (the root). **Distance vector** computes shortest paths to **every** destination, using the same trick: each router keeps a table indexed by "via which neighbour", exchanges only its **minimum** per destination (its distance vector) with **neighbours**, and repeats.

The update rule is **Bellman–Ford**: `d(x,y) = min over neighbours v of [w(x,v) + d(v,y)]`. Vector addition, then a minimum. It is iterative, asynchronous, distributed — no node ever sees the whole map.

**Good news travels fast**: a new shorter route is adopted in one round and propagates one hop per round, so convergence time is proportional to the *diameter*, not the number of nodes.

### The disaster: count to infinity
Bad news crawls. When a link becomes *more expensive* (or dies), neighbours still hold stale numbers that routed through the broken link, and each keeps adding the other's old value plus its own link cost. Distances **ratchet upward** 2, 4, 6, … toward infinity, and traffic is black-holed the whole time.

The root cause, in one line: **a router accepts a neighbour's number without knowing whether that neighbour's route comes back through itself.** DV carries distances, never paths, so it *cannot detect loops*.

### Three mitigations, ranked by what they fix
- **Poison reverse / split horizon** — never advertise a destination back to the neighbour you learned it from. Kills **2-node** loops only.
- **Maximum path length** (`MAX_DIST`) — cap the metric and treat the cap as infinity. RIP uses **16**, i.e. 15 hops. Choose `(N−1)·w_max`: too low falsely declares real routes unreachable (a correctness bug); too high counts slowly (a performance bug).
- **Holddown timers** — refuse new information about a worsened destination for a while.

Even with all three, DV recovers slowly from failures. That is precisely why link state exists.

---

## 6. Lecture 15 — Link state routing and the link layer

### Link state: everyone gets the map
Instead of trusting neighbours' verdicts, every node **floods its own neighbour list** (a **LSA**) to everybody, so every node can reconstruct the **entire graph** and run **Dijkstra** locally. Then the shortest-path tree is flattened into next hops.

Why this kills count-to-infinity: **distances are derived, never believed.** Only local, verifiable link facts are trusted.

The trade is explicit: DV has state O(nodes × degree) and tells only neighbours; LS has state O(edges) and floods to everyone on every change. LS scales better in state, worse in bandwidth.

### Data plane vs control plane
Every router has a fast path that only **reads** the routing table and a brain that **writes** it. The routing table is the *only* interface between them — that narrow contract is why forwarding can be pure hardware at nanosecond scale while routing runs at second scale. DV's control plane is "take the min of what I heard"; LS's is "rebuild the map and run Dijkstra".

### Circuit vs packet switching
The link layer's real job is **sharing a resource**. Two philosophies:

- **Circuit switching** (telephony): reserve capacity, then transfer. Guaranteed rate, no queueing, fast bulk transfer — but it **wastes bandwidth on bursty traffic**, pays **setup cost** before a single bit moves, and recovers slowly from failures because the state lives in the switches.
- **Packet switching** (the Internet): chop data into packets with headers, **store-and-forward** at each hop, **no reservations**.

The economic argument is **statistical multiplexing**. Example from the lecture: a 1 Mbps link, 35 users each needing 100 kbps 10% of the time. Circuits support 10 users with a guarantee; packets support all 35 with ~1-in-2400 chance of momentary overload. Sharing wins when demand is bursty and uncorrelated — and the price you pay is **queues and drops**.

### Sharing a wire: multiple access
Three families: **channel partitioning** (FDMA/TDMA), **taking turns** (polling, token passing — inefficient at low load, single point of failure), and **random access** (CSMA family). The elegant middle ground is **listen before you talk**.

**CSMA/CD** = carrier sense + multiple access + **collision detection** (listen while you talk, abort immediately, jam, then **binary exponential backoff**: `K ∈ {0…2^n−1}`, capped at 1023 slots, wait `K × 512` bit times). Random so colliding stations don't retry in lockstep; exponential so the wait adapts to observed contention.

Modern switched Ethernet is full duplex with one sender per direction, so collisions cannot happen — CSMA/CD is legacy. **Radio cannot be fixed this way**, which is lecture 16.

---

## 7. Lecture 16 — Wireless and mobility

### Why CSMA/CD fails on radio
- **Carrier sense is out of date.** Signals travel fast but not infinitely fast; two nodes that start almost simultaneously both hear silence.
- **You cannot detect while transmitting.** Your own signal drowns everything. Hence **collision avoidance (CA)**, never detection.
- **"Who can hear whom" is not a clean graph.** The two failure modes:
  - **Hidden terminal**: A and C both reach B but not each other → they collide **at B**.
  - **Exposed terminal**: C overhears B→A and needlessly defers, though C→D would have been fine → wasted capacity.

The three key facts: there is **no global notion of collision**; collisions happen **at the receiver**; therefore the protocol must ask *"can the receiver hear me?"* and silence nodes *near the receiver*.

### The fix: CSMA/CA with RTS/CTS
Random backoff + **ACK-or-infer-collision** handles ordinary contention. The handshake handles hidden terminals: sender sends **RTS**, receiver replies **CTS**, everyone near the receiver defers, data flows, ACK closes. **RTS protects the sender's neighbourhood; CTS protects the receiver's** — and CTS is what fixes the hidden terminal. The exposed terminal stays unfixed, and RTS/CTS is pure overhead, so real 802.11 uses it only above a size threshold.

### 802.11 in one paragraph
Infrastructure mode = **AP + BSS (cell)**. A host **scans** (passive beacons or active probes), **associates**, then uses **DHCP** to get an IP. The frame has **four** addresses (wireless source, immediate transmitter, ultimate wired destination, and an ad-hoc-only fourth) because a Wi-Fi hop sits *between* two wired hops; the AP rewrites the link header but not the IP header. **Rate adaptation** trades modulation scheme for reliability as SNR falls; **power management** lets nodes sleep between beacons while the AP buffers.

**Bluetooth** is a **piconet**: one master polls clients in 625 µs TDM slots and hops across 79 frequencies — a taking-turns protocol in the ISM band at under 10 m.

**Cellular (4G/5G)** is the same Internet protocols with a different link layer and **mobility as a first-class service**, identity in the **SIM/IMSI**, and a strong home-vs-roaming split.

### Mobility: the hard case
An IP address is simultaneously an **identity** and a **location**. Keep it fixed and routing no longer matches topology; change it and in-flight connections break.

- **Let routers handle it** (advertise a route to the mobile's permanent address) is **not scalable** — that is the flat-addressing failure again.
- So the fix lives at the **edge** (end-to-end argument in action). Vocabulary: **home network**, **HSS** (holds your identity), **visited network**, **care-of address**, **registration** (visited tells home where you are).
- **Indirect routing**: correspondent sends to the *home* address, home **tunnels** to the visited network. **Transparent**, survives moves — but suffers **triangle routing**.
- **Direct routing**: correspondent asks home for the *care-of* address and sends straight there. **Efficient**, but **not transparent**, and cached care-of addresses go stale.

**IMSI = identity (constant); IP = location (changes).** And the classic cross-layer conflict: **wireless loss is not congestion**, so TCP's automatic `cwnd` cut is the wrong reaction.

---

## 8. Lecture 17 — New networks: datacentres, CDNs, AI networks, attacks

### Datacentre networks are a different animal
Three differences drive everything: **scale** (tens of thousands of servers acting as one computer), **control** (one organisation owns every switch *and* every host's software), and **performance** (tens of µs, 10–100 Gbps links).

**Topology** is the first theme. What you want: low latency, resilience, throughput, cost-effectiveness, manageability. Line and ring topologies fail on latency (O(n) hops) and bottleneck links. Real datacentres use **trees**: the classic **fat tree** (access → aggregation → core, bandwidth increasing upward, latency O(log n)) and the modern **Clos-style fat tree**, which keeps the structure but makes *every* switch cheap and provides **many equal-cost paths** between any pair.

**Virtualisation** is the second theme: many customers, mutually hostile, sharing the same hardware. The answer is **isolation** (no interference) plus **emulation** (each customer sees the network they configured — their own firewalls, proxies, addresses). Implemented with **headers**: **VLANs** add a field to Ethernet to create separate broadcast domains (a switch honours only ports in the same VLAN); **MPLS** wraps the whole packet in a label. In datacentres the modern version is an **SDN switch in software on every host**, giving each server a private virtual address (the same address may be reused by different tenants!) and letting traffic be steered through a customer's proxy. That is exactly why it is done in host software: easy to update, and one physical host may serve several tenants.

### Equal-cost multipath and AI networks
**ECMP** hash-balances flows across equal-cost paths using the 5-tuple, so a flow always takes the same path (no reordering) — but that **pins** flows: a 32-path fabric can run hot on 4 paths. Fixes all stop pinning flows to paths: **packet spraying** (reordering cost), **adaptive routing** (switch picks the least-congested port live), **flowlet switching** (rebalance only at natural gaps — but AI traffic has no gaps).

AI clusters add: a **frontend** (ingestion, checkpointing, logging) vs a **backend** fabric connecting RDMA NICs with a non-blocking, lossless design; **scale-up** (faster links within a domain — NVLink/NVSwitch) vs **scale-out** (more nodes over Ethernet/InfiniBand).

Congestion control here is **not** Reno. **PFC** sends pause frames per priority queue to avoid drops — and can **deadlock** when buffers form a cycle. **DCQCN** uses **ECN marking** at the switch (probability rising from K_min to K_max) and a **CNP** back to the sender, which maintains a smoothed `α` and reduces/increases its rate in fast-recovery, additive-increase and hyper-increase phases. **In-band network telemetry** lets switches stamp hop IDs and latencies into packets.

### Scaling content delivery
- **Caching**: client caches, **forward proxies** (near clients, cut latency), **reverse proxies** (near servers, cut server load), all made safe by `If-modified-since`, `Expires`, `no-cache`. Failure is only **soft state**.
- **Load balancing**: stateful (measures load, keeps a map → **hard state**, breaks on failure) vs stateless (hash the flow header → nothing to lose).
- **CDNs**: servers everywhere, content pushed to the **edge**, plus a **mapping** system that sends each user to the "best" node. Directed by **DNS redirect** (rewrite URLs to CDN names; the CDN's DNS answers with the best node — location estimated from the resolver's IP), **HTTP redirect**, or **anycast**. Benefits: scale, latency, resilience, DoS absorption.
- **P2P**: the poor man's CDN — capacity *grows* with users, no single point of failure. Names become **hashes of content**, not hostnames, and routing means "who has this object?" Early systems **flooded** with a **TTL**; **BitTorrent** won by using a **tracker** plus **parallel piece download**.
- **PCDN**: CDN + crowdsourced edge nodes — cheap, but raises the ethical question of using users' uplinks.

### Security, briefly
A secure channel needs **authentication, confidentiality, integrity, availability**; this lecture only attacks availability. **DoS** stops a service without stealing anything, and works through **resource asymmetry**: reflection (**Smurf**, **DNS amplification**) turns one small request into many big replies to the victim. **DDoS** organises this with botnets (infection → command & control → assault). **SYN floods** exhaust the connection backlog with half-open connections; the correct defence is **SYN cookies** — encode the state in the sequence number so the server keeps **no** state until the handshake completes. Operational answers include blackholing, scrubbers, and CDNs, which absorb the traffic by design.

---

## 9. The through-lines (what the exam actually tests)

If you remember nothing else, remember these recurring ideas — every lecture is an instance of one of them:

1. **Hierarchy beats flatness.** DNS zones, IP prefixes, subnetting, areas, datacentre tiers. Flat anything fails to scale.
2. **Indirection is power.** DNS names, NAT ports, virtual addresses, home agents, CDN mapping.
3. **What you don't know, you must ask for.** ARP, DHCP, DNS referrals, LSAs.
4. **Local correctness vs global optimisation.** Spanning tree, hot-potato, valley-free routing, triangle routing.
5. **Cost = state + messages + convergence time.** Broadcast → learning → STP → DV → LS is one long trade-off along exactly these axes.
6. **Transparency trades against efficiency.** NAT, indirect vs direct routing, caching.
7. **Wrong assumptions in one layer break another.** Reliable network doesn't fix a bad disk (12); wireless loss isn't congestion (16); flows are not packets (17).
8. **The 2× factor is always a round trip.** Minimum frame size, collision detection, RTT.
9. **Best effort pushes correctness to the endpoints.** The end-to-end argument is the philosophical backbone of the whole course.

---

## 10. Suggested order for consolidation

| Step | Do                                                                 | Lecture |
| ---- | ------------------------------------------------------------------ | ------- |
| 1    | Redo HW3 Q1–Q3 (CIDR, DNS, BGP policy) with the notes closed       | 10–11   |
| 2    | Redo HW3 Q4–Q5, then explain the DNS resolution chain aloud        | 10–11   |
| 3    | Draw the 5-layer stack and label every header added                | 12      |
| 4    | Redo HW4 Q2: link-state table, DV state, DV table, aggregation     | 13–15   |
| 5    | Redo HW4 Q3: soft vs hard state, one failure at a time             | 12, 17  |
| 6    | Work a spanning-tree example node by node                          | 13      |
| 7    | Work a count-to-infinity trace, then re-run it with poison reverse | 14      |
| 8    | Work a CSMA/CD backoff timeline and a hidden-terminal story        | 15–16   |
| 9    | Read [[99_Cheat_Sheet]] and recite the *traps* section             | all     |
