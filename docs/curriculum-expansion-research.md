# Curriculum expansion: research and editorial record

Reviewed on 23 December 2026.

## Published scope

The expansion contains 950 practice entries across six sheets. DSA grows from
241 to 500 coding entries. OOPS, DBMS, OS, CN, and System Design each contain 90
original explanation, application, and reasoning prompts, organized into ten
steps and thirty topics. Their references provide the supporting teaching
material. Students can study, formulate an answer, check the reference, and save
their reasoning in private notes.

| Sheet | Route slug | Steps | Topics | Questions |
| --- | --- | ---: | ---: | ---: |
| Data Structures & Algorithms | `dsa` | 24 | 102 | 500 |
| Object Oriented Programming | `oops` | 10 | 30 | 90 |
| Database Management Systems | `dbms` | 10 | 30 | 90 |
| Operating Systems | `os` | 10 | 30 | 90 |
| Computer Networks | `cn` | 10 | 30 | 90 |
| System Design | `system-design` | 10 | 30 | 90 |
| **Total** | | **74** | **252** | **950** |

The existing Step 1 articles and interactive visualizations are retained. New CS
sheets use a visible study focus and primary reading references. This release
adds curricula and practice prompts; it does not add an interactive visual lab
or a worked answer for every new CS topic.

## Research method and selection

### Coding questions

- Retained all 241 existing DSA question identities, titles, and source URLs.
- Reviewed the official LeetCode problem metadata and the official CSES task
  catalog. Added 204 LeetCode and 55 CSES questions.
- Every new LeetCode entry was present in official metadata with `isPaidOnly`
  set to false at review time. The new entries comprise 54 Easy, 109 Medium,
  and 41 Hard problems. CSES difficulty labels were not invented.
- Verified all 55 new CSES task URLs directly and matched titles against the
  platform's task catalog.
- Added problems within the existing 24 steps and 102 topics, preserving the
  roadmap and its programming prerequisites. Pattern-printing exercises remain
  in their existing topic sequence.
- Rejected duplicate new source URLs and premium-only candidates. The existing
  Range Sum Query - Mutable entry appears in both the segment-tree and Fenwick
  topics intentionally, preserving its two historical progress identities.
  Therefore, the 500 DSA entries contain 499 distinct platform URLs.
- Platform accounts may be required to submit solutions. Free problem access
  is a review-time observation, not a promise that every editorial or future
  platform feature is free.

The complete addition inventory is
[dsa-additions-2026-12-23.csv](../content/review/dsa-additions-2026-12-23.csv),
including the assigned topic, canonical URL, official difficulty where available,
access check, and review date.

Primary coding catalogs:

