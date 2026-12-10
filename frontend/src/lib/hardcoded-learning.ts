export interface HardcodedLearningModule {
  id: string;
  pathId: string;
  title: string;
  description: string;
  learningObjectives: string[];
  content: string | null;
  resourceUrl: string | null;
  estimatedDuration: string;
  displayOrder: number;
}

export interface HardcodedLearningPath {
  id: string;
  trackId: string;
  trackTitle: string;
  title: string;
  description: string;
  domain: string;
  difficultyLevel: string;
  duration: string;
  displayOrder: number;
  modules: HardcodedLearningModule[];
}

export interface HardcodedLearningTrack {
  id: string;
  title: string;
  description: string;
  category: string;
  domain: string;
  difficultyLevel: string;
  duration: string;
  thumbnailUrl: string | null;
  learningPaths: HardcodedLearningPath[];
}

export interface LearningCompletionRecord {
  completedAt: string;
}

export type LearningProgressMap = Record<string, LearningCompletionRecord>;

export const LEARNING_PROGRESS_STORAGE_KEY = "preppilot_learning_progress_v1";

export const HARDCODED_LEARNING_TRACKS: HardcodedLearningTrack[] = [
  {
    "id": "track-1",
    "title": "Software Developer Placement Programme",
    "description": "An intensive end-to-end placement preparation program designed for undergraduate engineering students targeting product-based companies and high-growth tech startups. Covers advanced DSA in C++, Operating Systems, DBMS, Computer Networks, System Design, Aptitude, and Mock Technical & HR interviews.",
    "category": "Core CS & Algorithms",
    "domain": "Core CS & Algorithms",
    "difficultyLevel": "Intermediate",
    "duration": "12 Weeks",
    "thumbnailUrl": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80",
    "learningPaths": [
      {
        "id": "track-1-path-1",
        "trackId": "track-1",
        "trackTitle": "Software Developer Placement Programme",
        "title": "Data Structures and Algorithms with C++",
        "description": "Master problem-solving patterns, algorithmic complexity, STL containers, dynamic programming, and graph algorithms using modern C++.",
        "domain": "Core CS & Algorithms",
        "difficultyLevel": "Intermediate",
        "duration": "6 Weeks",
        "displayOrder": 1,
        "modules": [
          {
            "id": "track-1-path-1-mod-1",
            "pathId": "track-1-path-1",
            "title": "C++ STL & Time-Space Complexity Analysis",
            "description": "Learn asymptotic analysis, Big-O notation, and efficient utilization of C++ Standard Template Library containers (vector, deque, priority_queue, unordered_map, set).",
            "learningObjectives": [
              "Calculate Big-O time and space complexity for recursive and iterative algorithms",
              "Select appropriate STL containers based on operational time complexities",
              "Implement custom comparator functions for sorting and priority queues"
            ],
            "content": "Practical Assignment: Solve 5 classic complexity problems on LeetCode and optimize a custom comparator for a multi-criteria leaderboard.",
            "resourceUrl": "https://en.cppreference.com/w/cpp/container",
            "estimatedDuration": "60 mins",
            "displayOrder": 1
          },
          {
            "id": "track-1-path-1-mod-2",
            "pathId": "track-1-path-1",
            "title": "Arrays, Strings, Two Pointers & Sliding Window",
            "description": "Essential linear data structure patterns: Kadane's algorithm, Dutch National Flag, two-pointer convergence, and fixed/dynamic sliding window techniques.",
            "learningObjectives": [
              "Apply two-pointer techniques to solve pair sum and container with most water problems",
              "Formulate sliding window logic to find longest substring without repeating characters",
              "Solve maximum subarray sum using Kadane's algorithm with edge cases"
            ],
            "content": "Coding Exercises: Implement Trapping Rainwater and Longest Substring Without Repeating Characters in C++.",
            "resourceUrl": "https://docs.preppilot.com/dsa/sliding-window",
            "estimatedDuration": "75 mins",
            "displayOrder": 2
          },
          {
            "id": "track-1-path-1-mod-3",
            "pathId": "track-1-path-1",
            "title": "Recursion, Backtracking & Divide-and-Conquer",
            "description": "Develop recursive intuition and explore decision trees with pruning: N-Queens problem, Sudoku solver, subset generation, and permutation algorithms.",
            "learningObjectives": [
              "Draw and trace recursive call stacks and state transition trees",
              "Implement backtracking with constraint checking and state rollback",
              "Solve combinatorial problems including Subsets II and Permutations with duplicates"
            ],
            "content": "Practical Assignment: Code the N-Queens problem and verify that no two queens attack each other across all N x N board configurations.",
            "resourceUrl": "https://docs.preppilot.com/dsa/backtracking",
            "estimatedDuration": "90 mins",
            "displayOrder": 3
          },
          {
            "id": "track-1-path-1-mod-4",
            "pathId": "track-1-path-1",
            "title": "Linked Lists, Stacks, Queues & Monotonic Structures",
            "description": "Master pointer manipulations, cycle detection (Floyd's algorithm), LRU cache design, and monotonic stack patterns for nearest greater element.",
            "learningObjectives": [
              "Reverse linked lists iteratively and in K-group batches",
              "Implement an O(1) Least Recently Used (LRU) Cache using doubly linked lists and hash maps",
              "Apply monotonic stacks to solve Next Greater Element and Largest Rectangle in Histogram"
            ],
            "content": "Coding Exercise: Implement a production-grade LRU Cache class in C++ with get(key) and put(key, value) operations running in O(1).",
            "resourceUrl": "https://docs.preppilot.com/dsa/lru-cache",
            "estimatedDuration": "75 mins",
            "displayOrder": 4
          },
          {
            "id": "track-1-path-1-mod-5",
            "pathId": "track-1-path-1",
            "title": "Binary Trees, BST & Heap / Priority Queues",
            "description": "Comprehensive hierarchical structures: tree traversals (inorder, preorder, postorder, level order), BST properties, LCA, and min/max heap operations.",
            "learningObjectives": [
              "Execute iterative and recursive tree traversals with stack/queue data structures",
              "Find Lowest Common Ancestor (LCA) in both Binary Trees and Binary Search Trees",
              "Solve Top-K Frequent Elements using min-heap priority queues in O(N log K)"
            ],
            "content": "Assignment: Implement binary tree serialization and deserialization into a comma-delimited string format.",
            "resourceUrl": "https://docs.preppilot.com/dsa/trees",
            "estimatedDuration": "80 mins",
            "displayOrder": 5
          },
          {
            "id": "track-1-path-1-mod-6",
            "pathId": "track-1-path-1",
            "title": "Dynamic Programming: 1D, 2D & Knapsack Variations",
            "description": "Transform exponential recursive solutions into polynomial time using memoization and tabulation: 0/1 Knapsack, Coin Change, and Longest Common Subsequence.",
            "learningObjectives": [
              "Identify optimal substructure and overlapping subproblems in problem statements",
              "Build top-down memoization tables and bottom-up space-optimized tabulation arrays",
              "Solve classic DP problems: Longest Increasing Subsequence (LIS) and Edit Distance"
            ],
            "content": "Practical Drills: Solve 0/1 Knapsack, Coin Change II, and Minimum Path Sum in a Grid with space optimization.",
            "resourceUrl": "https://docs.preppilot.com/dsa/dynamic-programming",
            "estimatedDuration": "90 mins",
            "displayOrder": 6
          },
          {
            "id": "track-1-path-1-mod-7",
            "pathId": "track-1-path-1",
            "title": "Graph Traversal, Shortest Paths & Placement Capstone",
            "description": "Graph representations, BFS/DFS, cycle detection in directed/undirected graphs, Topological Sort, Dijkstra's algorithm, and comprehensive assessment.",
            "learningObjectives": [
              "Represent graphs using adjacency lists and perform breadth-first / depth-first traversals",
              "Implement Dijkstra's shortest path algorithm using priority queues",
              "Execute Kahn's algorithm for Topological Sort and course scheduling dependencies"
            ],
            "content": "Final Assessment: 3 timed placement coding challenges covering Sliding Window, Monotonic Stack, and Shortest Path on Graphs.",
            "resourceUrl": "https://docs.preppilot.com/dsa/graphs",
            "estimatedDuration": "90 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-1-path-2",
        "trackId": "track-1",
        "trackTitle": "Software Developer Placement Programme",
        "title": "Core Computer Science Subjects",
        "description": "Essential theoretical and practical computer science fundamentals frequently tested in campus recruitment rounds: OS, DBMS, Computer Networks, and OOP.",
        "domain": "Core CS & Algorithms",
        "difficultyLevel": "Intermediate",
        "duration": "4 Weeks",
        "displayOrder": 2,
        "modules": [
          {
            "id": "track-1-path-2-mod-1",
            "pathId": "track-1-path-2",
            "title": "Operating Systems: Process Management, Threads & Concurrency",
            "description": "Process lifecycle states, PCB, fork() system calls, user vs kernel threads, race conditions, critical section problem, and Banker's algorithm for deadlock avoidance.",
            "learningObjectives": [
              "Differentiate between processes and threads in terms of memory and context switching",
              "Analyze deadlock conditions (Mutual exclusion, Hold & wait, No preemption, Circular wait)",
              "Explain synchronization primitives: Semaphores, Mutexes, and Monitors"
            ],
            "content": "Exercise: Trace process states in a concurrent multi-threaded execution and calculate Banker's algorithm safe sequence for a given resource allocation matrix.",
            "resourceUrl": "https://docs.preppilot.com/core-cs/os-processes",
            "estimatedDuration": "60 mins",
            "displayOrder": 1
          },
          {
            "id": "track-1-path-2-mod-2",
            "pathId": "track-1-path-2",
            "title": "Operating Systems: CPU Scheduling & Virtual Memory",
            "description": "Preemptive vs non-preemptive scheduling (FCFS, SJF, Round Robin), virtual memory, paging, page replacement algorithms (FIFO, LRU, Optimal), and thrashing.",
            "learningObjectives": [
              "Calculate average turnaround time and waiting time for Round Robin and SJF scheduling",
              "Simulate LRU and Optimal page replacement to count page faults",
              "Explain Translation Lookaside Buffer (TLB) miss penalties and multi-level page tables"
            ],
            "content": "Assignment: Compute the number of page faults for a reference string using FIFO, LRU, and Optimal page replacement policies.",
            "resourceUrl": "https://docs.preppilot.com/core-cs/os-memory",
            "estimatedDuration": "60 mins",
            "displayOrder": 2
          },
          {
            "id": "track-1-path-2-mod-3",
            "pathId": "track-1-path-2",
            "title": "DBMS: Relational Algebra, SQL Queries & Normalization",
            "description": "Relational data model, SQL inner/outer joins, subqueries, group by, having, aggregate functions, and normalization from 1NF through BCNF.",
            "learningObjectives": [
              "Write complex SQL queries utilizing self-joins, window functions, and correlated subqueries",
              "Identify functional dependencies and determine candidate keys",
              "Decompose unnormalized relations into 3NF and BCNF to eliminate update anomalies"
            ],
            "content": "Exercise: Write 10 SQL queries for an employee-department schema including finding the 2nd highest salary without using LIMIT.",
            "resourceUrl": "https://docs.preppilot.com/core-cs/dbms-sql",
            "estimatedDuration": "75 mins",
            "displayOrder": 3
          },
          {
            "id": "track-1-path-2-mod-4",
            "pathId": "track-1-path-2",
            "title": "DBMS: Transactions, ACID Properties & Concurrency Control",
            "description": "Transaction states, ACID guarantees, dirty reads, non-repeatable reads, phantom reads, Two-Phase Locking (2PL), and Write-Ahead Logging (WAL).",
            "learningObjectives": [
              "Demonstrate conflict serializability using precedence/wait-for graphs",
              "Differentiate isolation levels: Read Uncommitted, Read Committed, Repeatable Read, Serializable",
              "Explain index structures: B-Trees vs Hash indexes and their impact on query performance"
            ],
            "content": "Assignment: Draw precedence graphs for 3 transaction schedules to verify conflict serializability and identify any potential deadlocks.",
            "resourceUrl": "https://docs.preppilot.com/core-cs/dbms-transactions",
            "estimatedDuration": "65 mins",
            "displayOrder": 4
          },
          {
            "id": "track-1-path-2-mod-5",
            "pathId": "track-1-path-2",
            "title": "Computer Networks: OSI Model, TCP/IP & Socket Programming",
            "description": "7-layer OSI model vs TCP/IP stack, encapsulation/decapsulation, TCP 3-way handshake, 4-way termination, flow control (Sliding Window), and congestion control.",
            "learningObjectives": [
              "Explain the responsibilities of each layer from Physical to Application",
              "Diagram the TCP 3-way handshake and describe SYN flood attack mitigation",
              "Compare TCP reliability mechanisms against UDP low-latency transport"
            ],
            "content": "Exercise: Trace packet flow and header additions for a client requesting an HTTP page from a web server over TCP/IP.",
            "resourceUrl": "https://docs.preppilot.com/core-cs/networks-tcp",
            "estimatedDuration": "60 mins",
            "displayOrder": 5
          },
          {
            "id": "track-1-path-2-mod-6",
            "pathId": "track-1-path-2",
            "title": "Computer Networks: DNS, HTTP/HTTPS & IP Subnetting",
            "description": "Hierarchical DNS resolution, HTTP 1.1 vs HTTP/2 vs HTTP/3, TLS/SSL handshake encryption, IPv4 CIDR subnetting, and routing protocols (OSPF, BGP).",
            "learningObjectives": [
              "Calculate network addresses, broadcast addresses, and usable host ranges using CIDR notation",
              "Detail the step-by-step SSL/TLS handshake for HTTPS session key exchange",
              "Trace the recursive and iterative DNS resolution workflow"
            ],
            "content": "Assignment: Perform subnet calculations for an enterprise allocating 4 departments from a 192.168.1.0/24 network block.",
            "resourceUrl": "https://docs.preppilot.com/core-cs/networks-subnetting",
            "estimatedDuration": "60 mins",
            "displayOrder": 6
          },
          {
            "id": "track-1-path-2-mod-7",
            "pathId": "track-1-path-2",
            "title": "Object-Oriented Programming (OOP) & Core CS Placement Quiz",
            "description": "The 4 pillars of OOP (Encapsulation, Abstraction, Inheritance, Polymorphism), virtual functions, vtables in C++, SOLID principles, and comprehensive mock test.",
            "learningObjectives": [
              "Implement runtime polymorphism using virtual functions and abstract base classes",
              "Explain internal workings of vtable and vptr in C++ class hierarchies",
              "Apply SOLID principles to design extensible software modules"
            ],
            "content": "Final Assessment: 30 timed Core CS placement multiple-choice questions covering OS, DBMS, Networks, and OOP.",
            "resourceUrl": "https://docs.preppilot.com/core-cs/oop",
            "estimatedDuration": "75 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-1-path-3",
        "trackId": "track-1",
        "trackTitle": "Software Developer Placement Programme",
        "title": "Quantitative and Logical Aptitude",
        "description": "Sharpen quantitative reasoning, logical deduction, and verbal abilities for clearing online screening tests (TCS NQT, Infosys, Capgemini, Accenture, Cognizant, and product firms).",
        "domain": "Core CS & Algorithms",
        "difficultyLevel": "Foundational",
        "duration": "3 Weeks",
        "displayOrder": 3,
        "modules": [
          {
            "id": "track-1-path-3-mod-1",
            "pathId": "track-1-path-3",
            "title": "Number Systems, Divisibility & Modular Arithmetic",
            "description": "HCF and LCM shortcuts, divisibility rules for 2 through 19, power cyclicity, unit digit calculations, and remainder theorems.",
            "learningObjectives": [
              "Quickly determine the last two digits of exponential expressions",
              "Apply Chinese Remainder Theorem and Euler's totient for large powers",
              "Solve word problems involving greatest common divisors and least common multiples"
            ],
            "content": "Timed Drill: Solve 20 speed arithmetic problems in 25 minutes using modular shortcuts.",
            "resourceUrl": "https://docs.preppilot.com/aptitude/number-systems",
            "estimatedDuration": "50 mins",
            "displayOrder": 1
          },
          {
            "id": "track-1-path-3-mod-2",
            "pathId": "track-1-path-3",
            "title": "Percentages, Profit & Loss, Simple & Compound Interest",
            "description": "Fraction-to-percentage conversions, successive percentage change formulas, marked price, discount structures, and compounding intervals.",
            "learningObjectives": [
              "Apply shortcut multipliers for rapid percentage increases and decreases",
              "Compute profit/loss percentages with false weights and successive discounts",
              "Calculate difference between CI and SI for 2-year and 3-year periods"
            ],
            "content": "Exercise: Complete 15 placement aptitude questions on commercial mathematics with step-by-step verification.",
            "resourceUrl": "https://docs.preppilot.com/aptitude/percentages",
            "estimatedDuration": "50 mins",
            "displayOrder": 2
          },
          {
            "id": "track-1-path-3-mod-3",
            "pathId": "track-1-path-3",
            "title": "Time & Work, Pipes & Cisterns, Speed, Distance & Time",
            "description": "Unitary work method, efficiency ratios, alternate working days, pipes with leaks, relative speed, trains crossing platforms, and boat upstream/downstream formulas.",
            "learningObjectives": [
              "Compute days required when workers join or leave mid-project using LCM approach",
              "Solve negative work scenarios with inlet and outlet pipes",
              "Formulate relative speed equations for trains traveling in same and opposite directions"
            ],
            "content": "Drill: Solve 12 high-frequency placement questions on speed, trains, and work efficiency.",
            "resourceUrl": "https://docs.preppilot.com/aptitude/time-work",
            "estimatedDuration": "60 mins",
            "displayOrder": 3
          },
          {
            "id": "track-1-path-3-mod-4",
            "pathId": "track-1-path-3",
            "title": "Permutations, Combinations & Probability",
            "description": "Factorial notation, fundamental counting principle, circular arrangements, selection vs arrangement, conditional probability, and independent events.",
            "learningObjectives": [
              "Solve word formation and anagram problems with repeating letters",
              "Apply combination formulas for team selection and geometric combinations",
              "Calculate probability of dice rolls, card draws, and ball selection with replacement"
            ],
            "content": "Assignment: 15 probability and combinatorial placement questions with detailed solutions.",
            "resourceUrl": "https://docs.preppilot.com/aptitude/probability",
            "estimatedDuration": "60 mins",
            "displayOrder": 4
          },
          {
            "id": "track-1-path-3-mod-5",
            "pathId": "track-1-path-3",
            "title": "Logical Reasoning: Blood Relations, Direction Sense & Syllogisms",
            "description": "Family tree mapping, coded blood relations, compass directions and shortest displacement (Pythagoras), and categorical syllogisms using Venn diagrams.",
            "learningObjectives": [
              "Map complex multi-generational family trees without ambiguous gender assumptions",
              "Calculate net displacement and facing direction across multi-step routes",
              "Verify conclusion validity in All/Some/None syllogistic statements"
            ],
            "content": "Exercise: Solve 10 coded blood relation questions and 5 three-statement syllogisms.",
            "resourceUrl": "https://docs.preppilot.com/aptitude/logical-reasoning",
            "estimatedDuration": "55 mins",
            "displayOrder": 5
          },
          {
            "id": "track-1-path-3-mod-6",
            "pathId": "track-1-path-3",
            "title": "Seating Arrangements, Coding-Decoding & Complex Puzzles",
            "description": "Linear single/double row seating, circular seating facing inside/outside, alphanumeric pattern decoding, and multi-variable tabular puzzle grids.",
            "learningObjectives": [
              "Establish definite condition anchors when solving circular seating arrangements",
              "Decode letter-shift, reverse, and substitution cipher patterns",
              "Construct elimination matrices to solve floor and scheduling puzzles"
            ],
            "content": "Puzzle Set: Solve 3 classic 8-person circular seating puzzle scenarios under timed conditions.",
            "resourceUrl": "https://docs.preppilot.com/aptitude/puzzles",
            "estimatedDuration": "65 mins",
            "displayOrder": 6
          },
          {
            "id": "track-1-path-3-mod-7",
            "pathId": "track-1-path-3",
            "title": "Comprehensive Online Screening Mock Exam",
            "description": "Full-length 60-minute placement screening test covering quantitative aptitude, logical deduction, and verbal comprehension under strict time constraints.",
            "learningObjectives": [
              "Manage sectional time allocation across 30 questions under 60 minutes",
              "Practice strategic skipping of time-consuming puzzles to maximize net score",
              "Review diagnostic error analysis report to pinpoint weak domains"
            ],
            "content": "Final Assessment: 30-question simulated placement test with instant scorecard and solution keys.",
            "resourceUrl": "https://docs.preppilot.com/aptitude/mock-test",
            "estimatedDuration": "60 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-1-path-4",
        "trackId": "track-1",
        "trackTitle": "Software Developer Placement Programme",
        "title": "Technical Interview Preparation",
        "description": "Strategies, frameworks, and practical simulations to crack technical interview rounds: code walkthroughs, edge-case handling, and Low-Level System Design (LLD).",
        "domain": "System Architecture",
        "difficultyLevel": "Advanced",
        "duration": "3 Weeks",
        "displayOrder": 4,
        "modules": [
          {
            "id": "track-1-path-4-mod-1",
            "pathId": "track-1-path-4",
            "title": "Technical Communication & Whiteboard Problem Deconstruction",
            "description": "Learn how to verbalize thought processes, clarify ambiguous requirements with the interviewer, identify edge cases upfront, and validate dry-runs.",
            "learningObjectives": [
              "Structure technical problem exploration using the REACTO framework (Repeat, Examples, Approach, Code, Test, Optimize)",
              "Ask clarifying questions regarding data range, duplicates, and memory constraints",
              "Walk through complex code line-by-line using a dry-run test trace table"
            ],
            "content": "Exercise: Record a 5-minute verbal walkthrough explaining how to find the duplicate number in an array without using extra space.",
            "resourceUrl": "https://docs.preppilot.com/interview/communication",
            "estimatedDuration": "45 mins",
            "displayOrder": 1
          },
          {
            "id": "track-1-path-4-mod-2",
            "pathId": "track-1-path-4",
            "title": "Low-Level Design (LLD): Principles & Creational Patterns",
            "description": "Object-oriented design fundamentals, class diagrams, Single Responsibility, Open-Closed principle, Singleton, and Factory Method patterns in C++.",
            "learningObjectives": [
              "Apply the SOLID principles to prevent tightly coupled monolithic classes",
              "Implement thread-safe Singleton pattern using double-checked locking in C++",
              "Design extensible object hierarchies using Factory and Abstract Factory patterns"
            ],
            "content": "Coding Exercise: Implement a thread-safe Logger and Notification Factory supporting Email, SMS, and Push notifications.",
            "resourceUrl": "https://docs.preppilot.com/lld/creational-patterns",
            "estimatedDuration": "70 mins",
            "displayOrder": 2
          },
          {
            "id": "track-1-path-4-mod-3",
            "pathId": "track-1-path-4",
            "title": "LLD Behavioral Patterns & Case Study: Parking Lot System",
            "description": "Strategy, Observer, and State design patterns. Full end-to-end Low-Level Design implementation of a multi-floor Parking Lot system.",
            "learningObjectives": [
              "Implement the Observer pattern for event notification between components",
              "Apply Strategy pattern for dynamic pricing calculations (Hourly vs Vehicle Type)",
              "Structure clean C++ classes for ParkingFloor, ParkingSpot, Vehicle, and TicketManager"
            ],
            "content": "Project Assignment: Code a complete C++ Low-Level Design for a Parking Lot handling compact, large, and electric vehicle spots.",
            "resourceUrl": "https://docs.preppilot.com/lld/parking-lot",
            "estimatedDuration": "85 mins",
            "displayOrder": 3
          },
          {
            "id": "track-1-path-4-mod-4",
            "pathId": "track-1-path-4",
            "title": "High-Level Design (HLD) Foundations for Freshers",
            "description": "Fundamental distributed system concepts: Load Balancers, Reverse Proxies, Stateless Servers, Caching (Redis), Database Sharding, and Replication.",
            "learningObjectives": [
              "Explain how Layer 4 vs Layer 7 load balancers distribute incoming traffic",
              "Choose between Cache-Aside and Write-Through caching policies",
              "Calculate back-of-the-envelope storage and QPS estimates for 10 million daily users"
            ],
            "content": "Case Study: Design a URL Shortener system (TinyURL) with unique hash generation and read/write QPS calculations.",
            "resourceUrl": "https://docs.preppilot.com/hld/fundamentals",
            "estimatedDuration": "75 mins",
            "displayOrder": 4
          },
          {
            "id": "track-1-path-4-mod-5",
            "pathId": "track-1-path-4",
            "title": "Resume Project Architecture Defense & Trade-Offs",
            "description": "Learn how to defend your college and portfolio projects in front of senior engineers: explaining technology choices, bottlenecks, and alternatives.",
            "learningObjectives": [
              "Articulate why specific databases (SQL vs NoSQL) and frameworks were selected",
              "Identify the single point of failure (SPOF) in your project architecture",
              "Explain what you would redesign if the application scaled to 100,000 active users"
            ],
            "content": "Deliverable: Draft a 1-page Project Technical Defense sheet outlining architecture, database schema, and potential scaling bottlenecks.",
            "resourceUrl": "https://docs.preppilot.com/interview/project-defense",
            "estimatedDuration": "60 mins",
            "displayOrder": 5
          },
          {
            "id": "track-1-path-4-mod-6",
            "pathId": "track-1-path-4",
            "title": "Live Coding Under Time Pressure & Debugging Strategies",
            "description": "Overcoming freeze-up in live coding rounds: handling unexpected test failures, debugging infinite loops, and optimizing time complexity on the fly.",
            "learningObjectives": [
              "Methodically debug off-by-one errors and segmentation faults under observation",
              "Write modular helper functions to keep primary algorithm clean and readable",
              "Communicate bug discoveries proactively before the interviewer points them out"
            ],
            "content": "Timed Live Coding Drill: 45 minutes to implement an optimized solution for Merge K Sorted Lists with custom comparator.",
            "resourceUrl": "https://docs.preppilot.com/interview/live-coding",
            "estimatedDuration": "60 mins",
            "displayOrder": 6
          },
          {
            "id": "track-1-path-4-mod-7",
            "pathId": "track-1-path-4",
            "title": "Full Mock Technical Interview Simulation",
            "description": "A comprehensive 60-minute technical interview simulation combining DSA problem solving, core computer science questions, and project defense.",
            "learningObjectives": [
              "Demonstrate end-to-end technical competency under interview room conditions",
              "Balance algorithmic accuracy with clear verbal architectural communication",
              "Receive rubric-based scorecard detailing code quality, problem solving, and composure"
            ],
            "content": "Final Assessment: Complete PrepPilot AI-powered Mock Technical Interview session and review performance feedback.",
            "resourceUrl": "https://docs.preppilot.com/interview/simulation",
            "estimatedDuration": "60 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-1-path-5",
        "trackId": "track-1",
        "trackTitle": "Software Developer Placement Programme",
        "title": "HR and Behavioral Interview Preparation",
        "description": "Master behavioral questions, personal branding, situation handling, and managerial round discussions using the STAR methodology.",
        "domain": "Core CS & Algorithms",
        "difficultyLevel": "Foundational",
        "duration": "2 Weeks",
        "displayOrder": 5,
        "modules": [
          {
            "id": "track-1-path-5-mod-1",
            "pathId": "track-1-path-5",
            "title": "Crafting the Perfect Pitch: 'Tell Me About Yourself'",
            "description": "Structure a compelling 90-second professional narrative connecting your educational background, core technical passions, standout projects, and career aspirations.",
            "learningObjectives": [
              "Structure an introduction using the Present-Past-Future framework",
              "Highlight 2 major technical strengths with evidence rather than generic adjectives",
              "Conclude with an enthusiastic, company-specific hook"
            ],
            "content": "Assignment: Write and record your 90-second elevator pitch video or audio recording for peer review.",
            "resourceUrl": "https://docs.preppilot.com/hr/elevator-pitch",
            "estimatedDuration": "45 mins",
            "displayOrder": 1
          },
          {
            "id": "track-1-path-5-mod-2",
            "pathId": "track-1-path-5",
            "title": "The STAR Framework for Competency-Based Questions",
            "description": "Master the Situation, Task, Action, Result framework to structure clear, high-impact stories illustrating teamwork, leadership, problem-solving, and adaptability.",
            "learningObjectives": [
              "Isolate specific actions you took rather than using vague team statements",
              "Quantify results with tangible metrics (e.g., improved speed by 30%, resolved 15 bugs)",
              "Draft a portfolio of 5 reusable STAR stories covering key behavioral themes"
            ],
            "content": "Exercise: Complete the STAR worksheet for two scenarios: 'A time you faced a difficult deadline' and 'A project where you showed leadership'.",
            "resourceUrl": "https://docs.preppilot.com/hr/star-framework",
            "estimatedDuration": "55 mins",
            "displayOrder": 2
          },
          {
            "id": "track-1-path-5-mod-3",
            "pathId": "track-1-path-5",
            "title": "Handling Tough Questions: Failures, Weaknesses & Conflicts",
            "description": "Strategically tackle questions like 'What is your greatest weakness?', 'Describe a project failure', and 'Tell me about a disagreement with a team member.'",
            "learningObjectives": [
              "Present genuine professional weaknesses paired with active steps taken to improve",
              "Frame past mistakes as pivotal learning opportunities rather than blaming teammates",
              "Demonstrate emotional intelligence and constructive de-escalation in conflict scenarios"
            ],
            "content": "Exercise: Write scripted responses to the top 4 difficult HR questions with constructive self-awareness.",
            "resourceUrl": "https://docs.preppilot.com/hr/tough-questions",
            "estimatedDuration": "50 mins",
            "displayOrder": 3
          },
          {
            "id": "track-1-path-5-mod-4",
            "pathId": "track-1-path-5",
            "title": "Company Research, Culture Fit & Reverse Interviewing",
            "description": "How to thoroughly research a target company (business model, recent news, engineering blog, mission statement) and ask intelligent questions to the interviewer.",
            "learningObjectives": [
              "Analyze company engineering blogs to discover their technology stack and scale",
              "Formulate 3 strategic reverse-interview questions that showcase curiosity and depth",
              "Avoid taboo questions regarding compensation or leave policies in early rounds"
            ],
            "content": "Assignment: Pick 1 target company and create a 1-page pre-interview briefing sheet with 5 customized questions to ask the hiring manager.",
            "resourceUrl": "https://docs.preppilot.com/hr/company-research",
            "estimatedDuration": "50 mins",
            "displayOrder": 4
          },
          {
            "id": "track-1-path-5-mod-5",
            "pathId": "track-1-path-5",
            "title": "Offer Evaluation, Salary Etiquette & Placement Protocols",
            "description": "Understand campus placement guidelines, job offer letters, bond periods, variable pay vs base salary, and professional acceptance or rejection etiquette.",
            "learningObjectives": [
              "Differentiate between CTC, Gross Salary, and Take-Home pay breakdowns",
              "Compose professional emails accepting job offers or requesting deadline extensions",
              "Maintain professional conduct across placement cell policies and communications"
            ],
            "content": "Exercise: Draft a formal, professional email accepting a software engineer job offer and confirming onboarding logistics.",
            "resourceUrl": "https://docs.preppilot.com/hr/offer-etiquette",
            "estimatedDuration": "45 mins",
            "displayOrder": 5
          },
          {
            "id": "track-1-path-5-mod-6",
            "pathId": "track-1-path-5",
            "title": "Mock HR Interview & Final Placement Readiness Review",
            "description": "Full behavioral interview simulation covering motivation, cultural fit, scenario-based problem solving, and a final placement preparation readiness checklist.",
            "learningObjectives": [
              "Demonstrate confidence, steady eye contact, and positive body language",
              "Answer behavioral curveballs smoothly without defensive hesitation",
              "Review your comprehensive placement readiness scorecard before campus drive day"
            ],
            "content": "Final Assessment: Complete a full mock HR interview session on PrepPilot and review detailed behavioral feedback.",
            "resourceUrl": "https://docs.preppilot.com/hr/mock-interview",
            "estimatedDuration": "50 mins",
            "displayOrder": 6
          }
        ]
      }
    ]
  },
  {
    "id": "track-2",
    "title": "Full Stack Developer Training Programme",
    "description": "A comprehensive industry-ready full stack engineering curriculum for engineering graduates. Learn modern frontend development with React.js, robust backend microservices with Node.js and Express.js, relational database design with PostgreSQL, secure JWT authentication, RESTful APIs, and full-stack deployment.",
    "category": "Frontend Engineering",
    "domain": "Frontend Engineering",
    "difficultyLevel": "Intermediate",
    "duration": "12 Weeks",
    "thumbnailUrl": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format&fit=crop&q=80",
    "learningPaths": [
      {
        "id": "track-2-path-1",
        "trackId": "track-2",
        "trackTitle": "Full Stack Developer Training Programme",
        "title": "Frontend Development with React.js",
        "description": "Master modern client-side application engineering with React 19, TypeScript, state management, hooks, and responsive Tailwind CSS.",
        "domain": "Frontend Engineering",
        "difficultyLevel": "Intermediate",
        "duration": "5 Weeks",
        "displayOrder": 1,
        "modules": [
          {
            "id": "track-2-path-1-mod-1",
            "pathId": "track-2-path-1",
            "title": "Modern JavaScript (ES6+), DOM & TypeScript Foundations",
            "description": "Arrow functions, object destructuring, optional chaining, Promises, async/await, DOM events, and TypeScript interfaces, types, and generics.",
            "learningObjectives": [
              "Write clean asynchronous code using async/await and Promise.all()",
              "Define strict TypeScript types and interfaces for complex application state",
              "Leverage array methods (map, filter, reduce, find) for immutable data transformations"
            ],
            "content": "Coding Exercise: Implement a typed JavaScript utility library for array grouping, deduplication, and deep cloning with TypeScript.",
            "resourceUrl": "https://www.typescriptlang.org/docs/",
            "estimatedDuration": "60 mins",
            "displayOrder": 1
          },
          {
            "id": "track-2-path-1-mod-2",
            "pathId": "track-2-path-1",
            "title": "React Components, JSX Architecture & Props",
            "description": "Virtual DOM reconciliation, JSX syntax rules, functional components, props drilling, children prop composition, and conditional rendering.",
            "learningObjectives": [
              "Explain how the React Virtual DOM diffing algorithm minimizes actual browser repaints",
              "Build reusable, modular UI components with strongly typed props interfaces",
              "Implement compound component patterns using children and slot composition"
            ],
            "content": "Assignment: Create a responsive product catalog component grid supporting badge tags, rating stars, and action buttons.",
            "resourceUrl": "https://react.dev/learn",
            "estimatedDuration": "60 mins",
            "displayOrder": 2
          },
          {
            "id": "track-2-path-1-mod-3",
            "pathId": "track-2-path-1",
            "title": "State Management with React Hooks: useState, useEffect & useRef",
            "description": "Local component state, side-effect lifecycle management with cleanup functions, dependency arrays, and DOM references with useRef.",
            "learningObjectives": [
              "Manage complex component state transitions without mutating existing state objects",
              "Execute API fetch side effects with proper cancellation and error handling",
              "Utilize useRef for persisting mutable values without triggering re-renders"
            ],
            "content": "Coding Exercise: Build a live debounced search bar with autocomplete suggestions that fetches data from a public API.",
            "resourceUrl": "https://react.dev/reference/react",
            "estimatedDuration": "75 mins",
            "displayOrder": 3
          },
          {
            "id": "track-2-path-1-mod-4",
            "pathId": "track-2-path-1",
            "title": "Performance Optimization: useMemo, useCallback & React.memo",
            "description": "Prevent unnecessary component re-renders, memoize expensive calculations, and maintain stable function references across renders.",
            "learningObjectives": [
              "Profile React components using React DevTools Profiler to identify render bottlenecks",
              "Apply useMemo for CPU-intensive data transformations and filtering lists",
              "Stabilize callback function references with useCallback when passing to memoized children"
            ],
            "content": "Assignment: Benchmark and optimize a 1,000-item searchable table by applying React.memo and useCallback.",
            "resourceUrl": "https://react.dev/reference/react/useMemo",
            "estimatedDuration": "65 mins",
            "displayOrder": 4
          },
          {
            "id": "track-2-path-1-mod-5",
            "pathId": "track-2-path-1",
            "title": "Advanced Forms, Custom Hooks & Zod Validation",
            "description": "Controlled vs uncontrolled form inputs, building reusable custom hooks, Formik/React Hook Form integration, and runtime schema validation with Zod.",
            "learningObjectives": [
              "Extract repeated stateful logic into clean, reusable custom hooks",
              "Validate user inputs on change and blur using declarative Zod schemas",
              "Display field-level validation errors and handle asynchronous form submissions"
            ],
            "content": "Practical Project: Build a complete multi-step user registration form with live password strength indicator and validation.",
            "resourceUrl": "https://zod.dev",
            "estimatedDuration": "70 mins",
            "displayOrder": 5
          },
          {
            "id": "track-2-path-1-mod-6",
            "pathId": "track-2-path-1",
            "title": "Client-Side Routing & Global State with Zustand",
            "description": "React Router dynamic routes, URL query parameters, protected routes, and lightweight scalable global state management using Zustand.",
            "learningObjectives": [
              "Configure client-side routing with nested layouts and 404 fallback views",
              "Protect authenticated routes by checking token validity before rendering",
              "Create a centralized Zustand store with actions, selectors, and local storage persistence"
            ],
            "content": "Coding Exercise: Implement a global Shopping Cart and User Session store with Zustand that synchronizes across page reloads.",
            "resourceUrl": "https://github.com/pmndrs/zustand",
            "estimatedDuration": "75 mins",
            "displayOrder": 6
          },
          {
            "id": "track-2-path-1-mod-7",
            "pathId": "track-2-path-1",
            "title": "Frontend Capstone: Interactive Analytics Dashboard",
            "description": "Synthesize all React skills into a high-performance, responsive analytics dashboard featuring live charts, filterable tables, and dark mode.",
            "learningObjectives": [
              "Architect a scalable component tree with separated container and presentational logic",
              "Integrate Lucide-react icons, Tailwind utility styling, and Chart.js/Recharts data visualizations",
              "Deploy the production React application to Vercel with zero console warnings"
            ],
            "content": "Final Project: Build and deploy a complete Interactive Placement Analytics Dashboard with mock candidate data and CSV export.",
            "resourceUrl": "https://tailwindcss.com/docs",
            "estimatedDuration": "90 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-2-path-2",
        "trackId": "track-2",
        "trackTitle": "Full Stack Developer Training Programme",
        "title": "Backend Development with Node.js and Express.js",
        "description": "Build scalable, non-blocking asynchronous servers, middleware pipelines, error-handling mechanisms, and file processors using Node.js and Express.",
        "domain": "Backend Engineering",
        "difficultyLevel": "Intermediate",
        "duration": "4 Weeks",
        "displayOrder": 2,
        "modules": [
          {
            "id": "track-2-path-2-mod-1",
            "pathId": "track-2-path-2",
            "title": "Node.js Architecture: Event Loop, Libuv & Non-Blocking I/O",
            "description": "Deep dive into the Node.js runtime, single-threaded event loop phases (timers, I/O polling, check), process.nextTick(), Buffers, and Streams.",
            "learningObjectives": [
              "Explain how Libuv handles asynchronous disk and network I/O operations via thread pools",
              "Analyze order of execution between microtasks (Promises, process.nextTick) and macrotasks",
              "Stream large files chunk-by-chunk using Readable and Writable streams"
            ],
            "content": "Exercise: Write a Node.js script that streams a 500MB log file line-by-line and calculates keyword occurrences without exceeding 50MB RAM.",
            "resourceUrl": "https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/",
            "estimatedDuration": "65 mins",
            "displayOrder": 1
          },
          {
            "id": "track-2-path-2-mod-2",
            "pathId": "track-2-path-2",
            "title": "Express.js Server Architecture & RESTful Routing",
            "description": "Initialize Express applications, modular router architecture, HTTP methods (GET, POST, PUT, PATCH, DELETE), request params, query strings, and body parsers.",
            "learningObjectives": [
              "Design consistent, RESTful resource endpoints according to HTTP standards",
              "Separate concerns into Controller, Service, and Router layers",
              "Parse incoming JSON and URL-encoded request payloads safely"
            ],
            "content": "Coding Assignment: Build an Express CRUD API for student profile management with separated routing and controller layers.",
            "resourceUrl": "https://expressjs.com/en/guide/routing.html",
            "estimatedDuration": "60 mins",
            "displayOrder": 2
          },
          {
            "id": "track-2-path-2-mod-3",
            "pathId": "track-2-path-2",
            "title": "Middleware Pipeline, Logging & Centralized Error Handling",
            "description": "Express middleware execution flow (next()), third-party middleware (Morgan, Cors), Winston structured logging, and synchronous/asynchronous error handling.",
            "learningObjectives": [
              "Author custom middleware for request timing, correlation IDs, and validation",
              "Catch unhandled Promise rejections and route errors in a single centralized error handler",
              "Return standardized error response envelopes with appropriate HTTP status codes"
            ],
            "content": "Exercise: Implement a centralized error handler class in Express that maps operational errors (400, 401, 404, 429) vs unexpected system faults (500).",
            "resourceUrl": "https://expressjs.com/en/guide/error-handling.html",
            "estimatedDuration": "70 mins",
            "displayOrder": 3
          },
          {
            "id": "track-2-path-2-mod-4",
            "pathId": "track-2-path-2",
            "title": "Data Validation, Sanitization & API Security Hardening",
            "description": "Input validation with Zod, preventing NoSQL/SQL injection, cross-site scripting (XSS) prevention, Helmet security headers, CORS origin restrictions, and rate limiting.",
            "learningObjectives": [
              "Validate incoming JSON request bodies against strict schemas before hitting database logic",
              "Configure Helmet middleware to set Content-Security-Policy, X-Frame-Options, and HSTS headers",
              "Implement IP-based rate limiting to protect endpoints against brute force attacks"
            ],
            "content": "Practical Assignment: Secure an Express application using Helmet, Cors whitelist, Express-rate-limit, and Zod input validation middleware.",
            "resourceUrl": "https://expressjs.com/en/advanced/best-practice-security.html",
            "estimatedDuration": "65 mins",
            "displayOrder": 4
          },
          {
            "id": "track-2-path-2-mod-5",
            "pathId": "track-2-path-2",
            "title": "File Uploads, Multipart Data & Cloud Storage Integration",
            "description": "Handling binary file uploads using Multer, file type MIME validation, disk storage vs memory buffer, and uploading assets to Supabase Storage or AWS S3.",
            "learningObjectives": [
              "Configure Multer with file size limits and file extension filtering",
              "Upload processed binary buffers directly to cloud object storage buckets",
              "Generate signed URLs for secure, time-limited asset downloads"
            ],
            "content": "Coding Project: Implement a resume and avatar upload endpoint that validates PDF/PNG formats and uploads them to Supabase Storage.",
            "resourceUrl": "https://github.com/expressjs/multer",
            "estimatedDuration": "75 mins",
            "displayOrder": 5
          },
          {
            "id": "track-2-path-2-mod-6",
            "pathId": "track-2-path-2",
            "title": "Performance Optimization, Clustering & Worker Threads",
            "description": "Scale Node.js applications across multiple CPU cores using the Cluster module, offload CPU-intensive tasks with Worker Threads, and profile memory leaks.",
            "learningObjectives": [
              "Fork multiple worker processes using Node.js Cluster to handle increased concurrent traffic",
              "Delegate CPU-bound computations (e.g., image resizing or crypto hashing) to Worker Threads",
              "Monitor server health, uptime, and memory usage via a dedicated healthcheck endpoint"
            ],
            "content": "Exercise: Benchmark an Express server under load with Autocannon before and after enabling multi-core clustering.",
            "resourceUrl": "https://nodejs.org/api/cluster.html",
            "estimatedDuration": "70 mins",
            "displayOrder": 6
          },
          {
            "id": "track-2-path-2-mod-7",
            "pathId": "track-2-path-2",
            "title": "Backend Capstone: Production Microservice API",
            "description": "Construct, test, and document an enterprise-ready Express.js backend microservice featuring structured logging, configuration management, and health checks.",
            "learningObjectives": [
              "Assemble a production-grade folder structure (config, controllers, services, middleware, routes)",
              "Document all endpoints using OpenAPI/Swagger interactive UI",
              "Verify server stability under concurrent requests and error conditions"
            ],
            "content": "Final Project: Complete and deploy a modular Career Opportunities backend microservice with full CRUD and health monitoring.",
            "resourceUrl": "https://swagger.io/specification/",
            "estimatedDuration": "90 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-2-path-3",
        "trackId": "track-2",
        "trackTitle": "Full Stack Developer Training Programme",
        "title": "Database Management with PostgreSQL",
        "description": "Learn relational database design, data modeling, SQL queries, indexing strategies, constraints, transactions, and Supabase PostgreSQL integration.",
        "domain": "Backend Engineering",
        "difficultyLevel": "Intermediate",
        "duration": "4 Weeks",
        "displayOrder": 3,
        "modules": [
          {
            "id": "track-2-path-3-mod-1",
            "pathId": "track-2-path-3",
            "title": "Relational Modeling & Schema Design in PostgreSQL",
            "description": "Entity-Relationship (ER) diagrams, primary keys, composite keys, foreign key constraints (ON DELETE CASCADE, RESTRICT), data types (UUID, JSONB, TIMESTAMPTZ).",
            "learningObjectives": [
              "Design 3NF relational schemas for multi-tenant applications",
              "Select appropriate PostgreSQL data types: UUID vs SERIAL, JSONB for flexible attributes",
              "Define foreign key constraints with safe referential integrity cascade policies"
            ],
            "content": "Assignment: Draw an ER diagram and write DDL SQL scripts to create a university recruitment portal database schema.",
            "resourceUrl": "https://www.postgresql.org/docs/current/ddl.html",
            "estimatedDuration": "65 mins",
            "displayOrder": 1
          },
          {
            "id": "track-2-path-3-mod-2",
            "pathId": "track-2-path-3",
            "title": "Advanced SQL Queries: Joins, Subqueries & Window Functions",
            "description": "Master INNER, LEFT, RIGHT, FULL OUTER joins, self-joins, correlated subqueries, Common Table Expressions (WITH clauses), and window functions (RANK, ROW_NUMBER, DENSE_RANK).",
            "learningObjectives": [
              "Construct multi-table JOIN queries to extract relational data efficiently",
              "Utilize Window Functions for pagination, running totals, and ranking without GROUP BY collapses",
              "Write readable recursive CTEs for hierarchical data structures"
            ],
            "content": "Exercise: Write 10 advanced SQL queries solving analytical questions like 'Top 3 scorers per department' and 'Rolling 7-day user signup average'.",
            "resourceUrl": "https://www.postgresql.org/docs/current/tutorial-window.html",
            "estimatedDuration": "75 mins",
            "displayOrder": 2
          },
          {
            "id": "track-2-path-3-mod-3",
            "pathId": "track-2-path-3",
            "title": "Indexing Strategies, Query Planning & Performance Tuning",
            "description": "B-Tree indexes, Hash indexes, GIN/GiST indexes for text and JSONB, composite indexes, partial indexes, and reading EXPLAIN ANALYZE execution plans.",
            "learningObjectives": [
              "Diagnose slow queries using EXPLAIN (ANALYZE, BUFFERS) to detect Sequential Scans",
              "Create composite indexes matching column ordering in WHERE and ORDER BY clauses",
              "Index JSONB columns with GIN indexes for fast key-value lookups"
            ],
            "content": "Assignment: Optimize a query scanning 100,000 rows from 450ms down to under 5ms using appropriate B-Tree and partial indexes.",
            "resourceUrl": "https://www.postgresql.org/docs/current/indexes.html",
            "estimatedDuration": "70 mins",
            "displayOrder": 3
          },
          {
            "id": "track-2-path-3-mod-4",
            "pathId": "track-2-path-3",
            "title": "Transactions, ACID Guarantees & Row-Level Security (RLS)",
            "description": "BEGIN, COMMIT, ROLLBACK transactions, transaction isolation levels (Read Committed, Repeatable Read, Serializable), row-level locks (FOR UPDATE), and Supabase RLS policies.",
            "learningObjectives": [
              "Implement atomic multi-step database transactions with rollback on failure",
              "Prevent race conditions and double-spending anomalies using SELECT FOR UPDATE",
              "Author fine-grained PostgreSQL Row-Level Security (RLS) policies based on auth.uid()"
            ],
            "content": "Coding Exercise: Implement a money transfer transaction in PostgreSQL that safely transfers balance between two accounts without concurrency race conditions.",
            "resourceUrl": "https://supabase.com/docs/guides/auth/row-level-security",
            "estimatedDuration": "75 mins",
            "displayOrder": 4
          },
          {
            "id": "track-2-path-3-mod-5",
            "pathId": "track-2-path-3",
            "title": "Database Migrations, Versioning & Seeding",
            "description": "Database change management, forward migrations, rollback strategies, idempotency (IF NOT EXISTS), and populating reproducible development seeds.",
            "learningObjectives": [
              "Write repeatable, safe SQL migration scripts that run smoothly without downtime",
              "Structure migration rollback scripts to undo schema alterations",
              "Automate data seeding for local development and continuous integration environments"
            ],
            "content": "Exercise: Create a 3-step migration sequence that adds new columns, migrates existing data, and enforces NOT NULL constraints safely.",
            "resourceUrl": "https://www.postgresql.org/docs/current/ddl-alter.html",
            "estimatedDuration": "60 mins",
            "displayOrder": 5
          },
          {
            "id": "track-2-path-3-mod-6",
            "pathId": "track-2-path-3",
            "title": "Object-Relational Mapping (ORM) with Prisma & Type-Safety",
            "description": "Prisma schema modeling, Prisma Client queries, relation filters, nested writes, transactions, and end-to-end TypeScript type-safety.",
            "learningObjectives": [
              "Define schemas using Prisma syntax and generate matching PostgreSQL tables",
              "Execute type-safe queries preventing typo-based runtime SQL exceptions",
              "Perform atomic nested writes (e.g. creating user with nested profile and address records)"
            ],
            "content": "Assignment: Integrate Prisma ORM with Express to replace raw SQL queries with type-safe Prisma client methods.",
            "resourceUrl": "https://www.prisma.io/docs",
            "estimatedDuration": "70 mins",
            "displayOrder": 6
          },
          {
            "id": "track-2-path-3-mod-7",
            "pathId": "track-2-path-3",
            "title": "Database Capstone: High-Throughput Relational Architecture",
            "description": "Synthesize relational design, indexes, triggers, constraints, RLS policies, and complex views into a production-grade database instance.",
            "learningObjectives": [
              "Deploy a normalized database schema with full constraint validation and foreign keys",
              "Create materialized views with automated refresh triggers for analytics reporting",
              "Benchmark query latency under concurrent simulated traffic"
            ],
            "content": "Final Project: Deliver a fully indexed, RLS-secured PostgreSQL schema for an interview preparation platform supporting 50 concurrent transactions.",
            "resourceUrl": "https://www.postgresql.org/docs/current/",
            "estimatedDuration": "85 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-2-path-4",
        "trackId": "track-2",
        "trackTitle": "Full Stack Developer Training Programme",
        "title": "Authentication and REST API Development",
        "description": "Implement enterprise-grade authentication, JWT token rotation, bcrypt password hashing, OAuth2 social login, and RESTful API standards.",
        "domain": "System Architecture",
        "difficultyLevel": "Intermediate",
        "duration": "3 Weeks",
        "displayOrder": 4,
        "modules": [
          {
            "id": "track-2-path-4-mod-1",
            "pathId": "track-2-path-4",
            "title": "Authentication vs Authorization & Cryptographic Password Hashing",
            "description": "Core authentication concepts, salting and hashing passwords using bcrypt, preventing timing attacks, and secure storage in database profiles.",
            "learningObjectives": [
              "Explain why plain MD5 and SHA-256 are dangerous for passwords compared to bcrypt work factors",
              "Implement asynchronous password hashing with 12 salt rounds during registration",
              "Verify passwords securely with bcrypt.compare() preventing timing leaks"
            ],
            "content": "Exercise: Build a secure user registration and login service that validates passwords and hashes them with bcrypt.",
            "resourceUrl": "https://github.com/kelektiv/node.bcrypt.js",
            "estimatedDuration": "60 mins",
            "displayOrder": 1
          },
          {
            "id": "track-2-path-4-mod-2",
            "pathId": "track-2-path-4",
            "title": "JSON Web Tokens (JWT) & Refresh Token Rotation",
            "description": "Structure of JWTs (Header, Payload, Signature), signing tokens with HMAC-SHA256 vs RS256, short-lived access tokens, and secure httpOnly refresh token rotation.",
            "learningObjectives": [
              "Sign and verify JWT access tokens with expiration timestamps (15 minutes)",
              "Store refresh tokens in secure, httpOnly, sameSite cookies to mitigate XSS attacks",
              "Implement refresh token rotation to invalidate compromised tokens upon use"
            ],
            "content": "Coding Assignment: Build an Express auth middleware that validates JWT bearer tokens and attaches the verified user payload to the request object.",
            "resourceUrl": "https://jwt.io/introduction",
            "estimatedDuration": "75 mins",
            "displayOrder": 2
          },
          {
            "id": "track-2-path-4-mod-3",
            "pathId": "track-2-path-4",
            "title": "Role-Based Access Control (RBAC) & Route Protection",
            "description": "Defining user roles ('student', 'interviewer', 'admin'), permission matrices, hierarchical roles, and higher-order middleware guards for route security.",
            "learningObjectives": [
              "Design an RBAC permission checking middleware: authorize('admin', 'interviewer')",
              "Protect sensitive administrative routes from unauthorized student access",
              "Enforce resource ownership (users can only edit their own profile, admins can edit all)"
            ],
            "content": "Exercise: Implement a reusable requireRole(['admin']) middleware and test it against student and admin user tokens.",
            "resourceUrl": "https://docs.preppilot.com/auth/rbac",
            "estimatedDuration": "65 mins",
            "displayOrder": 3
          },
          {
            "id": "track-2-path-4-mod-4",
            "pathId": "track-2-path-4",
            "title": "OAuth2 & Social Login (Google & GitHub Auth)",
            "description": "OAuth2 authorization code grant flow, client IDs, client secrets, redirect URIs, state parameters to prevent CSRF, and exchanging codes for user profiles.",
            "learningObjectives": [
              "Diagram the OAuth2 authorization code flow between Client, Server, and Identity Provider",
              "Exchange authorization code for access tokens with Google/GitHub API",
              "Link external OAuth identities with existing internal database user records"
            ],
            "content": "Project Exercise: Integrate Google OAuth2 social login into an Express backend and link user accounts on email match.",
            "resourceUrl": "https://oauth.net/2/",
            "estimatedDuration": "75 mins",
            "displayOrder": 4
          },
          {
            "id": "track-2-path-4-mod-5",
            "pathId": "track-2-path-4",
            "title": "RESTful API Standards, Versioning & Swagger Documentation",
            "description": "REST architectural constraints, uniform resource identifiers (URIs), appropriate HTTP verbs and status codes, semantic API versioning (/api/v1), and Swagger/OpenAPI.",
            "learningObjectives": [
              "Choose accurate HTTP status codes (200, 201, 204, 400, 401, 403, 404, 409, 422, 500)",
              "Structure API versioning in URLs to guarantee backward compatibility for clients",
              "Generate interactive API documentation using swagger-ui-express and JSDoc annotations"
            ],
            "content": "Assignment: Document an entire Authentication and User Management API using OpenAPI 3.0 annotations and expose it via /api-docs.",
            "resourceUrl": "https://restfulapi.net/",
            "estimatedDuration": "65 mins",
            "displayOrder": 5
          },
          {
            "id": "track-2-path-4-mod-6",
            "pathId": "track-2-path-4",
            "title": "API Security: Rate Limiting, CSRF Protection & CORS Whitelisting",
            "description": "Protecting APIs against brute force, cross-site request forgery (CSRF), cross-origin resource sharing (CORS) misconfigurations, and clickjacking.",
            "learningObjectives": [
              "Configure express-rate-limit with memory/Redis storage to prevent login credential stuffing",
              "Implement Double Submit Cookie pattern or custom headers to prevent CSRF exploits",
              "Configure strict CORS headers permitting only whitelisted frontend domains"
            ],
            "content": "Security Lab: Run automated security tests against an API and fix 3 vulnerabilities related to permissive CORS and missing rate limits.",
            "resourceUrl": "https://owasp.org/www-project-api-security/",
            "estimatedDuration": "70 mins",
            "displayOrder": 6
          },
          {
            "id": "track-2-path-4-mod-7",
            "pathId": "track-2-path-4",
            "title": "Authentication Capstone: Production Auth Microservice",
            "description": "Assemble a complete, battle-tested authentication service featuring signup, login, JWT refresh rotation, password reset via email, and role-based access control.",
            "learningObjectives": [
              "Implement token-based password reset with timed cryptographic tokens",
              "Enforce security headers, rate limits, and sanitized responses",
              "Verify complete auth flow through automated integration tests with Supertest"
            ],
            "content": "Final Project: Deliver a standalone, production-ready Auth Service with automated test coverage and Swagger documentation.",
            "resourceUrl": "https://docs.preppilot.com/auth/capstone",
            "estimatedDuration": "85 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-2-path-5",
        "trackId": "track-2",
        "trackTitle": "Full Stack Developer Training Programme",
        "title": "Full Stack Project Development",
        "description": "Synthesize frontend and backend skills into a comprehensive, production-grade full-stack web application deployed to cloud infrastructure.",
        "domain": "System Architecture",
        "difficultyLevel": "Advanced",
        "duration": "4 Weeks",
        "displayOrder": 5,
        "modules": [
          {
            "id": "track-2-path-5-mod-1",
            "pathId": "track-2-path-5",
            "title": "Full-Stack Architecture Planning & Monorepo Configuration",
            "description": "System architecture design, entity relationship diagrams, API contracts between frontend and backend, monorepo configuration with npm/pnpm workspaces.",
            "learningObjectives": [
              "Draft a complete Product Requirements Document (PRD) and architecture blueprint",
              "Define shared TypeScript types and API interfaces between client and server",
              "Configure a clean workspace for concurrent frontend and backend development"
            ],
            "content": "Assignment: Create an architecture proposal document with system diagram, database schema, and REST API contract specification.",
            "resourceUrl": "https://docs.preppilot.com/fullstack/architecture",
            "estimatedDuration": "60 mins",
            "displayOrder": 1
          },
          {
            "id": "track-2-path-5-mod-2",
            "pathId": "track-2-path-5",
            "title": "Connecting React Frontend with Backend REST APIs",
            "description": "Axios client setup with request/response interceptors for automatic JWT renewal, TanStack React Query for data fetching, caching, and optimistic UI updates.",
            "learningObjectives": [
              "Configure Axios interceptors to intercept 401 errors, refresh tokens, and retry requests transparently",
              "Leverage React Query hooks (useQuery, useMutation) for automatic background data refetching",
              "Implement optimistic UI updates for instant perceived application speed"
            ],
            "content": "Coding Exercise: Connect a React dashboard to backend CRUD endpoints with automatic JWT token refresh on expiration.",
            "resourceUrl": "https://tanstack.com/query/latest",
            "estimatedDuration": "75 mins",
            "displayOrder": 2
          },
          {
            "id": "track-2-path-5-mod-3",
            "pathId": "track-2-path-5",
            "title": "Real-Time Updates with WebSockets & Supabase Realtime",
            "description": "Bidirectional real-time communication using Socket.io or Supabase Realtime channels, subscribing to database INSERT/UPDATE events, and live notifications.",
            "learningObjectives": [
              "Establish persistent WebSocket connections between React client and Express server",
              "Subscribe to Supabase PostgreSQL table change streams in real-time",
              "Build an interactive live notification bell badge that increments instantly on events"
            ],
            "content": "Project Lab: Implement a live real-time candidate assessment scoring feed that broadcasts scores to interviewers without page reloads.",
            "resourceUrl": "https://supabase.com/docs/guides/realtime",
            "estimatedDuration": "80 mins",
            "displayOrder": 3
          },
          {
            "id": "track-2-path-5-mod-4",
            "pathId": "track-2-path-5",
            "title": "Automated Testing: Unit, Integration & End-to-End Tests",
            "description": "Testing pyramid: Unit testing backend business logic with Jest, API integration tests with Supertest, and React component tests with React Testing Library.",
            "learningObjectives": [
              "Write isolated unit tests with mock database dependencies",
              "Test HTTP API endpoints including status codes, headers, and response payloads using Supertest",
              "Verify user interactions and form submissions in React components using React Testing Library"
            ],
            "content": "Assignment: Write an automated test suite achieving 80% test coverage across authentication and module progress tracking services.",
            "resourceUrl": "https://jestjs.io/docs/getting-started",
            "estimatedDuration": "75 mins",
            "displayOrder": 4
          },
          {
            "id": "track-2-path-5-mod-5",
            "pathId": "track-2-path-5",
            "title": "Containerization with Docker & Multi-Stage Builds",
            "description": "Docker fundamentals, writing efficient Dockerfiles, multi-stage builds to minimize image size, Docker Compose for multi-container orchestration (App, Database, Redis).",
            "learningObjectives": [
              "Containerize a Next.js frontend and Express backend using slim Alpine images",
              "Configure Docker Compose to spin up the entire application stack with a single command",
              "Manage persistent volumes and internal network bridges between containers"
            ],
            "content": "Exercise: Write a docker-compose.yml file that launches the frontend, backend, and PostgreSQL database with health checks.",
            "resourceUrl": "https://docs.docker.com/get-started/",
            "estimatedDuration": "70 mins",
            "displayOrder": 5
          },
          {
            "id": "track-2-path-5-mod-6",
            "pathId": "track-2-path-5",
            "title": "Continuous Integration & Deployment (CI/CD) with GitHub Actions",
            "description": "Automating testing and deployment pipelines: GitHub Actions workflows, linting, build checks, environment secrets management, and zero-downtime deployment.",
            "learningObjectives": [
              "Construct a GitHub Actions YAML workflow that runs linters and test suites on pull requests",
              "Store and inject production secrets securely using GitHub Secrets",
              "Deploy the frontend to Vercel and backend to Railway/Render automatically upon merge to main"
            ],
            "content": "Assignment: Set up a functional GitHub Actions CI pipeline that blocks pull requests if automated tests fail.",
            "resourceUrl": "https://docs.github.com/en/actions",
            "estimatedDuration": "65 mins",
            "displayOrder": 6
          },
          {
            "id": "track-2-path-5-mod-7",
            "pathId": "track-2-path-5",
            "title": "Full Stack Capstone: End-to-End Production Showcase",
            "description": "Final project showcase: Deploy, test, profile, and defend a complete production-grade full-stack web application suitable for top-tier software engineering placement interviews.",
            "learningObjectives": [
              "Demonstrate a live, public URL with responsive UI, real database persistence, and authentication",
              "Present architecture trade-offs, scalability considerations, and security safeguards to evaluators",
              "Package source code on GitHub with professional README, setup guides, and architectural diagrams"
            ],
            "content": "Final Capstone: Present and defend your full-stack web application in a simulated senior engineer code review interview.",
            "resourceUrl": "https://docs.preppilot.com/fullstack/capstone",
            "estimatedDuration": "90 mins",
            "displayOrder": 7
          }
        ]
      }
    ]
  },
  {
    "id": "track-3",
    "title": "AI and Machine Learning Career Programme",
    "description": "A comprehensive applied AI career program preparing engineering students for Machine Learning Engineer, Data Scientist, and Generative AI roles. Master Python, NumPy, Pandas, Scikit-Learn, Deep Learning with PyTorch, Vector Search, and LLM Application Engineering.",
    "category": "AI / ML Engineering",
    "domain": "AI / ML Engineering",
    "difficultyLevel": "Intermediate",
    "duration": "12 Weeks",
    "thumbnailUrl": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&auto=format&fit=crop&q=80",
    "learningPaths": [
      {
        "id": "track-3-path-1",
        "trackId": "track-3",
        "trackTitle": "AI and Machine Learning Career Programme",
        "title": "Python for AI and Machine Learning",
        "description": "Core Python programming with focus on data structures, OOP, list comprehensions, functional programming, and memory management for ML workflows.",
        "domain": "AI / ML Engineering",
        "difficultyLevel": "Foundational",
        "duration": "4 Weeks",
        "displayOrder": 1,
        "modules": [
          {
            "id": "track-3-path-1-mod-1",
            "pathId": "track-3-path-1",
            "title": "Python Fundamentals & Data Structures for AI",
            "description": "Python data structures (lists, tuples, dicts, sets), list and dict comprehensions, slicing, unpacking operators (*args, **kwargs), and memory mutability.",
            "learningObjectives": [
              "Write concise, idiomatic Python using list and dictionary comprehensions",
              "Select optimal data structures for O(1) key lookups vs ordered sequential access",
              "Manage variable scoping, namespaces, and deep vs shallow object copying"
            ],
            "content": "Coding Exercise: Implement a text token frequency analyzer in pure Python using defaultdict and Counter.",
            "resourceUrl": "https://docs.python.org/3/tutorial/",
            "estimatedDuration": "55 mins",
            "displayOrder": 1
          },
          {
            "id": "track-3-path-1-mod-2",
            "pathId": "track-3-path-1",
            "title": "Object-Oriented Python & Custom Data Types",
            "description": "Classes, instances, inheritance, dunder methods (__init__, __repr__, __len__, __getitem__), properties (@property), and encapsulation for ML pipelines.",
            "learningObjectives": [
              "Construct modular object-oriented Python classes representing datasets and models",
              "Implement custom iterable classes using __iter__ and __next__ protocols",
              "Leverage magic methods to enable arithmetic operators on custom mathematical classes"
            ],
            "content": "Assignment: Implement a custom Vector2D and Vector3D class supporting vector addition, dot product, and Euclidean norm calculation.",
            "resourceUrl": "https://docs.python.org/3/reference/datamodel.html",
            "estimatedDuration": "65 mins",
            "displayOrder": 2
          },
          {
            "id": "track-3-path-1-mod-3",
            "pathId": "track-3-path-1",
            "title": "File I/O, JSON, CSV & Exception Handling",
            "description": "Working with structured data formats (CSV, JSON, XML), context managers (with statement), custom exceptions, and robust error handling in data ingestion.",
            "learningObjectives": [
              "Safely read and write large files using context managers to prevent descriptor leaks",
              "Serialize and deserialize nested Python dictionaries with the json module",
              "Author custom exception hierarchies for data validation failures"
            ],
            "content": "Exercise: Build a robust data ingestion script that parses corrupt CSV files, logs errors, and outputs clean structured JSON records.",
            "resourceUrl": "https://docs.python.org/3/tutorial/errors.html",
            "estimatedDuration": "60 mins",
            "displayOrder": 3
          },
          {
            "id": "track-3-path-1-mod-4",
            "pathId": "track-3-path-1",
            "title": "Generators, Iterators & Memory Optimization for Large Datasets",
            "description": "Lazy evaluation with generator functions (yield), generator expressions, itertools module, and streaming gigabyte-scale datasets without memory exhaustion.",
            "learningObjectives": [
              "Contrast in-memory list evaluation against memory-efficient generator streaming",
              "Chain generator pipelines using itertools (islice, chain, groupby)",
              "Measure and profile memory allocation of Python scripts using tracemalloc"
            ],
            "content": "Lab Assignment: Write a generator pipeline that streams a multi-gigabyte server log file and calculates hourly error rates in constant memory.",
            "resourceUrl": "https://docs.python.org/3/howto/functional.html",
            "estimatedDuration": "65 mins",
            "displayOrder": 4
          },
          {
            "id": "track-3-path-1-mod-5",
            "pathId": "track-3-path-1",
            "title": "Virtual Environments, Package Management & Code Quality",
            "description": "Managing Python dependencies with virtual environments (venv, conda), requirements.txt, pyproject.toml, and code formatting/linting with Black, Flake8, and Mypy.",
            "learningObjectives": [
              "Isolate project dependencies using lightweight virtual environments",
              "Enforce strict static type checking in Python using Mypy annotations",
              "Configure pre-commit hooks to automate code styling and lint checks"
            ],
            "content": "Exercise: Setup a standardized ML project repository with virtual environment, strict Mypy type hints, and automated formatting.",
            "resourceUrl": "https://mypy.readthedocs.io/",
            "estimatedDuration": "50 mins",
            "displayOrder": 5
          },
          {
            "id": "track-3-path-1-mod-6",
            "pathId": "track-3-path-1",
            "title": "Regular Expressions & Text Preprocessing for NLP",
            "description": "Pattern matching with Python's re module, string cleaning, stripping punctuation, stopword filtering, tokenization, and regex for data extraction.",
            "learningObjectives": [
              "Formulate regular expressions to extract emails, phone numbers, and URLs from raw text",
              "Perform text normalization: lowercasing, accent removal, and whitespace collapsing",
              "Build a modular text preprocessing pipeline for natural language processing models"
            ],
            "content": "Assignment: Create a resume parser utility in Python that extracts candidate email, phone number, and technical skill keywords using Regex.",
            "resourceUrl": "https://docs.python.org/3/library/re.html",
            "estimatedDuration": "60 mins",
            "displayOrder": 6
          },
          {
            "id": "track-3-path-1-mod-7",
            "pathId": "track-3-path-1",
            "title": "Python Capstone: Algorithmic Data Processing Pipeline",
            "description": "Assemble an object-oriented, memory-efficient data processing pipeline that reads, filters, transforms, and validates complex tabular data.",
            "learningObjectives": [
              "Integrate OOP design, custom generators, and robust exception handling into a unified package",
              "Verify pipeline throughput and memory consumption with benchmarking utilities",
              "Package and document code according to PEP 8 engineering standards"
            ],
            "content": "Final Project: Deliver a complete Python Data Processor module capable of batch processing, anomaly filtering, and statistical reporting.",
            "resourceUrl": "https://peps.python.org/pep-0008/",
            "estimatedDuration": "80 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-3-path-2",
        "trackId": "track-3",
        "trackTitle": "AI and Machine Learning Career Programme",
        "title": "NumPy, Pandas and Data Analysis",
        "description": "Master numerical computing with NumPy N-dimensional arrays, data manipulation with Pandas DataFrames, and exploratory data visualization.",
        "domain": "AI / ML Engineering",
        "difficultyLevel": "Intermediate",
        "duration": "4 Weeks",
        "displayOrder": 2,
        "modules": [
          {
            "id": "track-3-path-2-mod-1",
            "pathId": "track-3-path-2",
            "title": "NumPy Arrays, Vectorization & Dimensional Broadcasting",
            "description": "Creating N-dimensional arrays (ndarray), data types, vectorized arithmetic operations, slicing/indexing, boolean masking, and broadcasting rules across different shapes.",
            "learningObjectives": [
              "Contrast vectorized NumPy operations against standard Python loops for 50x speedups",
              "Apply broadcasting rules to perform arithmetic across arrays with compatible shapes",
              "Filter and manipulate multidimensional arrays using boolean indexing masks"
            ],
            "content": "Coding Exercise: Implement a vectorized distance matrix calculator using NumPy broadcasting without using nested for-loops.",
            "resourceUrl": "https://numpy.org/doc/stable/user/basics.broadcasting.html",
            "estimatedDuration": "65 mins",
            "displayOrder": 1
          },
          {
            "id": "track-3-path-2-mod-2",
            "pathId": "track-3-path-2",
            "title": "NumPy Linear Algebra, Random Sampling & Statistics",
            "description": "Matrix multiplications (np.matmul, @), determinants, inverses, eigenvalues, singular value decomposition (SVD), random sampling distributions, and statistical reductions.",
            "learningObjectives": [
              "Compute dot products, matrix inverses, and eigenvalues for dimensionality reduction",
              "Generate random arrays following Normal, Uniform, and Binomial probability distributions",
              "Compute variance, covariance matrices, and standard deviations along specific array axes"
            ],
            "content": "Assignment: Calculate the covariance matrix and principal eigenvalues for a 5-feature dataset using pure NumPy linear algebra.",
            "resourceUrl": "https://numpy.org/doc/stable/reference/routines.linalg.html",
            "estimatedDuration": "70 mins",
            "displayOrder": 2
          },
          {
            "id": "track-3-path-2-mod-3",
            "pathId": "track-3-path-2",
            "title": "Pandas DataFrames, Series & Data Ingestion",
            "description": "Core Pandas data structures: Series and DataFrames, reading CSV, JSON, and SQL sources, loc/iloc indexers, column operations, and memory footprint inspection.",
            "learningObjectives": [
              "Ingest tabular data from multiple formats (CSV, Excel, Parquet) into Pandas DataFrames",
              "Select rows and columns precisely using label-based (.loc) and positional (.iloc) indexers",
              "Optimize DataFrame memory usage by casting object columns to efficient categorical types"
            ],
            "content": "Exercise: Load a 50,000-row student placement dataset and produce summary statistics for GPA, technical test scores, and package offerings.",
            "resourceUrl": "https://pandas.pydata.org/docs/user_guide/10min.html",
            "estimatedDuration": "60 mins",
            "displayOrder": 3
          },
          {
            "id": "track-3-path-2-mod-4",
            "pathId": "track-3-path-2",
            "title": "Data Cleaning: Missing Values, Outliers & Duplicates",
            "description": "Handling missing data (dropna, fillna, interpolation), detecting outliers using IQR and Z-scores, deduplication, string methods (.str), and date-time conversions (.dt).",
            "learningObjectives": [
              "Diagnose missing data mechanisms (MCAR, MAR, MNAR) and apply appropriate imputation",
              "Identify and treat numerical outliers using the 1.5 * Interquartile Range (IQR) rule",
              "Parse date-time strings and extract temporal features (day of week, month, quarter)"
            ],
            "content": "Practical Lab: Clean a messy campus placement dataset containing missing values, corrupt strings, and duplicate entries.",
            "resourceUrl": "https://pandas.pydata.org/docs/user_guide/missing_data.html",
            "estimatedDuration": "75 mins",
            "displayOrder": 4
          },
          {
            "id": "track-3-path-2-mod-5",
            "pathId": "track-3-path-2",
            "title": "Data Aggregation, GroupBy & Multi-Table Merging",
            "description": "Split-Apply-Combine methodology using .groupby(), aggregation functions (.agg()), pivot tables (.pivot_table()), and joining DataFrames with merge and concat.",
            "learningObjectives": [
              "Perform multi-column group-by aggregations calculating mean, median, and counts",
              "Reshape DataFrames using pivot tables and melt operations for reporting",
              "Combine relational tables using inner, left, and outer merges based on primary keys"
            ],
            "content": "Assignment: Merge student demographic data with interview assessment scores and build a summary pivot table showing hiring rates by engineering discipline.",
            "resourceUrl": "https://pandas.pydata.org/docs/user_guide/groupby.html",
            "estimatedDuration": "70 mins",
            "displayOrder": 5
          },
          {
            "id": "track-3-path-2-mod-6",
            "pathId": "track-3-path-2",
            "title": "Exploratory Data Analysis (EDA) & Visualization with Seaborn",
            "description": "Univariate and bivariate statistical analysis, distribution plots (histograms, KDE), box plots for category variance, correlation heatmaps, and pair plots using Seaborn and Matplotlib.",
            "learningObjectives": [
              "Generate correlation matrices and visualize feature collinearity with Seaborn heatmaps",
              "Detect data skewness and variance across categories using box and violin plots",
              "Synthesize descriptive insights and communicate data stories through publication-ready charts"
            ],
            "content": "Visualization Lab: Create an 8-chart exploratory data analysis visual report investigating factors that correlate with placement success.",
            "resourceUrl": "https://seaborn.pydata.org/tutorial.html",
            "estimatedDuration": "75 mins",
            "displayOrder": 6
          },
          {
            "id": "track-3-path-2-mod-7",
            "pathId": "track-3-path-2",
            "title": "Data Analysis Capstone: Campus Placement Analytics Report",
            "description": "Execute an end-to-end data analysis project: data audit, cleaning, hypothesis testing, exploratory visualization, and business recommendations.",
            "learningObjectives": [
              "Document the end-to-end data preparation lifecycle with clear analytical justifications",
              "Perform statistical hypothesis testing (t-tests, Chi-square tests) to validate assumptions",
              "Deliver an executive summary report with actionable insights for university placement officers"
            ],
            "content": "Final Project: Complete an end-to-end Exploratory Data Analysis notebook on campus recruitment trends with interactive charts and executive findings.",
            "resourceUrl": "https://docs.preppilot.com/ai/eda-capstone",
            "estimatedDuration": "90 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-3-path-3",
        "trackId": "track-3",
        "trackTitle": "AI and Machine Learning Career Programme",
        "title": "Machine Learning Fundamentals",
        "description": "Understand classical supervised and unsupervised machine learning algorithms, model evaluation metrics, feature engineering, and Scikit-Learn pipelines.",
        "domain": "AI / ML Engineering",
        "difficultyLevel": "Intermediate",
        "duration": "5 Weeks",
        "displayOrder": 3,
        "modules": [
          {
            "id": "track-3-path-3-mod-1",
            "pathId": "track-3-path-3",
            "title": "ML Workflow, Problem Formulation & Scikit-Learn Foundations",
            "description": "Supervised vs unsupervised learning, regression vs classification, training/validation/test splits, data leakage prevention, and Scikit-Learn Estimator API conventions.",
            "learningObjectives": [
              "Formulate real-world engineering questions into supervised or unsupervised ML problems",
              "Split datasets using train_test_split with stratification to preserve target class ratios",
              "Utilize the fit(), transform(), and predict() Estimator API design patterns"
            ],
            "content": "Exercise: Build a baseline classification pipeline in Scikit-Learn evaluating training vs testing accuracy to detect overfitting.",
            "resourceUrl": "https://scikit-learn.org/stable/getting_started.html",
            "estimatedDuration": "60 mins",
            "displayOrder": 1
          },
          {
            "id": "track-3-path-3-mod-2",
            "pathId": "track-3-path-3",
            "title": "Feature Engineering, Scaling & Preprocessing Pipelines",
            "description": "Feature transformations: StandardScaler, MinMaxScaler, RobustScaler, OneHotEncoder for nominal variables, OrdinalEncoder, and Scikit-Learn ColumnTransformer.",
            "learningObjectives": [
              "Explain why feature scaling is critical for distance-based and gradient descent algorithms",
              "Handle categorical variables without causing dimensional explosion",
              "Assemble ColumnTransformer pipelines that process numerical and categorical features simultaneously"
            ],
            "content": "Coding Assignment: Build an end-to-end Scikit-Learn Pipeline that imputes missing data, scales numerical columns, one-hot encodes categories, and feeds into a classifier.",
            "resourceUrl": "https://scikit-learn.org/stable/modules/compose.html",
            "estimatedDuration": "75 mins",
            "displayOrder": 2
          },
          {
            "id": "track-3-path-3-mod-3",
            "pathId": "track-3-path-3",
            "title": "Linear & Logistic Regression: Theory, Cost Functions & Regularization",
            "description": "Ordinary Least Squares, gradient descent optimization, learning rate, sigmoid function for binary classification, log-loss, and L1 (Lasso) vs L2 (Ridge) regularization.",
            "learningObjectives": [
              "Derive the Mean Squared Error (MSE) cost function and trace gradient descent updates",
              "Interpret Logistic Regression model coefficients in terms of log-odds ratios",
              "Apply L1 Lasso regularization for automatic feature selection and L2 Ridge for multicollinearity"
            ],
            "content": "Exercise: Train a regularized Logistic Regression model to predict student placement probability and analyze top predictive feature weights.",
            "resourceUrl": "https://scikit-learn.org/stable/modules/linear_model.html",
            "estimatedDuration": "75 mins",
            "displayOrder": 3
          },
          {
            "id": "track-3-path-3-mod-4",
            "pathId": "track-3-path-3",
            "title": "Decision Trees, Random Forests & Ensemble Learning",
            "description": "Decision tree splits, Gini impurity, entropy, information gain, tree pruning to prevent overfitting, Bagging principles, and Random Forest ensemble mechanics.",
            "learningObjectives": [
              "Calculate Gini impurity and Information Gain for potential feature split thresholds",
              "Explain how Random Forests reduce model variance through bootstrap aggregating and feature subsampling",
              "Extract and visualize feature importance scores from trained Random Forest ensembles"
            ],
            "content": "Practical Lab: Train a Random Forest classifier, tune max_depth and n_estimators hyperparameters, and plot the feature importance chart.",
            "resourceUrl": "https://scikit-learn.org/stable/modules/ensemble.html",
            "estimatedDuration": "75 mins",
            "displayOrder": 4
          },
          {
            "id": "track-3-path-3-mod-5",
            "pathId": "track-3-path-3",
            "title": "Model Evaluation Metrics & K-Fold Cross-Validation",
            "description": "Confusion matrix, Precision, Recall, F1-Score, specificity, ROC curve, Area Under Curve (ROC-AUC), K-Fold and Stratified K-Fold cross-validation.",
            "learningObjectives": [
              "Select appropriate evaluation metrics for imbalanced datasets (Precision-Recall vs Accuracy)",
              "Interpret ROC curves and calculate ROC-AUC scores for binary classification models",
              "Validate model generalization using 5-fold Stratified Cross-Validation"
            ],
            "content": "Assignment: Evaluate 3 competing classifiers on an imbalanced medical diagnosis dataset using Precision, Recall, and ROC-AUC curves.",
            "resourceUrl": "https://scikit-learn.org/stable/modules/model_evaluation.html",
            "estimatedDuration": "70 mins",
            "displayOrder": 5
          },
          {
            "id": "track-3-path-3-mod-6",
            "pathId": "track-3-path-3",
            "title": "Unsupervised Learning: K-Means Clustering & Dimensionality Reduction (PCA)",
            "description": "K-Means algorithm, centroid initialization (k-means++), Elbow method, Silhouette score, and Principal Component Analysis (PCA) for projecting high-dimensional features.",
            "learningObjectives": [
              "Implement K-Means clustering and determine optimal cluster count via the Elbow heuristic",
              "Evaluate cluster cohesion and separation using Silhouette coefficients",
              "Reduce 20-dimensional feature spaces to 2 principal components with PCA for 2D visualization"
            ],
            "content": "Exercise: Perform unsupervised student cohort segmentation using K-Means and visualize the discovered clusters in 2D using PCA.",
            "resourceUrl": "https://scikit-learn.org/stable/modules/clustering.html",
            "estimatedDuration": "70 mins",
            "displayOrder": 6
          },
          {
            "id": "track-3-path-3-mod-7",
            "pathId": "track-3-path-3",
            "title": "Machine Learning Capstone: Predictive Placement Engine",
            "description": "Synthesize preprocessing, model training, hyperparameter tuning with GridSearchCV, and evaluation into a complete predictive machine learning pipeline.",
            "learningObjectives": [
              "Optimize model hyperparameters systematically using GridSearchCV and RandomizedSearchCV",
              "Export the final trained model pipeline using Joblib for production deployment",
              "Present model evaluation metrics, confusion matrix, and feature importances in a technical report"
            ],
            "content": "Final Project: Build, tune, and export an end-to-end Predictive Student Placement Classifier achieving over 85% ROC-AUC score.",
            "resourceUrl": "https://scikit-learn.org/stable/modules/grid_search.html",
            "estimatedDuration": "90 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-3-path-4",
        "trackId": "track-3",
        "trackTitle": "AI and Machine Learning Career Programme",
        "title": "Deep Learning Fundamentals",
        "description": "Master neural network architecture, backpropagation, activation functions, loss optimization, Convolutional Neural Networks (CNNs), and PyTorch tensors.",
        "domain": "AI / ML Engineering",
        "difficultyLevel": "Advanced",
        "duration": "5 Weeks",
        "displayOrder": 4,
        "modules": [
          {
            "id": "track-3-path-4-mod-1",
            "pathId": "track-3-path-4",
            "title": "Biological vs Artificial Neurons, Perceptrons & Activation Functions",
            "description": "Perceptron model, Multilayer Perceptron (MLP) architecture, forward propagation, dot products, and non-linear activation functions (Sigmoid, Tanh, ReLU, Leaky ReLU, Softmax).",
            "learningObjectives": [
              "Explain why non-linear activation functions are required to learn non-linear decision boundaries",
              "Compare ReLU against Sigmoid and address the vanishing gradient problem",
              "Implement a single artificial neuron from scratch in Python calculating forward weighted sums"
            ],
            "content": "Coding Exercise: Implement forward propagation for a 2-layer neural network from scratch using pure NumPy matrix multiplications.",
            "resourceUrl": "https://pytorch.org/tutorials/beginner/blitz/neural_networks_tutorial.html",
            "estimatedDuration": "65 mins",
            "displayOrder": 1
          },
          {
            "id": "track-3-path-4-mod-2",
            "pathId": "track-3-path-4",
            "title": "Loss Functions, Gradient Descent & Backpropagation Calculus",
            "description": "Loss functions (Mean Squared Error, Binary Cross-Entropy, Categorical Cross-Entropy), computation graphs, chain rule of calculus, and backpropagation weight updates.",
            "learningObjectives": [
              "Derive gradient calculations using the chain rule across multiple hidden layers",
              "Calculate cross-entropy loss for multi-class classification predictions",
              "Contrast Stochastic Gradient Descent (SGD) with Mini-batch and Adam optimizers"
            ],
            "content": "Assignment: Implement backpropagation for a 2-layer neural network in NumPy, verifying gradients with numerical gradient checking.",
            "resourceUrl": "https://cs231n.github.io/optimization-2/",
            "estimatedDuration": "80 mins",
            "displayOrder": 2
          },
          {
            "id": "track-3-path-4-mod-3",
            "pathId": "track-3-path-4",
            "title": "Introduction to PyTorch: Tensors, Autograd & GPU Acceleration",
            "description": "PyTorch tensor operations, CPU vs CUDA GPU device mapping, dynamic computational graphs, and automatic differentiation using torch.autograd (requires_grad, backward()).",
            "learningObjectives": [
              "Create, reshape, and index multidimensional PyTorch tensors",
              "Move tensors and models seamlessly between CPU and CUDA GPU accelerators",
              "Compute automatic gradients on complex mathematical equations using tensor.backward()"
            ],
            "content": "Coding Lab: Implement a polynomial regression model using pure PyTorch tensors and automatic differentiation via torch.autograd.",
            "resourceUrl": "https://pytorch.org/docs/stable/autograd.html",
            "estimatedDuration": "70 mins",
            "displayOrder": 3
          },
          {
            "id": "track-3-path-4-mod-4",
            "pathId": "track-3-path-4",
            "title": "Building Deep Neural Networks with PyTorch nn.Module & DataLoaders",
            "description": "Structuring models using torch.nn.Module, defining layers (nn.Linear), loss functions (nn.CrossEntropyLoss), optimizers (torch.optim.Adam), Dataset and DataLoader batching.",
            "learningObjectives": [
              "Subclass torch.nn.Module and define clean forward() pass execution graphs",
              "Batch, shuffle, and load training samples efficiently using PyTorch DataLoader",
              "Write standard PyTorch training and validation epoch loops with loss and accuracy tracking"
            ],
            "content": "Project Exercise: Build, train, and evaluate a multi-layer deep neural network classifying handwritten digits on the MNIST dataset.",
            "resourceUrl": "https://pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html",
            "estimatedDuration": "80 mins",
            "displayOrder": 4
          },
          {
            "id": "track-3-path-4-mod-5",
            "pathId": "track-3-path-4",
            "title": "Convolutional Neural Networks (CNNs) for Computer Vision",
            "description": "Image representation, 2D convolution kernels, edge detection filters, stride, padding (valid vs same), Max/Average pooling, and feature map depth.",
            "learningObjectives": [
              "Explain translational invariance and parameter sharing benefits in convolutional layers",
              "Calculate output feature map dimensions given kernel size, padding, and stride parameters",
              "Construct a convolutional architecture using Conv2d, BatchNorm2d, ReLU, and MaxPool2d layers"
            ],
            "content": "Assignment: Implement a CNN in PyTorch to classify images from the CIFAR-10 dataset achieving over 75% test accuracy.",
            "resourceUrl": "https://cs231n.github.io/convolutional-networks/",
            "estimatedDuration": "85 mins",
            "displayOrder": 5
          },
          {
            "id": "track-3-path-4-mod-6",
            "pathId": "track-3-path-4",
            "title": "Regularization: Dropout, Batch Normalization & Early Stopping",
            "description": "Combatting neural network overfitting: Dropout layers, Batch Normalization for internal covariate shift, weight decay (L2 penalty), and learning rate schedulers.",
            "learningObjectives": [
              "Implement Dropout layers to prevent co-adaptation of hidden neuron activations",
              "Accelerate convergence and stabilize training using Batch Normalization",
              "Configure Early Stopping checkpoints that save model weights at the optimal validation loss epoch"
            ],
            "content": "Experiment Lab: Benchmark an overfitted deep neural network before and after applying Dropout, Batch Normalization, and Early Stopping.",
            "resourceUrl": "https://pytorch.org/docs/stable/nn.html#normalization-layers",
            "estimatedDuration": "75 mins",
            "displayOrder": 6
          },
          {
            "id": "track-3-path-4-mod-7",
            "pathId": "track-3-path-4",
            "title": "Deep Learning Capstone: Transfer Learning Computer Vision Classifier",
            "description": "Apply pre-trained state-of-the-art vision models (ResNet-18, MobileNetV2), fine-tune final classification heads, and evaluate accuracy on a custom domain dataset.",
            "learningObjectives": [
              "Freeze base convolutional weights and fine-tune classifier output layers",
              "Apply data augmentation (random flips, rotations, color jitter) to boost generalization",
              "Export the trained PyTorch model weights (.pth) for production inference"
            ],
            "content": "Final Project: Train and deploy a Transfer Learning image classification model in PyTorch achieving top-tier accuracy on a custom dataset.",
            "resourceUrl": "https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html",
            "estimatedDuration": "90 mins",
            "displayOrder": 7
          }
        ]
      },
      {
        "id": "track-3-path-5",
        "trackId": "track-3",
        "trackTitle": "AI and Machine Learning Career Programme",
        "title": "AI Project Development",
        "description": "Deploy production AI models: FastAPI inference microservices, Vector embeddings with Pinecone, RAG with Google Gemini LLMs, and monitoring.",
        "domain": "AI / ML Engineering",
        "difficultyLevel": "Advanced",
        "duration": "4 Weeks",
        "displayOrder": 5,
        "modules": [
          {
            "id": "track-3-path-5-mod-1",
            "pathId": "track-3-path-5",
            "title": "Model Serialization, TorchScript & ONNX Exporting",
            "description": "Exporting trained Scikit-Learn and PyTorch models for production deployment: Pickle, Joblib, TorchScript tracing, and Open Neural Network Exchange (ONNX) format.",
            "learningObjectives": [
              "Serialize Scikit-Learn pipelines using Joblib with compression",
              "Convert dynamic PyTorch models into optimized static TorchScript graphs",
              "Benchmark inference latency between standard Python runtime vs optimized ONNX runtime"
            ],
            "content": "Exercise: Export a PyTorch neural network to ONNX format and benchmark latency reduction using the ONNX Runtime engine.",
            "resourceUrl": "https://onnxruntime.ai/",
            "estimatedDuration": "60 mins",
            "displayOrder": 1
          },
          {
            "id": "track-3-path-5-mod-2",
            "pathId": "track-3-path-5",
            "title": "High-Performance AI Inference APIs with FastAPI",
            "description": "Building production prediction APIs using FastAPI: asynchronous request handling, Pydantic input schemas, loading model weights at application startup, and healthchecks.",
            "learningObjectives": [
              "Build asynchronous prediction endpoints accepting JSON feature payloads",
              "Validate incoming inference requests using strict Pydantic BaseModel schemas",
              "Load heavy model weights into memory once during application startup lifecycle"
            ],
            "content": "Project Assignment: Build a complete FastAPI microservice that exposes a /predict endpoint for real-time model inference with Swagger documentation.",
            "resourceUrl": "https://fastapi.tiangolo.com/",
            "estimatedDuration": "75 mins",
            "displayOrder": 2
          },
          {
            "id": "track-3-path-5-mod-3",
            "pathId": "track-3-path-5",
            "title": "Vector Embeddings & Semantic Search with Pinecone",
            "description": "Understanding text embeddings (768/1536-dimensional vectors), cosine similarity, approximate nearest neighbor (ANN) search, and deploying Pinecone vector databases.",
            "learningObjectives": [
              "Generate semantic vector embeddings using state-of-the-art embedding models",
              "Create and configure a serverless Pinecone vector index with cosine similarity metric",
              "Execute top-k nearest neighbor vector queries with metadata filtering"
            ],
            "content": "Coding Lab: Build a semantic resume search engine that indexes candidate resumes in Pinecone and queries them by natural language job descriptions.",
            "resourceUrl": "https://docs.pinecone.io/guides/get-started/overview",
            "estimatedDuration": "80 mins",
            "displayOrder": 3
          },
          {
            "id": "track-3-path-5-mod-4",
            "pathId": "track-3-path-5",
            "title": "Retrieval-Augmented Generation (RAG) with Google Gemini",
            "description": "RAG architecture: Document chunking strategies, vector database retrieval, prompt engineering, context window injection, and grounded answer generation with Gemini 2.5.",
            "learningObjectives": [
              "Chunk technical documents with optimal token lengths and overlap to preserve semantic context",
              "Retrieve top-k relevant context chunks from vector database and inject into LLM system prompts",
              "Generate hallucination-free, factual answers grounded strictly in retrieved context documents"
            ],
            "content": "Practical Project: Implement a complete RAG question-answering assistant using Google Gemini API and Pinecone vector retrieval.",
            "resourceUrl": "https://ai.google.dev/gemini-api/docs",
            "estimatedDuration": "85 mins",
            "displayOrder": 4
          },
          {
            "id": "track-3-path-5-mod-5",
            "pathId": "track-3-path-5",
            "title": "Model Monitoring, Drift Detection & Evaluation Metrics",
            "description": "Monitoring production AI systems: data distribution drift (Kolmogorov-Smirnov test), concept drift, tracking inference latency, and evaluating LLM answer quality.",
            "learningObjectives": [
              "Detect statistical covariate shift between training data and incoming live inference requests",
              "Monitor API request volume, 95th percentile latency, and error rates",
              "Evaluate RAG responses using faithfulness and answer relevance evaluation frameworks"
            ],
            "content": "Exercise: Implement a drift detection utility in Python that compares test distributions against baseline training distributions.",
            "resourceUrl": "https://docs.preppilot.com/ai/monitoring",
            "estimatedDuration": "65 mins",
            "displayOrder": 5
          },
          {
            "id": "track-3-path-5-mod-6",
            "pathId": "track-3-path-5",
            "title": "Containerizing AI Microservices with Docker",
            "description": "Packaging machine learning inference services with Docker: minimizing image sizes, caching pip wheels, managing environment variables, and Docker Compose testing.",
            "learningObjectives": [
              "Write multi-stage Dockerfiles that keep final deployment image size under 500MB",
              "Configure CPU threading and worker concurrency for optimal FastAPI throughput",
              "Test containerized AI services locally using Docker Compose before cloud deployment"
            ],
            "content": "Assignment: Dockerize a FastAPI and PyTorch inference service, verify its healthcheck endpoint, and test container startup time.",
            "resourceUrl": "https://docs.docker.com/language/python/",
            "estimatedDuration": "70 mins",
            "displayOrder": 6
          },
          {
            "id": "track-3-path-5-mod-7",
            "pathId": "track-3-path-5",
            "title": "AI Project Capstone: Production Generative AI Assistant",
            "description": "Final capstone: Build, containerize, and deploy a full-scale Generative AI Assistant featuring vector search, Gemini reasoning, and interactive web interface.",
            "learningObjectives": [
              "Deliver an end-to-end deployed AI solution featuring retrieval, LLM generation, and streaming responses",
              "Document architecture, vector index schema, and API contracts in a professional portfolio README",
              "Defend engineering trade-offs regarding chunk size, embedding dimensions, and temperature settings"
            ],
            "content": "Final Capstone Project: Deploy a live, production-grade AI Placement Assistant with RAG vector search, FastAPI backend, and web interface.",
            "resourceUrl": "https://docs.preppilot.com/ai/capstone",
            "estimatedDuration": "90 mins",
            "displayOrder": 7
          }
        ]
      }
    ]
  }
];

export function loadLearningProgressMap(userId?: string): LearningProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const key = userId
      ? `${LEARNING_PROGRESS_STORAGE_KEY}_${userId}`
      : LEARNING_PROGRESS_STORAGE_KEY;
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as LearningProgressMap) : {};
  } catch {
    return {};
  }
}

export function saveLearningProgressMap(map: LearningProgressMap, userId?: string): void {
  if (typeof window === "undefined") return;
  try {
    const key = userId
      ? `${LEARNING_PROGRESS_STORAGE_KEY}_${userId}`
      : LEARNING_PROGRESS_STORAGE_KEY;
    window.localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function toggleModuleCompletionInStorage(
  moduleId: string,
  completed: boolean,
  userId?: string
): LearningProgressMap {
  const current = loadLearningProgressMap(userId);
  const next: LearningProgressMap = { ...current };
  if (completed) {
    next[moduleId] = { completedAt: new Date().toISOString() };
  } else {
    delete next[moduleId];
  }
  saveLearningProgressMap(next, userId);
  return next;
}

export interface ComputedTrackStats {
  tracksCount: number;
  totalPaths: number;
  totalModules: number;
  completedModules: number;
  overallProgress: number;
}

export interface NextPendingModule {
  id: string;
  title: string;
  description: string;
  duration: string;
  displayOrder: number;
  pathId: string;
  pathTitle: string;
  trackId: string;
  trackTitle: string;
  learningObjectives: string[];
  resourceUrl: string | null;
}

export function computeLearningSummary(progressMap: LearningProgressMap) {
  let totalPaths = 0;
  let totalModules = 0;
  let completedModules = 0;
  let nextPendingModule: NextPendingModule | null = null;

  const completedList: Array<{
    id: string;
    title: string;
    pathTitle: string;
    trackTitle: string;
    duration: string;
    completionDate: string | null;
  }> = [];

  const tracksWithProgress = HARDCODED_LEARNING_TRACKS.map((track) => {
    let trackTotal = 0;
    let trackCompleted = 0;

    const paths = track.learningPaths.map((lp) => {
      totalPaths += 1;
      const mods = lp.modules.map((m) => {
        const record = progressMap[m.id];
        const isCompleted = Boolean(record);
        trackTotal += 1;
        totalModules += 1;
        if (isCompleted) {
          trackCompleted += 1;
          completedModules += 1;
          completedList.push({
            id: m.id,
            title: m.title,
            pathTitle: lp.title,
            trackTitle: track.title,
            duration: m.estimatedDuration,
            completionDate: record.completedAt || null,
          });
        } else if (!nextPendingModule) {
          nextPendingModule = {
            id: m.id,
            title: m.title,
            description: m.description,
            duration: m.estimatedDuration,
            displayOrder: m.displayOrder,
            pathId: lp.id,
            pathTitle: lp.title,
            trackId: track.id,
            trackTitle: track.title,
            learningObjectives: m.learningObjectives,
            resourceUrl: m.resourceUrl,
          };
        }
        return {
          ...m,
          isCompleted,
          completionDate: record?.completedAt || null,
        };
      });

      const completedCount = mods.filter((m) => m.isCompleted).length;
      const progress = mods.length > 0 ? Math.round((completedCount / mods.length) * 100) : 0;

      return {
        ...lp,
        modulesCount: mods.length,
        completedCount,
        progress,
        modules: mods,
      };
    });

    const progress = trackTotal > 0 ? Math.round((trackCompleted / trackTotal) * 100) : 0;

    return {
      ...track,
      totalModulesCount: trackTotal,
      completedModulesCount: trackCompleted,
      pathsCount: paths.length,
      progress,
      learningPaths: paths,
    };
  });

  const stats: ComputedTrackStats = {
    tracksCount: HARDCODED_LEARNING_TRACKS.length,
    totalPaths,
    totalModules,
    completedModules,
    overallProgress: totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0,
  };

  return {
    tracks: tracksWithProgress,
    stats,
    nextPendingModule: nextPendingModule as NextPendingModule | null,
    completedModules: completedList,
  };
}
