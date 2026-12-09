module.exports = {
  title: "Software Developer Placement Programme",
  description: "An intensive end-to-end placement preparation program designed for undergraduate engineering students targeting product-based companies and high-growth tech startups. Covers advanced DSA in C++, Operating Systems, DBMS, Computer Networks, System Design, Aptitude, and Mock Technical & HR interviews.",
  category: "Core CS & Algorithms",
  domain: "Core CS & Algorithms",
  difficulty_level: "Intermediate",
  duration: "12 Weeks",
  thumbnail_url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80",
  learning_paths: [
    {
      title: "Data Structures and Algorithms with C++",
      description: "Master problem-solving patterns, algorithmic complexity, STL containers, dynamic programming, and graph algorithms using modern C++.",
      domain: "Core CS & Algorithms",
      difficulty_level: "Intermediate",
      duration: "6 Weeks",
      display_order: 1,
      modules: [
        {
          title: "C++ STL & Time-Space Complexity Analysis",
          description: "Learn asymptotic analysis, Big-O notation, and efficient utilization of C++ Standard Template Library containers (vector, deque, priority_queue, unordered_map, set).",
          learning_objectives: [
            "Calculate Big-O time and space complexity for recursive and iterative algorithms",
            "Select appropriate STL containers based on operational time complexities",
            "Implement custom comparator functions for sorting and priority queues"
          ],
          content: "Practical Assignment: Solve 5 classic complexity problems on LeetCode and optimize a custom comparator for a multi-criteria leaderboard.",
          resource_url: "https://en.cppreference.com/w/cpp/container",
          estimated_duration: "60 mins",
          display_order: 1
        },
        {
          title: "Arrays, Strings, Two Pointers & Sliding Window",
          description: "Essential linear data structure patterns: Kadane's algorithm, Dutch National Flag, two-pointer convergence, and fixed/dynamic sliding window techniques.",
          learning_objectives: [
            "Apply two-pointer techniques to solve pair sum and container with most water problems",
            "Formulate sliding window logic to find longest substring without repeating characters",
            "Solve maximum subarray sum using Kadane's algorithm with edge cases"
          ],
          content: "Coding Exercises: Implement Trapping Rainwater and Longest Substring Without Repeating Characters in C++.",
          resource_url: "https://docs.preppilot.com/dsa/sliding-window",
          estimated_duration: "75 mins",
          display_order: 2
        },
        {
          title: "Recursion, Backtracking & Divide-and-Conquer",
          description: "Develop recursive intuition and explore decision trees with pruning: N-Queens problem, Sudoku solver, subset generation, and permutation algorithms.",
          learning_objectives: [
            "Draw and trace recursive call stacks and state transition trees",
            "Implement backtracking with constraint checking and state rollback",
            "Solve combinatorial problems including Subsets II and Permutations with duplicates"
          ],
          content: "Practical Assignment: Code the N-Queens problem and verify that no two queens attack each other across all N x N board configurations.",
          resource_url: "https://docs.preppilot.com/dsa/backtracking",
          estimated_duration: "90 mins",
          display_order: 3
        },
        {
          title: "Linked Lists, Stacks, Queues & Monotonic Structures",
          description: "Master pointer manipulations, cycle detection (Floyd's algorithm), LRU cache design, and monotonic stack patterns for nearest greater element.",
          learning_objectives: [
            "Reverse linked lists iteratively and in K-group batches",
            "Implement an O(1) Least Recently Used (LRU) Cache using doubly linked lists and hash maps",
            "Apply monotonic stacks to solve Next Greater Element and Largest Rectangle in Histogram"
          ],
          content: "Coding Exercise: Implement a production-grade LRU Cache class in C++ with get(key) and put(key, value) operations running in O(1).",
          resource_url: "https://docs.preppilot.com/dsa/lru-cache",
          estimated_duration: "75 mins",
          display_order: 4
        },
        {
          title: "Binary Trees, BST & Heap / Priority Queues",
          description: "Comprehensive hierarchical structures: tree traversals (inorder, preorder, postorder, level order), BST properties, LCA, and min/max heap operations.",
          learning_objectives: [
            "Execute iterative and recursive tree traversals with stack/queue data structures",
            "Find Lowest Common Ancestor (LCA) in both Binary Trees and Binary Search Trees",
            "Solve Top-K Frequent Elements using min-heap priority queues in O(N log K)"
          ],
          content: "Assignment: Implement binary tree serialization and deserialization into a comma-delimited string format.",
          resource_url: "https://docs.preppilot.com/dsa/trees",
          estimated_duration: "80 mins",
          display_order: 5
        },
        {
          title: "Dynamic Programming: 1D, 2D & Knapsack Variations",
          description: "Transform exponential recursive solutions into polynomial time using memoization and tabulation: 0/1 Knapsack, Coin Change, and Longest Common Subsequence.",
          learning_objectives: [
            "Identify optimal substructure and overlapping subproblems in problem statements",
            "Build top-down memoization tables and bottom-up space-optimized tabulation arrays",
            "Solve classic DP problems: Longest Increasing Subsequence (LIS) and Edit Distance"
          ],
          content: "Practical Drills: Solve 0/1 Knapsack, Coin Change II, and Minimum Path Sum in a Grid with space optimization.",
          resource_url: "https://docs.preppilot.com/dsa/dynamic-programming",
          estimated_duration: "90 mins",
          display_order: 6
        },
        {
          title: "Graph Traversal, Shortest Paths & Placement Capstone",
          description: "Graph representations, BFS/DFS, cycle detection in directed/undirected graphs, Topological Sort, Dijkstra's algorithm, and comprehensive assessment.",
          learning_objectives: [
            "Represent graphs using adjacency lists and perform breadth-first / depth-first traversals",
            "Implement Dijkstra's shortest path algorithm using priority queues",
            "Execute Kahn's algorithm for Topological Sort and course scheduling dependencies"
          ],
          content: "Final Assessment: 3 timed placement coding challenges covering Sliding Window, Monotonic Stack, and Shortest Path on Graphs.",
          resource_url: "https://docs.preppilot.com/dsa/graphs",
          estimated_duration: "90 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "Core Computer Science Subjects",
      description: "Essential theoretical and practical computer science fundamentals frequently tested in campus recruitment rounds: OS, DBMS, Computer Networks, and OOP.",
      domain: "Core CS & Algorithms",
      difficulty_level: "Intermediate",
      duration: "4 Weeks",
      display_order: 2,
      modules: [
        {
          title: "Operating Systems: Process Management, Threads & Concurrency",
          description: "Process lifecycle states, PCB, fork() system calls, user vs kernel threads, race conditions, critical section problem, and Banker's algorithm for deadlock avoidance.",
          learning_objectives: [
            "Differentiate between processes and threads in terms of memory and context switching",
            "Analyze deadlock conditions (Mutual exclusion, Hold & wait, No preemption, Circular wait)",
            "Explain synchronization primitives: Semaphores, Mutexes, and Monitors"
          ],
          content: "Exercise: Trace process states in a concurrent multi-threaded execution and calculate Banker's algorithm safe sequence for a given resource allocation matrix.",
          resource_url: "https://docs.preppilot.com/core-cs/os-processes",
          estimated_duration: "60 mins",
          display_order: 1
        },
        {
          title: "Operating Systems: CPU Scheduling & Virtual Memory",
          description: "Preemptive vs non-preemptive scheduling (FCFS, SJF, Round Robin), virtual memory, paging, page replacement algorithms (FIFO, LRU, Optimal), and thrashing.",
          learning_objectives: [
            "Calculate average turnaround time and waiting time for Round Robin and SJF scheduling",
            "Simulate LRU and Optimal page replacement to count page faults",
            "Explain Translation Lookaside Buffer (TLB) miss penalties and multi-level page tables"
          ],
          content: "Assignment: Compute the number of page faults for a reference string using FIFO, LRU, and Optimal page replacement policies.",
          resource_url: "https://docs.preppilot.com/core-cs/os-memory",
          estimated_duration: "60 mins",
          display_order: 2
        },
        {
          title: "DBMS: Relational Algebra, SQL Queries & Normalization",
          description: "Relational data model, SQL inner/outer joins, subqueries, group by, having, aggregate functions, and normalization from 1NF through BCNF.",
          learning_objectives: [
            "Write complex SQL queries utilizing self-joins, window functions, and correlated subqueries",
            "Identify functional dependencies and determine candidate keys",
            "Decompose unnormalized relations into 3NF and BCNF to eliminate update anomalies"
          ],
          content: "Exercise: Write 10 SQL queries for an employee-department schema including finding the 2nd highest salary without using LIMIT.",
          resource_url: "https://docs.preppilot.com/core-cs/dbms-sql",
          estimated_duration: "75 mins",
          display_order: 3
        },
        {
          title: "DBMS: Transactions, ACID Properties & Concurrency Control",
          description: "Transaction states, ACID guarantees, dirty reads, non-repeatable reads, phantom reads, Two-Phase Locking (2PL), and Write-Ahead Logging (WAL).",
          learning_objectives: [
            "Demonstrate conflict serializability using precedence/wait-for graphs",
            "Differentiate isolation levels: Read Uncommitted, Read Committed, Repeatable Read, Serializable",
            "Explain index structures: B-Trees vs Hash indexes and their impact on query performance"
          ],
          content: "Assignment: Draw precedence graphs for 3 transaction schedules to verify conflict serializability and identify any potential deadlocks.",
          resource_url: "https://docs.preppilot.com/core-cs/dbms-transactions",
          estimated_duration: "65 mins",
          display_order: 4
        },
        {
          title: "Computer Networks: OSI Model, TCP/IP & Socket Programming",
          description: "7-layer OSI model vs TCP/IP stack, encapsulation/decapsulation, TCP 3-way handshake, 4-way termination, flow control (Sliding Window), and congestion control.",
          learning_objectives: [
            "Explain the responsibilities of each layer from Physical to Application",
            "Diagram the TCP 3-way handshake and describe SYN flood attack mitigation",
            "Compare TCP reliability mechanisms against UDP low-latency transport"
          ],
          content: "Exercise: Trace packet flow and header additions for a client requesting an HTTP page from a web server over TCP/IP.",
          resource_url: "https://docs.preppilot.com/core-cs/networks-tcp",
          estimated_duration: "60 mins",
          display_order: 5
        },
        {
          title: "Computer Networks: DNS, HTTP/HTTPS & IP Subnetting",
          description: "Hierarchical DNS resolution, HTTP 1.1 vs HTTP/2 vs HTTP/3, TLS/SSL handshake encryption, IPv4 CIDR subnetting, and routing protocols (OSPF, BGP).",
          learning_objectives: [
            "Calculate network addresses, broadcast addresses, and usable host ranges using CIDR notation",
            "Detail the step-by-step SSL/TLS handshake for HTTPS session key exchange",
            "Trace the recursive and iterative DNS resolution workflow"
          ],
          content: "Assignment: Perform subnet calculations for an enterprise allocating 4 departments from a 192.168.1.0/24 network block.",
          resource_url: "https://docs.preppilot.com/core-cs/networks-subnetting",
          estimated_duration: "60 mins",
          display_order: 6
        },
        {
          title: "Object-Oriented Programming (OOP) & Core CS Placement Quiz",
          description: "The 4 pillars of OOP (Encapsulation, Abstraction, Inheritance, Polymorphism), virtual functions, vtables in C++, SOLID principles, and comprehensive mock test.",
          learning_objectives: [
            "Implement runtime polymorphism using virtual functions and abstract base classes",
            "Explain internal workings of vtable and vptr in C++ class hierarchies",
            "Apply SOLID principles to design extensible software modules"
          ],
          content: "Final Assessment: 30 timed Core CS placement multiple-choice questions covering OS, DBMS, Networks, and OOP.",
          resource_url: "https://docs.preppilot.com/core-cs/oop",
          estimated_duration: "75 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "Quantitative and Logical Aptitude",
      description: "Sharpen quantitative reasoning, logical deduction, and verbal abilities for clearing online screening tests (TCS NQT, Infosys, Capgemini, Accenture, Cognizant, and product firms).",
      domain: "Core CS & Algorithms",
      difficulty_level: "Foundational",
      duration: "3 Weeks",
      display_order: 3,
      modules: [
        {
          title: "Number Systems, Divisibility & Modular Arithmetic",
          description: "HCF and LCM shortcuts, divisibility rules for 2 through 19, power cyclicity, unit digit calculations, and remainder theorems.",
          learning_objectives: [
            "Quickly determine the last two digits of exponential expressions",
            "Apply Chinese Remainder Theorem and Euler's totient for large powers",
            "Solve word problems involving greatest common divisors and least common multiples"
          ],
          content: "Timed Drill: Solve 20 speed arithmetic problems in 25 minutes using modular shortcuts.",
          resource_url: "https://docs.preppilot.com/aptitude/number-systems",
          estimated_duration: "50 mins",
          display_order: 1
        },
        {
          title: "Percentages, Profit & Loss, Simple & Compound Interest",
          description: "Fraction-to-percentage conversions, successive percentage change formulas, marked price, discount structures, and compounding intervals.",
          learning_objectives: [
            "Apply shortcut multipliers for rapid percentage increases and decreases",
            "Compute profit/loss percentages with false weights and successive discounts",
            "Calculate difference between CI and SI for 2-year and 3-year periods"
          ],
          content: "Exercise: Complete 15 placement aptitude questions on commercial mathematics with step-by-step verification.",
          resource_url: "https://docs.preppilot.com/aptitude/percentages",
          estimated_duration: "50 mins",
          display_order: 2
        },
        {
          title: "Time & Work, Pipes & Cisterns, Speed, Distance & Time",
          description: "Unitary work method, efficiency ratios, alternate working days, pipes with leaks, relative speed, trains crossing platforms, and boat upstream/downstream formulas.",
          learning_objectives: [
            "Compute days required when workers join or leave mid-project using LCM approach",
            "Solve negative work scenarios with inlet and outlet pipes",
            "Formulate relative speed equations for trains traveling in same and opposite directions"
          ],
          content: "Drill: Solve 12 high-frequency placement questions on speed, trains, and work efficiency.",
          resource_url: "https://docs.preppilot.com/aptitude/time-work",
          estimated_duration: "60 mins",
          display_order: 3
        },
        {
          title: "Permutations, Combinations & Probability",
          description: "Factorial notation, fundamental counting principle, circular arrangements, selection vs arrangement, conditional probability, and independent events.",
          learning_objectives: [
            "Solve word formation and anagram problems with repeating letters",
            "Apply combination formulas for team selection and geometric combinations",
            "Calculate probability of dice rolls, card draws, and ball selection with replacement"
          ],
          content: "Assignment: 15 probability and combinatorial placement questions with detailed solutions.",
          resource_url: "https://docs.preppilot.com/aptitude/probability",
          estimated_duration: "60 mins",
          display_order: 4
        },
        {
          title: "Logical Reasoning: Blood Relations, Direction Sense & Syllogisms",
          description: "Family tree mapping, coded blood relations, compass directions and shortest displacement (Pythagoras), and categorical syllogisms using Venn diagrams.",
          learning_objectives: [
            "Map complex multi-generational family trees without ambiguous gender assumptions",
            "Calculate net displacement and facing direction across multi-step routes",
            "Verify conclusion validity in All/Some/None syllogistic statements"
          ],
          content: "Exercise: Solve 10 coded blood relation questions and 5 three-statement syllogisms.",
          resource_url: "https://docs.preppilot.com/aptitude/logical-reasoning",
          estimated_duration: "55 mins",
          display_order: 5
        },
        {
          title: "Seating Arrangements, Coding-Decoding & Complex Puzzles",
          description: "Linear single/double row seating, circular seating facing inside/outside, alphanumeric pattern decoding, and multi-variable tabular puzzle grids.",
          learning_objectives: [
            "Establish definite condition anchors when solving circular seating arrangements",
            "Decode letter-shift, reverse, and substitution cipher patterns",
            "Construct elimination matrices to solve floor and scheduling puzzles"
          ],
          content: "Puzzle Set: Solve 3 classic 8-person circular seating puzzle scenarios under timed conditions.",
          resource_url: "https://docs.preppilot.com/aptitude/puzzles",
          estimated_duration: "65 mins",
          display_order: 6
        },
        {
          title: "Comprehensive Online Screening Mock Exam",
          description: "Full-length 60-minute placement screening test covering quantitative aptitude, logical deduction, and verbal comprehension under strict time constraints.",
          learning_objectives: [
            "Manage sectional time allocation across 30 questions under 60 minutes",
            "Practice strategic skipping of time-consuming puzzles to maximize net score",
            "Review diagnostic error analysis report to pinpoint weak domains"
          ],
          content: "Final Assessment: 30-question simulated placement test with instant scorecard and solution keys.",
          resource_url: "https://docs.preppilot.com/aptitude/mock-test",
          estimated_duration: "60 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "Technical Interview Preparation",
      description: "Strategies, frameworks, and practical simulations to crack technical interview rounds: code walkthroughs, edge-case handling, and Low-Level System Design (LLD).",
      domain: "System Architecture",
      difficulty_level: "Advanced",
      duration: "3 Weeks",
      display_order: 4,
      modules: [
        {
          title: "Technical Communication & Whiteboard Problem Deconstruction",
          description: "Learn how to verbalize thought processes, clarify ambiguous requirements with the interviewer, identify edge cases upfront, and validate dry-runs.",
          learning_objectives: [
            "Structure technical problem exploration using the REACTO framework (Repeat, Examples, Approach, Code, Test, Optimize)",
            "Ask clarifying questions regarding data range, duplicates, and memory constraints",
            "Walk through complex code line-by-line using a dry-run test trace table"
          ],
          content: "Exercise: Record a 5-minute verbal walkthrough explaining how to find the duplicate number in an array without using extra space.",
          resource_url: "https://docs.preppilot.com/interview/communication",
          estimated_duration: "45 mins",
          display_order: 1
        },
        {
          title: "Low-Level Design (LLD): Principles & Creational Patterns",
          description: "Object-oriented design fundamentals, class diagrams, Single Responsibility, Open-Closed principle, Singleton, and Factory Method patterns in C++.",
          learning_objectives: [
            "Apply the SOLID principles to prevent tightly coupled monolithic classes",
            "Implement thread-safe Singleton pattern using double-checked locking in C++",
            "Design extensible object hierarchies using Factory and Abstract Factory patterns"
          ],
          content: "Coding Exercise: Implement a thread-safe Logger and Notification Factory supporting Email, SMS, and Push notifications.",
          resource_url: "https://docs.preppilot.com/lld/creational-patterns",
          estimated_duration: "70 mins",
          display_order: 2
        },
        {
          title: "LLD Behavioral Patterns & Case Study: Parking Lot System",
          description: "Strategy, Observer, and State design patterns. Full end-to-end Low-Level Design implementation of a multi-floor Parking Lot system.",
          learning_objectives: [
            "Implement the Observer pattern for event notification between components",
            "Apply Strategy pattern for dynamic pricing calculations (Hourly vs Vehicle Type)",
            "Structure clean C++ classes for ParkingFloor, ParkingSpot, Vehicle, and TicketManager"
          ],
          content: "Project Assignment: Code a complete C++ Low-Level Design for a Parking Lot handling compact, large, and electric vehicle spots.",
          resource_url: "https://docs.preppilot.com/lld/parking-lot",
          estimated_duration: "85 mins",
          display_order: 3
        },
        {
          title: "High-Level Design (HLD) Foundations for Freshers",
          description: "Fundamental distributed system concepts: Load Balancers, Reverse Proxies, Stateless Servers, Caching (Redis), Database Sharding, and Replication.",
          learning_objectives: [
            "Explain how Layer 4 vs Layer 7 load balancers distribute incoming traffic",
            "Choose between Cache-Aside and Write-Through caching policies",
            "Calculate back-of-the-envelope storage and QPS estimates for 10 million daily users"
          ],
          content: "Case Study: Design a URL Shortener system (TinyURL) with unique hash generation and read/write QPS calculations.",
          resource_url: "https://docs.preppilot.com/hld/fundamentals",
          estimated_duration: "75 mins",
          display_order: 4
        },
        {
          title: "Resume Project Architecture Defense & Trade-Offs",
          description: "Learn how to defend your college and portfolio projects in front of senior engineers: explaining technology choices, bottlenecks, and alternatives.",
          learning_objectives: [
            "Articulate why specific databases (SQL vs NoSQL) and frameworks were selected",
            "Identify the single point of failure (SPOF) in your project architecture",
            "Explain what you would redesign if the application scaled to 100,000 active users"
          ],
          content: "Deliverable: Draft a 1-page Project Technical Defense sheet outlining architecture, database schema, and potential scaling bottlenecks.",
          resource_url: "https://docs.preppilot.com/interview/project-defense",
          estimated_duration: "60 mins",
          display_order: 5
        },
        {
          title: "Live Coding Under Time Pressure & Debugging Strategies",
          description: "Overcoming freeze-up in live coding rounds: handling unexpected test failures, debugging infinite loops, and optimizing time complexity on the fly.",
          learning_objectives: [
            "Methodically debug off-by-one errors and segmentation faults under observation",
            "Write modular helper functions to keep primary algorithm clean and readable",
            "Communicate bug discoveries proactively before the interviewer points them out"
          ],
          content: "Timed Live Coding Drill: 45 minutes to implement an optimized solution for Merge K Sorted Lists with custom comparator.",
          resource_url: "https://docs.preppilot.com/interview/live-coding",
          estimated_duration: "60 mins",
          display_order: 6
        },
        {
          title: "Full Mock Technical Interview Simulation",
          description: "A comprehensive 60-minute technical interview simulation combining DSA problem solving, core computer science questions, and project defense.",
          learning_objectives: [
            "Demonstrate end-to-end technical competency under interview room conditions",
            "Balance algorithmic accuracy with clear verbal architectural communication",
            "Receive rubric-based scorecard detailing code quality, problem solving, and composure"
          ],
          content: "Final Assessment: Complete PrepPilot AI-powered Mock Technical Interview session and review performance feedback.",
          resource_url: "https://docs.preppilot.com/interview/simulation",
          estimated_duration: "60 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "HR and Behavioral Interview Preparation",
      description: "Master behavioral questions, personal branding, situation handling, and managerial round discussions using the STAR methodology.",
      domain: "Core CS & Algorithms",
      difficulty_level: "Foundational",
      duration: "2 Weeks",
      display_order: 5,
      modules: [
        {
          title: "Crafting the Perfect Pitch: 'Tell Me About Yourself'",
          description: "Structure a compelling 90-second professional narrative connecting your educational background, core technical passions, standout projects, and career aspirations.",
          learning_objectives: [
            "Structure an introduction using the Present-Past-Future framework",
            "Highlight 2 major technical strengths with evidence rather than generic adjectives",
            "Conclude with an enthusiastic, company-specific hook"
          ],
          content: "Assignment: Write and record your 90-second elevator pitch video or audio recording for peer review.",
          resource_url: "https://docs.preppilot.com/hr/elevator-pitch",
          estimated_duration: "45 mins",
          display_order: 1
        },
        {
          title: "The STAR Framework for Competency-Based Questions",
          description: "Master the Situation, Task, Action, Result framework to structure clear, high-impact stories illustrating teamwork, leadership, problem-solving, and adaptability.",
          learning_objectives: [
            "Isolate specific actions you took rather than using vague team statements",
            "Quantify results with tangible metrics (e.g., improved speed by 30%, resolved 15 bugs)",
            "Draft a portfolio of 5 reusable STAR stories covering key behavioral themes"
          ],
          content: "Exercise: Complete the STAR worksheet for two scenarios: 'A time you faced a difficult deadline' and 'A project where you showed leadership'.",
          resource_url: "https://docs.preppilot.com/hr/star-framework",
          estimated_duration: "55 mins",
          display_order: 2
        },
        {
          title: "Handling Tough Questions: Failures, Weaknesses & Conflicts",
          description: "Strategically tackle questions like 'What is your greatest weakness?', 'Describe a project failure', and 'Tell me about a disagreement with a team member.'",
          learning_objectives: [
            "Present genuine professional weaknesses paired with active steps taken to improve",
            "Frame past mistakes as pivotal learning opportunities rather than blaming teammates",
            "Demonstrate emotional intelligence and constructive de-escalation in conflict scenarios"
          ],
          content: "Exercise: Write scripted responses to the top 4 difficult HR questions with constructive self-awareness.",
          resource_url: "https://docs.preppilot.com/hr/tough-questions",
          estimated_duration: "50 mins",
          display_order: 3
        },
        {
          title: "Company Research, Culture Fit & Reverse Interviewing",
          description: "How to thoroughly research a target company (business model, recent news, engineering blog, mission statement) and ask intelligent questions to the interviewer.",
          learning_objectives: [
            "Analyze company engineering blogs to discover their technology stack and scale",
            "Formulate 3 strategic reverse-interview questions that showcase curiosity and depth",
            "Avoid taboo questions regarding compensation or leave policies in early rounds"
          ],
          content: "Assignment: Pick 1 target company and create a 1-page pre-interview briefing sheet with 5 customized questions to ask the hiring manager.",
          resource_url: "https://docs.preppilot.com/hr/company-research",
          estimated_duration: "50 mins",
          display_order: 4
        },
        {
          title: "Offer Evaluation, Salary Etiquette & Placement Protocols",
          description: "Understand campus placement guidelines, job offer letters, bond periods, variable pay vs base salary, and professional acceptance or rejection etiquette.",
          learning_objectives: [
            "Differentiate between CTC, Gross Salary, and Take-Home pay breakdowns",
            "Compose professional emails accepting job offers or requesting deadline extensions",
            "Maintain professional conduct across placement cell policies and communications"
          ],
          content: "Exercise: Draft a formal, professional email accepting a software engineer job offer and confirming onboarding logistics.",
          resource_url: "https://docs.preppilot.com/hr/offer-etiquette",
          estimated_duration: "45 mins",
          display_order: 5
        },
        {
          title: "Mock HR Interview & Final Placement Readiness Review",
          description: "Full behavioral interview simulation covering motivation, cultural fit, scenario-based problem solving, and a final placement preparation readiness checklist.",
          learning_objectives: [
            "Demonstrate confidence, steady eye contact, and positive body language",
            "Answer behavioral curveballs smoothly without defensive hesitation",
            "Review your comprehensive placement readiness scorecard before campus drive day"
          ],
          content: "Final Assessment: Complete a full mock HR interview session on PrepPilot and review detailed behavioral feedback.",
          resource_url: "https://docs.preppilot.com/hr/mock-interview",
          estimated_duration: "50 mins",
          display_order: 6
        }
      ]
    }
  ]
};