- [LeetCode problem set](https://leetcode.com/problemset/) and its public platform metadata.
- [CSES official task catalog](https://cses.fi/problemset/).

### CS fundamentals and design prompts

The 450 new CS questions are original prompts written for The White Coder. Each
subtopic has three stable practice identities: `explain`, `apply`, and `reason`.
The progression asks students to explain a concept, work through a concrete
example, and discuss a failure mode, design choice, or tradeoff. Several applied
prompts deliberately require combining ideas from earlier topics.

Sources were selected from documentation maintained by the relevant project,
standard, textbook author, or engineering organization:

| Subject | Primary sources | Editorial emphasis |
| --- | --- | --- |
| OOPS | Oracle's Dev.java, Microsoft C++ documentation, C++ Core Guidelines, GoogleTest | Contracts, invariants, ownership, language-specific behavior, testing, and low-level design |
| DBMS | PostgreSQL 17 documentation and the Database System Concepts authors' normalization material | SQL semantics, normalization, storage, indexes, plans, isolation, recovery, and distributed data |
| OS | OSTEP by Remzi and Andrea Arpaci-Dusseau, Linux manuals, Docker documentation | Virtualization, concurrency, persistence, process isolation, and evidence-based diagnosis |
| CN | IETF RFCs, the Kurose/Ross authors' lectures, Linux networking documentation, Wireshark, Cloudflare, Kubernetes | Layer responsibilities, addressing, transport, HTTP, DNS, secure deployment boundaries, and diagnosis |
| System Design | Google SRE, Microsoft Architecture Center, AWS Builders' Library, HTTP standards | Requirements, workload estimates, data guarantees, idempotency, overload, recovery, and concrete design cases |

PostgreSQL examples are pinned to version 17 to match the project's database
baseline. C++ and Java behaviors are identified explicitly where their object
models differ. Networking references use the consolidated TCP specification
RFC 9293 and HTTP semantics RFC 9110, with separate references for HTTP/2,
HTTP/3, QUIC, and IPv6. TLS questions cover established protocol roles and secure
integration at a conceptual level.

### Reference validation

The five CS curricula use 125 distinct primary reading URLs. Automated retrieval
returned HTTP 200 for 123 of them. Two AWS Builders' Library URLs returned 403 to
the automated reader; both articles were independently opened through web
retrieval, including the retry article's current AWS Builder Center destination.
Textbook PDFs were linked to their authors' sites and checked for readable
chapter content. Full third-party chapters or solutions are not bundled into
the frontend.

Link verification establishes that a reference existed and was reachable at
review time. The original scenario questions use the sources to teach supporting
ideas; a reference is not a claim that its author published that exact prompt or
provides a single canonical answer to a design scenario.

## Learning progression

Each new subject follows this sequence:

### Object Oriented Programming

1. Objects and invariants: Classes, objects, and identity; Construction and invariants; Encapsulation and access control.
2. Abstraction and contracts: Interfaces and contracts; Abstract classes and interfaces; Composition and delegation.
3. Inheritance and polymorphism: Substitutability and hierarchies; Overloading, overriding, and hiding; Virtual dispatch and destruction.
4. Relationships and resource ownership: Association, aggregation, and composition; RAII and deterministic cleanup; Unique and shared ownership.
5. Values, copying, and moving: Copying and aliasing; Rule of zero and special members; Move semantics and slicing.
6. Expressive type design: Constness and class-wide state; Operator design; Generic programming and polymorphism.
7. Maintainable object design: Cohesion and single responsibility; Extension and dependency direction; Small interfaces and substitutable behavior.
8. Patterns through concrete problems: Strategy and policy objects; Factories and construction; Observers and adapters.
9. Robustness and verification: Exception guarantees; Test seams and doubles; Objects shared across threads.
10. Low-level design capstones: Library lending model; Parking and allocation model; Notification and order workflows.

### Database Management Systems

1. Relational modeling: Keys and integrity constraints; Relations and relational operations; Entity relationships and schema design.
2. SQL query foundations: Joins and row preservation; NULL, aggregation, and grouping; Subqueries and common table expressions.
3. Advanced SQL practice: Window functions; Set operations and query equivalence; Ordering and pagination.
4. Normalization and functional dependencies: Dependencies and candidate keys; Normal forms and decomposition; Denormalization decisions.
5. Storage and buffers: Pages, records, and heap files; Storage layouts and workload shape; Buffer pools and I/O.
6. Indexes in practice: B-trees and ordered access; Hash and specialized indexes; Composite, partial, and covering indexes.
7. Query execution and optimization: Join algorithms; Statistics and plan choices; Reading EXPLAIN safely.
8. Transactions and visibility: ACID and transaction boundaries; Isolation levels and anomalies; MVCC and snapshots.
9. Coordination and recovery: Locks and deadlocks; Write-ahead logging and crash recovery; Backups and restoration.
10. Distributed data and design reviews: Partitioning and sharding; Replication and consistency; Schema and workload capstones.

### Operating Systems

1. Processes and kernel boundaries: Processes and address spaces; Fork, exec, and process exit; System calls and privilege changes.
2. CPU scheduling: Scheduling metrics and basic policies; Priorities and feedback queues; Multicore scheduling.
3. Threads and synchronization: Thread state and shared state; Critical sections and locks; Condition variables.
4. Coordination and deadlocks: Semaphores and signaling; Deadlock conditions; Concurrent data-structure reasoning.
5. Virtual memory mechanisms: Address translation and protection; Paging and page tables; TLBs and translation overhead.
6. Memory policy and allocation: Demand paging and copy-on-write; Replacement and working sets; Allocators and fragmentation.
7. Devices and storage performance: Interrupts, polling, and DMA; Disks and SSD behavior; Caching and write completion.
8. File systems and naming: Files, descriptors, and directories; Allocation and metadata; Sharing and concurrent file access.
9. Crash consistency and availability: Journaling and ordered updates; Recovery and integrity checks; RAID and failure domains.
10. Practical systems reasoning: Virtual machines and containers; Permissions and least privilege; Performance investigation.

### Computer Networks

1. Network models and performance: Layers and encapsulation; Delay, throughput, and bottlenecks; Packet switching and statistical multiplexing.
2. Local networks and link delivery: Ethernet frames and MAC addresses; ARP and neighbor discovery; Switching, loops, and VLANs.
3. Internet addressing and diagnostics: IPv4 subnets and CIDR; IPv6 addresses and delivery; ICMP and path MTU.
4. Routing and forwarding: Forwarding and route selection; Longest-prefix matching; Interior and interdomain routing.
5. Transport endpoints and reliability: UDP and application responsibilities; TCP connection lifecycle; TCP ordering and flow control.
6. Congestion and transport performance: Congestion control; Round trips and bandwidth-delay product; QUIC transport.
7. HTTP and web delivery: HTTP semantics and method safety; HTTP versions and multiplexing; Caching and conditional requests.
8. Naming and automatic configuration: DNS resolution; DHCP and host configuration; CDNs and cache placement.
9. Secure communication and boundaries: TLS roles and identity; Segmentation and network policy; Proxies and trusted headers.
10. Network programming and diagnosis: Socket programming; Reading packet traces; End-to-end request diagnosis.

### System Design

1. Requirements and estimation: Scope and quality requirements; Capacity and back-of-the-envelope estimates; API contracts and boundaries.
2. Service foundations: Stateless application scaling; Load balancing and service discovery; Caching and invalidation.
3. Data model and access paths: Storage selection; Partition keys and hotspots; Indexes and read models.
4. Consistency and distributed state: Replication and read guarantees; Consensus and leader coordination; Cross-service transactions.
5. Asynchronous work and delivery: Queues and publish-subscribe; Idempotency and duplicate work; Retries and backpressure.
6. Reliability and operations: SLIs, SLOs, and observability; Isolation and graceful degradation; Recovery and regional failure.
7. API delivery and large payloads: Rate limits and fairness; Pagination and asynchronous APIs; Files and media delivery.
8. Design case studies: communication: URL shortener; Notification pipeline; Chat and presence.
9. Design case studies: discovery and commerce: Feed generation; Search and autocomplete; Booking and inventory.
10. Evolution and design reviews: Tradeoff-driven review; Rollouts and data migration; Load testing and cost awareness.

## Topic-to-source map

These are the actual supporting references used by the published manifests.
Additional references are included where an applied question needs a more
specific source, such as SQL NULL behavior, IPv6 Neighbor Discovery, HTTP/2,
or class-wide state.

### Object Oriented Programming references

| Topic | Supporting primary reading |
| --- | --- |
| Classes, objects, and identity | [Oracle: classes and objects](https://dev.java/learn/language/oop/classes-objects/) |
| Construction and invariants | [Microsoft: constructors](https://learn.microsoft.com/en-us/cpp/cpp/constructors-cpp) |
| Encapsulation and access control | [Microsoft: member access control](https://learn.microsoft.com/en-us/cpp/cpp/member-access-control-cpp) |
| Interfaces and contracts | [Oracle: interfaces](https://dev.java/learn/language/oop/interfaces/) |
| Abstract classes and interfaces | [Microsoft: abstract classes](https://learn.microsoft.com/en-us/cpp/cpp/abstract-classes-cpp) |
| Composition and delegation | [C++ Core Guidelines: classes and resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) |
| Substitutability and hierarchies | [Microsoft: inheritance](https://learn.microsoft.com/en-us/cpp/cpp/inheritance-cpp) |
| Overloading, overriding, and hiding | [Microsoft: function overloading](https://learn.microsoft.com/en-us/cpp/cpp/function-overloading) |
| Virtual dispatch and destruction | [Microsoft: virtual functions](https://learn.microsoft.com/en-us/cpp/cpp/virtual-functions) |
| Association, aggregation, and composition | [C++ Core Guidelines: classes and resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) |
| RAII and deterministic cleanup | [Microsoft: object lifetime and RAII](https://learn.microsoft.com/en-us/cpp/cpp/object-lifetime-and-resource-management-modern-cpp) |
| Unique and shared ownership | [Microsoft: smart pointers](https://learn.microsoft.com/en-us/cpp/cpp/smart-pointers-modern-cpp) |
| Copying and aliasing | [Microsoft: copy constructors and assignment](https://learn.microsoft.com/en-us/cpp/cpp/copy-constructors-and-copy-assignment-operators-cpp) |
| Rule of zero and special members | [C++ Core Guidelines: classes and resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) |
| Move semantics and slicing | [Microsoft: move constructors and assignment](https://learn.microsoft.com/en-us/cpp/cpp/move-constructors-and-move-assignment-operators-cpp) |
| Constness and class-wide state | [Microsoft: const](https://learn.microsoft.com/en-us/cpp/cpp/const-cpp); [Static Members (C++) / Microsoft Learn / Static Members (C++)](https://learn.microsoft.com/en-us/cpp/cpp/static-members-cpp) |
| Operator design | [Microsoft: operator overloading](https://learn.microsoft.com/en-us/cpp/cpp/operator-overloading) |
| Generic programming and polymorphism | [Microsoft: templates](https://learn.microsoft.com/en-us/cpp/cpp/templates-cpp) |
| Cohesion and single responsibility | [C++ Core Guidelines: classes and resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines); [Architectural principles - .NET / Microsoft Learn / Architectural principles](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles) |
| Extension and dependency direction | [Oracle: interfaces](https://dev.java/learn/language/oop/interfaces/); [Architectural principles - .NET / Microsoft Learn / Architectural principles](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles) |
| Small interfaces and substitutable behavior | [C++ Core Guidelines: classes and resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) |
| Strategy and policy objects | [Oracle: interfaces](https://dev.java/learn/language/oop/interfaces/) |
| Factories and construction | [Microsoft: constructors](https://learn.microsoft.com/en-us/cpp/cpp/constructors-cpp) |
| Observers and adapters | [C++ Core Guidelines: classes and resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) |
| Exception guarantees | [Microsoft: exception safety](https://learn.microsoft.com/en-us/cpp/cpp/how-to-design-for-exception-safety) |
| Test seams and doubles | [GoogleTest: primer](https://google.github.io/googletest/primer.html) |
| Objects shared across threads | [C++ Core Guidelines: concurrency](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#S-concurrency) |
| Library lending model | [C++ Core Guidelines: classes and resource management](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) |
| Parking and allocation model | [Oracle: interfaces](https://dev.java/learn/language/oop/interfaces/) |
| Notification and order workflows | [GoogleTest: primer](https://google.github.io/googletest/primer.html) |

### Database Management Systems references

| Topic | Supporting primary reading |
| --- | --- |
| Keys and integrity constraints | [PostgreSQL: constraints](https://www.postgresql.org/docs/17/ddl-constraints.html) |
| Relations and relational operations | [PostgreSQL: table expressions](https://www.postgresql.org/docs/17/queries-table-expressions.html) |
| Entity relationships and schema design | [PostgreSQL: constraints](https://www.postgresql.org/docs/17/ddl-constraints.html) |
| Joins and row preservation | [PostgreSQL: table expressions](https://www.postgresql.org/docs/17/queries-table-expressions.html) |
| NULL, aggregation, and grouping | [PostgreSQL: select lists](https://www.postgresql.org/docs/17/queries-select-lists.html); [PostgreSQL: Documentation: 17: 9.21. Aggregate Functions](https://www.postgresql.org/docs/17/functions-aggregate.html); [PostgreSQL: Documentation: 17: 9.24. Subquery Expressions](https://www.postgresql.org/docs/17/functions-subquery.html) |
| Subqueries and common table expressions | [PostgreSQL: common table expressions](https://www.postgresql.org/docs/17/queries-with.html) |
| Window functions | [PostgreSQL: window functions](https://www.postgresql.org/docs/17/tutorial-window.html) |
| Set operations and query equivalence | [PostgreSQL: combining queries](https://www.postgresql.org/docs/17/queries-union.html) |
| Ordering and pagination | [PostgreSQL: LIMIT and OFFSET](https://www.postgresql.org/docs/17/queries-limit.html) |
| Dependencies and candidate keys | [Database System Concepts authors: relational database design](https://www.db-book.com/slides-dir/PDF-dir/ch7.pdf) |
| Normal forms and decomposition | [Database System Concepts authors: relational database design](https://www.db-book.com/slides-dir/PDF-dir/ch7.pdf) |
| Denormalization decisions | [Database System Concepts authors: relational database design](https://www.db-book.com/slides-dir/PDF-dir/ch7.pdf) |
| Pages, records, and heap files | [PostgreSQL: page layout](https://www.postgresql.org/docs/17/storage-page-layout.html) |
| Storage layouts and workload shape | [PostgreSQL: physical storage](https://www.postgresql.org/docs/17/storage.html) |
| Buffer pools and I/O | [PostgreSQL: resource consumption](https://www.postgresql.org/docs/17/runtime-config-resource.html) |
| B-trees and ordered access | [PostgreSQL: index types](https://www.postgresql.org/docs/17/indexes-types.html) |
| Hash and specialized indexes | [PostgreSQL: index types](https://www.postgresql.org/docs/17/indexes-types.html) |
| Composite, partial, and covering indexes | [PostgreSQL: index-only scans](https://www.postgresql.org/docs/17/indexes-index-only-scans.html); [PostgreSQL: Documentation: 17: 11.3. Multicolumn Indexes](https://www.postgresql.org/docs/17/indexes-multicolumn.html); [PostgreSQL: Documentation: 17: 11.8. Partial Indexes](https://www.postgresql.org/docs/17/indexes-partial.html) |
| Join algorithms | [PostgreSQL: using EXPLAIN](https://www.postgresql.org/docs/17/using-explain.html) |
| Statistics and plan choices | [PostgreSQL: planner overview](https://www.postgresql.org/docs/17/planner-optimizer.html) |
| Reading EXPLAIN safely | [PostgreSQL: using EXPLAIN](https://www.postgresql.org/docs/17/using-explain.html) |
| ACID and transaction boundaries | [PostgreSQL: transactions](https://www.postgresql.org/docs/17/tutorial-transactions.html) |
| Isolation levels and anomalies | [PostgreSQL: transaction isolation](https://www.postgresql.org/docs/17/transaction-iso.html) |
| MVCC and snapshots | [PostgreSQL: concurrency control](https://www.postgresql.org/docs/17/mvcc-intro.html) |
| Locks and deadlocks | [PostgreSQL: explicit locking](https://www.postgresql.org/docs/17/explicit-locking.html) |
| Write-ahead logging and crash recovery | [PostgreSQL: write-ahead logging](https://www.postgresql.org/docs/17/wal-intro.html) |
| Backups and restoration | [PostgreSQL: backup and restore](https://www.postgresql.org/docs/17/backup.html) |
| Partitioning and sharding | [Microsoft: sharding pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding) |
| Replication and consistency | [PostgreSQL: high availability and replication](https://www.postgresql.org/docs/17/high-availability.html) |
| Schema and workload capstones | [PostgreSQL: constraints](https://www.postgresql.org/docs/17/ddl-constraints.html) |

### Operating Systems references

| Topic | Supporting primary reading |
| --- | --- |
| Processes and address spaces | [OSTEP: Processes](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-intro.pdf) |
| Fork, exec, and process exit | [OSTEP: Process API](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-api.pdf) |
| System calls and privilege changes | [OSTEP: Limited direct execution](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf) |
| Scheduling metrics and basic policies | [OSTEP: CPU scheduling](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf) |
| Priorities and feedback queues | [OSTEP: Multi-level feedback queues](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-mlfq.pdf) |
| Multicore scheduling | [OSTEP: Multiprocessor scheduling](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-multi.pdf) |
| Thread state and shared state | [OSTEP: Concurrency and threads](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf) |
| Critical sections and locks | [OSTEP: Locks](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf) |
| Condition variables | [OSTEP: Condition variables](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf) |
| Semaphores and signaling | [OSTEP: Semaphores](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf) |
| Deadlock conditions | [OSTEP: Concurrency bugs](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf) |
| Concurrent data-structure reasoning | [OSTEP: Locks](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf) |
| Address translation and protection | [OSTEP: Address spaces](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-intro.pdf) |
| Paging and page tables | [OSTEP: Paging](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf) |
| TLBs and translation overhead | [OSTEP: Translation lookaside buffers](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf) |
| Demand paging and copy-on-write | [OSTEP: Beyond physical memory: mechanisms](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys.pdf) |
| Replacement and working sets | [OSTEP: Beyond physical memory: policies](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf) |
| Allocators and fragmentation | [OSTEP: Free-space management](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-freespace.pdf) |
| Interrupts, polling, and DMA | [OSTEP: I/O devices](https://pages.cs.wisc.edu/~remzi/OSTEP/file-devices.pdf) |
| Disks and SSD behavior | [OSTEP: Hard disk drives](https://pages.cs.wisc.edu/~remzi/OSTEP/file-disks.pdf) |
| Caching and write completion | [OSTEP: Files and directories](https://pages.cs.wisc.edu/~remzi/OSTEP/file-intro.pdf) |
| Files, descriptors, and directories | [OSTEP: Files and directories](https://pages.cs.wisc.edu/~remzi/OSTEP/file-intro.pdf) |
| Allocation and metadata | [OSTEP: File system implementation](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf) |
| Sharing and concurrent file access | [OSTEP: Files and directories](https://pages.cs.wisc.edu/~remzi/OSTEP/file-intro.pdf) |
| Journaling and ordered updates | [OSTEP: Crash consistency](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf) |
| Recovery and integrity checks | [OSTEP: Crash consistency](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf) |
| RAID and failure domains | [OSTEP: RAID](https://pages.cs.wisc.edu/~remzi/OSTEP/file-raid.pdf) |
| Virtual machines and containers | [Docker: what is a container](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/) |
| Permissions and least privilege | [Linux manual: capabilities](https://man7.org/linux/man-pages/man7/capabilities.7.html) |
| Performance investigation | [Linux manual: proc filesystem](https://man7.org/linux/man-pages/man5/proc.5.html) |

### Computer Networks references

| Topic | Supporting primary reading |
| --- | --- |
| Layers and encapsulation | [Kurose and Ross: official networking lectures](https://gaia.cs.umass.edu/kurose_ross/online_lectures.htm) |
| Delay, throughput, and bottlenecks | [Kurose and Ross: official networking lectures](https://gaia.cs.umass.edu/kurose_ross/online_lectures.htm) |
| Packet switching and statistical multiplexing | [Kurose and Ross: official networking lectures](https://gaia.cs.umass.edu/kurose_ross/online_lectures.htm) |
| Ethernet frames and MAC addresses | [IETF RFC 894: IP over Ethernet](https://www.rfc-editor.org/rfc/rfc894.html) |
| ARP and neighbor discovery | [IETF RFC 826: Address Resolution Protocol](https://www.rfc-editor.org/rfc/rfc826.html); [Primary documentation](https://www.rfc-editor.org/rfc/rfc4861.html) |
| Switching, loops, and VLANs | [Linux kernel: Ethernet bridging](https://docs.kernel.org/networking/bridge.html) |
| IPv4 subnets and CIDR | [IETF RFC 4632: Classless Inter-domain Routing](https://www.rfc-editor.org/rfc/rfc4632.html) |
| IPv6 addresses and delivery | [IETF RFC 8200: IPv6](https://www.rfc-editor.org/rfc/rfc8200.html) |
| ICMP and path MTU | [IETF RFC 8201: IPv6 path MTU discovery](https://www.rfc-editor.org/rfc/rfc8201.html); [Primary documentation](https://www.rfc-editor.org/rfc/rfc792.html) |
| Forwarding and route selection | [IETF RFC 1812: IPv4 router requirements](https://www.rfc-editor.org/rfc/rfc1812.html) |
| Longest-prefix matching | [IETF RFC 4632: Classless Inter-domain Routing](https://www.rfc-editor.org/rfc/rfc4632.html) |
| Interior and interdomain routing | [IETF RFC 4271: BGP-4](https://www.rfc-editor.org/rfc/rfc4271.html); [Primary documentation](https://www.rfc-editor.org/rfc/rfc2328.html) |
| UDP and application responsibilities | [IETF RFC 768: User Datagram Protocol](https://www.rfc-editor.org/rfc/rfc768.html) |
| TCP connection lifecycle | [IETF RFC 9293: Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293.html) |
| TCP ordering and flow control | [IETF RFC 9293: Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293.html) |
| Congestion control | [IETF RFC 5681: TCP congestion control](https://www.rfc-editor.org/rfc/rfc5681.html) |
| Round trips and bandwidth-delay product | [IETF RFC 9293: Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293.html) |
| QUIC transport | [IETF RFC 9000: QUIC transport](https://www.rfc-editor.org/rfc/rfc9000.html) |
| HTTP semantics and method safety | [IETF RFC 9110: HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html) |
| HTTP versions and multiplexing | [IETF RFC 9114: HTTP/3](https://www.rfc-editor.org/rfc/rfc9114.html); [RFC 9113: HTTP/2 / RFC 9113 / HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html) |
| Caching and conditional requests | [IETF RFC 9111: HTTP caching](https://www.rfc-editor.org/rfc/rfc9111.html) |
| DNS resolution | [IETF RFC 1034: DNS concepts and facilities](https://www.rfc-editor.org/rfc/rfc1034.html) |
| DHCP and host configuration | [IETF RFC 2131: Dynamic Host Configuration Protocol](https://www.rfc-editor.org/rfc/rfc2131.html) |
| CDNs and cache placement | [Cloudflare: CDN cache control](https://developers.cloudflare.com/cache/concepts/cdn-cache-control/) |
| TLS roles and identity | [IETF RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html) |
| Segmentation and network policy | [Kubernetes: network policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/) |
| Proxies and trusted headers | [IETF RFC 9110: HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html) |
| Socket programming | [Linux manual: sockets](https://man7.org/linux/man-pages/man2/socket.2.html) |
| Reading packet traces | [Wireshark: user guide](https://www.wireshark.org/docs/wsug_html_chunked/ChapterIntroduction.html) |
| End-to-end request diagnosis | [IETF RFC 9110: HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html) |

### System Design references

| Topic | Supporting primary reading |
| --- | --- |
| Scope and quality requirements | [Google SRE: Service level objectives](https://sre.google/sre-book/service-level-objectives/) |
| Capacity and back-of-the-envelope estimates | [Google SRE: Handling overload](https://sre.google/sre-book/handling-overload/) |
| API contracts and boundaries | [Microsoft: API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design) |
| Stateless application scaling | [Google SRE: Simplicity](https://sre.google/sre-book/simplicity/) |
| Load balancing and service discovery | [Google SRE: Load balancing at the frontend](https://sre.google/sre-book/load-balancing-frontend/) |
| Caching and invalidation | [Microsoft architecture: Cache-aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) |
| Storage selection | [Microsoft: choose a data store](https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/data-store-overview) |
| Partition keys and hotspots | [Microsoft: sharding pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding) |
| Indexes and read models | [Microsoft architecture: Materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view) |
| Replication and read guarantees | [Microsoft: distributed data consistency](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels) |
| Consensus and leader coordination | [Google SRE: Managing critical state with distributed consensus](https://sre.google/sre-book/managing-critical-state/) |
| Cross-service transactions | [Microsoft architecture: Saga distributed transactions](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga) |
| Queues and publish-subscribe | [Microsoft architecture: Publisher-subscriber](https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber) |
| Idempotency and duplicate work | [AWS Builders Library: safe retries with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) |
| Retries and backpressure | [AWS Builders Library: timeouts, retries, backoff, and jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) |
| SLIs, SLOs, and observability | [Google SRE: Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/); [Google SRE: Service level objectives](https://sre.google/sre-book/service-level-objectives/) |
| Isolation and graceful degradation | [Microsoft architecture: Circuit breaker](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker) |
| Recovery and regional failure | [Google SRE: Data integrity](https://sre.google/sre-book/data-integrity/) |
| Rate limits and fairness | [Microsoft architecture: Rate limiting](https://learn.microsoft.com/en-us/azure/architecture/patterns/rate-limiting-pattern) |
| Pagination and asynchronous APIs | [Microsoft architecture: Asynchronous request-reply](https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply); [Microsoft: API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design) |
| Files and media delivery | [Microsoft architecture: Claim-check](https://learn.microsoft.com/en-us/azure/architecture/patterns/claim-check) |
| URL shortener | [Microsoft architecture: Cache-aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) |
| Notification pipeline | [Microsoft architecture: Publisher-subscriber](https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber) |
| Chat and presence | [Microsoft architecture: Queue-based load leveling](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling) |
| Feed generation | [Microsoft architecture: Materialized view](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view) |
| Search and autocomplete | [Microsoft architecture: CQRS](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs) |
| Booking and inventory | [Microsoft architecture: Saga distributed transactions](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga) |
| Tradeoff-driven review | [Google SRE: Simplicity](https://sre.google/sre-book/simplicity/) |
| Rollouts and data migration | [Microsoft architecture: Strangler fig](https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig) |
| Load testing and cost awareness | [Google SRE: Testing for reliability](https://sre.google/sre-book/testing-reliability/) |

## Integration and saved-progress compatibility

- The frontend catalog publishes all six subjects, including the new
  `system-design` slug. Sheet manifests load in separate chunks on demand.
- CS study resources open above the practice list. A shared source/content URL
  produces a single clearly labeled reference link for a question.
- Existing sheet search, bookmarks, completion filters, topic completion, and
  private notes work with every subject.
- `content/contracts/dsa-original-question-keys.json` records the 241 original
  tracked identities. A regression test requires them to remain present.
- `supabase/seed.sql` contains all 950 current practice keys. Its transaction
  retires missing catalog keys and upserts current keys without deleting private
  learning-state rows. No Supabase schema or auth-provider change is required.
- The optional FastAPI manifest validator and CLI accept `system-design`.
  Alembic revision `0004` registers that subject in a backend database. Fresh
  backend release initialization handles all reviewed manifests, while existing
  publications retain the explicit reviewed import/publish workflow.

Apply the reviewed seed during the frontend release, then verify the counts for
all six sheets. Old and new frontend catalogs can briefly differ during a
rollout; the existing alignment check keeps edits disabled until they agree.
No new paid infrastructure is needed.

## Verification

The implementation adds tests for all six static sheet routes, guest access to
the new OS sheet, a bookmarked System Design scenario, importing and publishing
each new backend subject, preservation of original DSA identities, and private
progress isolation across all six Supabase sheet catalogs.

At the local validation checkpoint, 76 frontend/database tests and 30 focused
backend tests passed. Frontend lint, formatting, and a configured production
build also passed. The deployment workflow runs the complete configured release
checks again, and GitHub CI exercises the PostgreSQL backend migration and tests.

Useful maintenance checks:

```bash
python -m app.content_cli validate-all  # Run from backend/ with its environment active.
node scripts/supabase-catalog.mjs --check
npm --prefix frontend test
npm --prefix frontend run lint
npm --prefix frontend run format:check
npm --prefix frontend run build
```

When adding or changing a question, keep its stable identity when it still
represents the same tracked exercise. Review source accessibility, regenerate
the Supabase seed, and deploy the matching catalog together with the frontend.
