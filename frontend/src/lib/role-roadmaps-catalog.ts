export interface TechStackCategory {
  category: string;
  tools: string[];
}

export interface RoadmapPhaseBlueprint {
  phaseNumber: number;
  title: string;
  description: string;
  syllabusTopics: string[];
  techTools: string[];
  miniProject: string;
  estimatedWeeks: string;
}

export interface RoleRoadmapBlueprint {
  slug: string;
  roleTitle: string;
  tagline: string;
  overview: string;
  domain: string;
  difficultyLevel: "Beginner" | "Intermediate" | "Advanced";
  estimatedDuration: string;
  displayOrder: number;
  techStack: TechStackCategory[];
  howToAchieveSteps: string[];
  phases: RoadmapPhaseBlueprint[];
}

export const DEFAULT_ROLE_ROADMAPS: RoleRoadmapBlueprint[] = [
  {
    slug: "software-development-engineer",
    roleTitle: "Software Development Engineer (SDE)",
    tagline:
      "Master algorithmic problem solving, core CS subjects, LLD/HLD architecture, and coding interview execution for product engineering teams.",
    overview:
      "Software Development Engineers architect, implement, and scale reliable software systems across product teams. Product-based companies and startups evaluate SDE candidates rigorously on clean Object-Oriented Programming, Data Structures & Algorithms, Core CS internals (OS, DBMS, Computer Networks), System Design trade-offs, and timed problem-solving communication.",
    domain: "Software Engineering (SDE)",
    difficultyLevel: "Intermediate",
    estimatedDuration: "18 Weeks",
    displayOrder: 1,
    techStack: [
      { category: "Core Languages", tools: ["C++", "Java", "Python"] },
      { category: "Data & Tooling", tools: ["Git", "Linux", "SQL"] },
      { category: "Architecture", tools: ["System Design", "OOP & SOLID", "DSA"] },
    ],
    howToAchieveSteps: [
      "Master one primary coding language (C++, Java, or Python) along with clean OOP modeling, Linux CLI, and Git.",
      "Build pattern-level intuition across Data Structures & Algorithms (Arrays, Trees, Graphs, Dynamic Programming).",
      "Solidify Core CS fundamentals (Operating Systems, DBMS ACID/indexing, and Computer Networks) for technical deep dives.",
      "Learn Low-Level Design (design patterns, SOLID) and High-Level System Design (caching, sharding, queues, load balancing).",
      "Complete timed coding mock rounds while narrating complexity trade-offs and edge-case tests clearly.",
    ],
    phases: [
      {
        phaseNumber: 1,
        title: "Phase 1: Programming & OOP",
        description:
          "Establish strong fluency in syntax, memory models, standard collections, Object-Oriented Design principles, Git workflows, and Linux CLI.",
        syllabusTopics: [
          "Asymptotic Complexity Analysis (Big-O Time & Space)",
          "Recursion, Call Stack Frames & STL / Java Collections",
          "Encapsulation, Inheritance, Polymorphism & Abstraction",
          "SOLID Principles & Core OOP Patterns (Factory, Strategy, Singleton)",
          "Git Branching, Rebasing & Linux Shell Productivity",
        ],
        techTools: ["C++", "Java", "Python", "Git", "Linux"],
        miniProject: "CLI Task Engine & Thread-Safe Logger with SOLID Architecture",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 2,
        title: "Phase 2: Data Structures & Algorithms",
        description:
          "Solve medium-to-hard interview problems systematically across linear structures, trees, shortest-path graphs, heaps, and Dynamic Programming.",
        syllabusTopics: [
          "Arrays, Hashing, Two Pointers & Sliding Window Patterns",
          "Monotonic Stack, Queue, Priority Queue / Heaps & Tries",
          "Linked Lists, Binary Search on Answer & Intervals",
          "Binary Trees, BST, BFS/DFS, Topological Sort & Dijkstra",
          "Backtracking, Memoization, 1D/2D & Knapsack Dynamic Programming",
        ],
        techTools: ["C++", "Java", "Python"],
        miniProject: "Graph Route Planner & Custom LRU Cache Data Structure",
        estimatedWeeks: "6 Weeks",
      },
      {
        phaseNumber: 3,
        title: "Phase 3: Core CS Subjects: OS/DBMS/CN",
        description:
          "Master the theoretical and practical internals tested across technical screening and hiring manager rounds.",
        syllabusTopics: [
          "OS: Processes, Threads, CPU Scheduling, Mutex/Semaphores & Deadlocks",
          "OS: Virtual Memory, Paging, Thrashing & Context Switching",
          "DBMS: Normalization, B+ Tree Indexing, Joins & SQL Query Tuning",
          "DBMS: ACID Transactions, Isolation Levels & Concurrency Control",
          "CN: OSI/TCP-IP, TCP 3-Way Handshake, DNS, HTTP/2 & TLS",
        ],
        techTools: ["Linux", "SQL", "PostgreSQL"],
        miniProject: "SQL Query Profiler & Multi-Threaded Producer-Consumer Simulation",
        estimatedWeeks: "4 Weeks",
      },
      {
        phaseNumber: 4,
        title: "Phase 4: Low-Level & High-Level System Design",
        description:
          "Design clean extensible class hierarchies (LLD) and scalable distributed architectures capable of handling millions of requests (HLD).",
        syllabusTopics: [
          "LLD Case Studies: Parking Lot, Splitwise, Elevator & Rate Limiter",
          "HLD Core Blocks: Load Balancers, CDN, Consistent Hashing & Sharding",
          "Distributed Caching, CAP Theorem & Read/Write Replication",
          "Asynchronous Messaging Queues & Event-Driven Services",
        ],
        techTools: ["System Design", "SQL", "Git"],
        miniProject: "Scalable URL Shortener & Distributed Rate Limiter Design Doc + Prototype",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 5,
        title: "Phase 5: Coding Interview & Problem-Solving Mastery",
        description:
          "Bridge preparation and offers with timed 45-minute coding drills, test-driven debugging, and behavioral STAR storytelling.",
        syllabusTopics: [
          "Structured Problem Clarification, Brute-Force -> Optimal Progression",
          "Out-Loud Dry Runs, Edge-Case Verification & Complexity Proofs",
          "Behavioral STAR Stories (Ownership, Ambiguity, Trade-offs)",
          "Timed Mixed-Topic Company Mock Rounds & Resume Walkthroughs",
        ],
        techTools: ["C++", "Java", "Python", "System Design"],
        miniProject: "3 Full Timed SDE Mock Loops + Post-Interview Error Log",
        estimatedWeeks: "2 Weeks",
      },
    ],
  },
  {
    slug: "full-stack-developer",
    roleTitle: "Full Stack Developer",
    tagline:
      "Ship complete production web applications across modern React/Next.js frontends, Node/Express APIs, relational/NoSQL databases, and Docker.",
    overview:
      "Full Stack Developers own user-facing web features end to end—building accessible React and Next.js interfaces, designing TypeScript Node.js/Express REST APIs, modeling PostgreSQL and MongoDB databases, and shipping containerized apps to production.",
    domain: "Full Stack Development",
    difficultyLevel: "Intermediate",
    estimatedDuration: "16 Weeks",
    displayOrder: 2,
    techStack: [
      { category: "Frontend Core", tools: ["HTML5", "CSS3", "Tailwind CSS", "JavaScript (ES6+)", "TypeScript"] },
      { category: "Frontend Frameworks", tools: ["React.js", "Next.js"] },
      { category: "Backend & APIs", tools: ["Node.js", "Express.js"] },
      { category: "Databases & DevOps", tools: ["PostgreSQL", "MongoDB", "Docker", "Git"] },
    ],
    howToAchieveSteps: [
      "Build solid foundations in semantic HTML5, modern CSS3, Tailwind CSS, JavaScript (ES6+), and TypeScript.",
      "Master component-driven architecture, server/client routing, and data fetching with React.js and Next.js.",
      "Architect secure, validated backend APIs with Node.js, Express.js, JWT/session auth, and middleware.",
      "Model relational schemas in PostgreSQL alongside flexible document collections in MongoDB.",
      "Containerize services with Docker, track cleanly in Git, and deploy a full-stack capstone project.",
    ],
    phases: [
      {
        phaseNumber: 1,
        title: "Phase 1: Modern Frontend & TypeScript",
        description:
          "Master semantic markup, responsive Flexbox/Grid styling with Tailwind CSS, asynchronous ES6+ JavaScript, and strict TypeScript.",
        syllabusTopics: [
          "Semantic HTML5, Web Accessibility (ARIA) & CSS Grid / Flexbox",
          "Responsive Design Systems & Utility Styling with Tailwind CSS",
          "ES6+ Closures, Promises, Async/Await & Fetch Lifecycle",
          "TypeScript Interfaces, Unions, Generics & Strict Type Narrowing",
        ],
        techTools: ["HTML5", "CSS3", "Tailwind CSS", "JavaScript (ES6+)", "TypeScript"],
        miniProject: "Responsive Developer Portfolio & Multi-Filter Job Tracker UI",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 2,
        title: "Phase 2: React & Next.js Architecture",
        description:
          "Engineer scalable multi-page apps with React hooks, state patterns, Next.js App Router, server/client boundaries, and optimistic UX.",
        syllabusTopics: [
          "React.js Component Composition, Custom Hooks & Derived State",
          "Next.js App Router, Dynamic Routes & Server vs Client Components",
          "Loading Skeletons, Streaming Suspense & Form Validation",
          "Client Routing, Search Params State & Error Boundaries",
        ],
        techTools: ["React.js", "Next.js", "TypeScript", "Tailwind CSS"],
        miniProject: "Interactive Coding Quiz & Study Planner in Next.js App Router",
        estimatedWeeks: "4 Weeks",
      },
      {
        phaseNumber: 3,
        title: "Phase 3: Backend APIs with Node/Express",
        description:
          "Design clean RESTful services in Node.js and Express.js featuring input validation, authentication, rate limiting, and centralized error handling.",
        syllabusTopics: [
          "Node.js Event Loop, Modular Routing & Express.js Middleware",
          "RESTful Resource Modeling, Status Codes & Zod Validation",
          "JWT & Cookie Session Auth, Password Hashing & Role Guards",
          "Structured Logging, CORS, Pagination & File Upload Endpoints",
        ],
        techTools: ["Node.js", "Express.js", "TypeScript"],
        miniProject: "Authenticated Project Management & Activity Feed REST API",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 4,
        title: "Phase 4: Relational & NoSQL Databases",
        description:
          "Compare relational and document modeling, design normalized PostgreSQL tables with indexes, and build MongoDB aggregation pipelines.",
        syllabusTopics: [
          "PostgreSQL Schemas, Foreign Keys, Joins & Composite Indexes",
          "Transactions, Constraints & Query Performance Diagnostics",
          "MongoDB Document Modeling, Indexing & Aggregation Pipelines",
          "Choosing Relational vs NoSQL Storage & Schema Migrations",
        ],
        techTools: ["PostgreSQL", "MongoDB"],
        miniProject: "Dual-Store Analytics & Order Ledger Backing Service",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 5,
        title: "Phase 5: Full-Stack Deployment & Capstone Project",
        description:
          "Containerize frontend, backend, and database services using Docker, manage clean Git history, and deploy a resume-ready full-stack product.",
        syllabusTopics: [
          "Multi-Stage Dockerfiles, Docker Compose & Environment Secrets",
          "Git Collaboration, Pull Requests, Build Checks & Smoke Tests",
          "Production Hosting, Health Endpoints & Performance Profiling",
        ],
        techTools: ["Docker", "Git", "Next.js", "Node.js", "PostgreSQL"],
        miniProject: "Deployed End-to-End SaaS Placement Tracker & Peer Review Platform",
        estimatedWeeks: "3 Weeks",
      },
    ],
  },
  {
    slug: "ai-machine-learning-engineer",
    roleTitle: "AI & Machine Learning Engineer",
    tagline:
      "Progress from Python and mathematical foundations to Classical ML, PyTorch/TensorFlow Deep Learning, and production LLM RAG systems.",
    overview:
      "AI & Machine Learning Engineers build predictive models, train deep neural networks, and architect reliable Generative AI and RAG applications. Hiring teams test Python data manipulation, feature engineering, classical ML diagnostics, PyTorch/TensorFlow modeling, Hugging Face fine-tuning, LangChain workflows, Pinecone vector retrieval, and FastAPI inference serving.",
    domain: "AI & Machine Learning",
    difficultyLevel: "Intermediate",
    estimatedDuration: "18 Weeks",
    displayOrder: 3,
    techStack: [
      { category: "Python & Data", tools: ["Python", "NumPy", "Pandas"] },
      { category: "ML & Deep Learning", tools: ["Scikit-learn", "PyTorch", "TensorFlow", "Hugging Face"] },
      { category: "GenAI & RAG", tools: ["LangChain", "Gemini/OpenAI APIs", "Vector Databases (Pinecone)"] },
      { category: "Serving", tools: ["FastAPI"] },
    ],
    howToAchieveSteps: [
      "Master Python programming alongside linear algebra, calculus gradients, probability, and NumPy vectorization.",
      "Perform thorough data cleaning, exploratory analysis, and feature engineering with Pandas and Scikit-learn pipelines.",
      "Train, regularize, and evaluate supervised & unsupervised Classical ML models with proper validation metrics.",
      "Implement neural architectures (CNNs, RNNs, Transformers) and fine-tune open weights using PyTorch, TensorFlow, and Hugging Face.",
      "Build production LLM & RAG services using LangChain, Gemini/OpenAI APIs, Pinecone vector search, and FastAPI.",
    ],
    phases: [
      {
        phaseNumber: 1,
        title: "Phase 1: Python & Math for ML",
        description:
          "Establish fluency in Python vectorization with NumPy and the linear algebra, probability, and calculus intuition behind optimization.",
        syllabusTopics: [
          "Python Idioms, List/Dict Comprehensions & Object-Oriented ML Scripts",
          "Vectors, Matrices, Dot Products, Eigenvalues & Matrix Multiplication",
          "Probability, Bayes Theorem, Distributions & Maximum Likelihood",
          "Derivatives, Chain Rule & Gradient Descent Optimization",
        ],
        techTools: ["Python", "NumPy"],
        miniProject: "Linear Regression & Logistic Gradient Descent Implemented from Scratch in NumPy",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 2,
        title: "Phase 2: Data Analysis & Feature Engineering",
        description:
          "Clean messy real-world datasets, detect leakage, engineer domain features, and prevent distribution issues before modeling.",
        syllabusTopics: [
          "Pandas Grouping, Merging, Window Ops & Missing-Value Imputation",
          "Encoding Categoricals, Scaling, Log Transforms & Target Leakage Guards",
          "Exploratory Data Analysis, Outliers & Train/Val/Test Splitting",
          "Reproducible Preprocessing Pipelines",
        ],
        techTools: ["Python", "Pandas", "NumPy", "Scikit-learn"],
        miniProject: "Reusable Feature Engineering Pipeline for Student Placement Prediction",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 3,
        title: "Phase 3: Classical Machine Learning",
        description:
          "Master tree ensembles, boosting, clustering, regularization, and metric selection across imbalanced classification and regression tasks.",
        syllabusTopics: [
          "Linear/Ridge/Lasso Regression & Bias-Variance Trade-off",
          "Decision Trees, Random Forests & Gradient Boosted Trees",
          "Precision, Recall, F1, ROC-AUC, PR Curves & K-Fold Cross-Validation",
          "K-Means Clustering, PCA Dimensionality Reduction & Hyperparameter Tuning",
        ],
        techTools: ["Scikit-learn", "Pandas", "Python"],
        miniProject: "Credit Risk & Attrition Scoring Classifier with Benchmark Report",
        estimatedWeeks: "4 Weeks",
      },
      {
        phaseNumber: 4,
        title: "Phase 4: Deep Learning & Neural Networks",
        description:
          "Train multi-layer perceptrons, CNNs, and sequence/Transformer models with PyTorch and TensorFlow alongside Hugging Face fine-tuning.",
        syllabusTopics: [
          "PyTorch Tensors, Autograd, Custom Datasets & Training Loops",
          "Activation Functions, BatchNorm, Dropout & AdamW Scheduling",
          "TensorFlow / Keras Workflows vs PyTorch Modularity",
          "Self-Attention, Transformers & Fine-Tuning Pretrained Hugging Face Models",
        ],
        techTools: ["PyTorch", "TensorFlow", "Hugging Face"],
        miniProject: "Fine-Tuned Hugging Face Technical Topic Classifier with Evaluation Metrics",
        estimatedWeeks: "4 Weeks",
      },
      {
        phaseNumber: 5,
        title: "Phase 5: Generative AI, LLMs & RAG Applications",
        description:
          "Build grounded Retrieval-Augmented Generation apps using LangChain, Gemini/OpenAI structured outputs, Pinecone vector indexing, and FastAPI.",
        syllabusTopics: [
          "Document Chunking, Dense Embeddings & Pinecone Vector Indexing",
          "LangChain Retrieval Chains, Hybrid Search & Reranking",
          "Gemini/OpenAI Structured JSON Schemas, Tool Calling & Guardrails",
          "Serving Streaming & Grounded AI APIs with FastAPI",
        ],
        techTools: ["LangChain", "Gemini/OpenAI APIs", "Vector Databases (Pinecone)", "FastAPI"],
        miniProject: "Full-Stack Resume & Technical Docs RAG Copilot Deployed on FastAPI",
        estimatedWeeks: "4 Weeks",
      },
    ],
  },
  {
    slug: "backend-developer",
    roleTitle: "Backend Developer",
    tagline:
      "Design resilient APIs, tune PostgreSQL databases, scale with Redis and message queues, harden auth, and deploy distributed services.",
    overview:
      "Backend Developers engineer the API contracts, database integrity, caching layers, security controls, and asynchronous processing behind scalable products. Technical interviews probe REST/GraphQL design, SQL query indexing, Redis caching, auth defense, and distributed fault tolerance.",
    domain: "Backend Engineering",
    difficultyLevel: "Intermediate",
    estimatedDuration: "16 Weeks",
    displayOrder: 4,
    techStack: [
      { category: "Languages & APIs", tools: ["Node.js", "TypeScript", "Python/Java", "REST & GraphQL"] },
      { category: "Databases & Cache", tools: ["PostgreSQL", "Redis"] },
      { category: "Messaging & Infra", tools: ["Docker", "Kafka/Queues", "AWS/Linux"] },
    ],
    howToAchieveSteps: [
      "Master server-side runtime concurrency, HTTP semantics, and clean REST & GraphQL API design in Node.js/TypeScript or Python/Java.",
      "Go deep on PostgreSQL relational schemas, composite indexes, EXPLAIN ANALYZE tuning, and ACID transactions.",
      "Introduce Redis caching patterns, sliding-window rate limits, and asynchronous background jobs via Kafka/Queues.",
      "Harden endpoints with OAuth2/JWT rotation, RBAC authorization, input validation, and secrets hygiene.",
      "Containerize with Docker and design distributed systems on AWS/Linux with observability, retries, and graceful degradation.",
    ],
    phases: [
      {
        phaseNumber: 1,
        title: "Phase 1: Server-Side Fundamentals & APIs",
        description:
          "Architect maintainable controller/service layers supporting both clean REST endpoints and typed GraphQL schemas.",
        syllabusTopics: [
          "HTTP Lifecycle, Status Semantics, Idempotency & API Versioning",
          "RESTful Design vs GraphQL Schemas, Resolvers & DataLoader Batching",
          "Structured Error Handling, Request Validation & Correlation IDs",
          "Node.js Async Event Loop vs Python/Java Concurrency Models",
        ],
        techTools: ["Node.js", "TypeScript", "Python/Java", "REST & GraphQL"],
        miniProject: "Multi-Tenant Issue Tracking Service exposing REST & GraphQL APIs",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 2,
        title: "Phase 2: Advanced Databases & Indexing",
        description:
          "Eliminate slow queries and race conditions with PostgreSQL normalization, index strategies, locks, and connection pooling.",
        syllabusTopics: [
          "Relational Modeling, Foreign Keys, Constraints & Migrations",
          "B-Tree, Composite, Partial & GIN Indexes + EXPLAIN ANALYZE",
          "ACID Isolation Levels, Row Locking & Deadlock Prevention",
          "Keyset Pagination, Read Replicas & N+1 Query Prevention",
        ],
        techTools: ["PostgreSQL"],
        miniProject: "High-Concurrency Ticket Inventory Engine with Transaction Guarantees",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 3,
        title: "Phase 3: Caching & Asynchronous Workers",
        description:
          "Offload heavy jobs and protect database throughput using Redis caching patterns and Kafka/Queue consumers.",
        syllabusTopics: [
          "Cache-Aside, Write-Through, TTL Invalidation & Cache Stampede Fixes",
          "Distributed Locks & Sliding-Window Rate Limiting in Redis",
          "Producers, Consumers, Retries & Dead-Letter Queues in Kafka/Queues",
          "Idempotent Event Handlers & Webhook Delivery Reliability",
        ],
        techTools: ["Redis", "Kafka/Queues"],
        miniProject: "Async Notification & PDF Report Worker Pipeline with Dead-Letter Recovery",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 4,
        title: "Phase 4: Authentication & Security",
        description:
          "Secure backend APIs against common vulnerabilities with strong token lifecycles, RBAC policies, and OWASP defenses.",
        syllabusTopics: [
          "JWT Access/Refresh Token Rotation & Session Revocation",
          "Role-Based Access Control (RBAC) & Row-Level Tenant Isolation",
          "Password Hashing (Argon2/bcrypt), CSRF/XSS/SQLi Prevention",
          "TLS Termination, Secrets Management & Audit Logging",
        ],
        techTools: ["Node.js", "TypeScript", "PostgreSQL", "Redis"],
        miniProject: "Zero-Trust Auth Gateway with Token Rotation & Audit Log Stream",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 5,
        title: "Phase 5: Distributed Systems & Scalability",
        description:
          "Package containerized services with Docker, deploy onto AWS/Linux hosts, and design fault-tolerant microservices.",
        syllabusTopics: [
          "Multi-Stage Docker Builds, Health Checks & Graceful Shutdown",
          "Circuit Breakers, Exponential Backoff & Bulkhead Isolation",
          "Consistent Hashing, Sharding Trade-offs & Observability Metrics",
          "AWS/Linux Deployment, Reverse Proxies & Horizontal Autoscaling",
        ],
        techTools: ["Docker", "AWS/Linux", "Kafka/Queues"],
        miniProject: "Dockerized Micro-Order & Analytics Stack with Prometheus Metrics",
        estimatedWeeks: "4 Weeks",
      },
    ],
  },
  {
    slug: "frontend-developer",
    roleTitle: "Frontend Developer",
    tagline:
      "Build responsive, accessible, sub-second React and Next.js interfaces backed by TypeScript, modern state management, and automated E2E testing.",
    overview:
      "Frontend Developers craft fast, accessible, interactive browser applications. Interviews assess deep JavaScript and CSS layout mastery, predictable React & Redux/Zustand state architecture, Next.js App Router & TypeScript proficiency, Core Web Vitals performance tuning, accessibility, and automated Jest/Playwright test coverage.",
    domain: "Frontend Engineering",
    difficultyLevel: "Beginner",
    estimatedDuration: "14 Weeks",
    displayOrder: 5,
    techStack: [
      { category: "Web Foundations", tools: ["HTML5", "CSS3", "Tailwind CSS", "JavaScript"] },
      { category: "App Architecture", tools: ["TypeScript", "React.js", "Next.js", "Redux/Zustand"] },
      { category: "Quality & Speed", tools: ["Testing (Jest/Playwright)", "Web Performance"] },
    ],
    howToAchieveSteps: [
      "Master core JavaScript runtime mechanics, semantic HTML5, modern CSS3 Grid/Flexbox, and Tailwind CSS.",
      "Build modular React.js component systems and manage complex UI/client state cleanly with Redux/Zustand.",
      "Adopt strict TypeScript and Next.js SSR/App Router patterns for SEO, streaming, and nested layouts.",
      "Audit and ship accessible (WCAG) interfaces tested with Jest/Playwright and optimized for Web Performance.",
    ],
    phases: [
      {
        phaseNumber: 1,
        title: "Phase 1: Modern JavaScript & Responsive UI",
        description:
          "Solidify JavaScript runtime fundamentals (closures, `this`, event loop, DOM) alongside fluid Tailwind CSS and CSS3 responsive systems.",
        syllabusTopics: [
          "JavaScript Scope, Closures, Prototypes & Microtask/Macrotask Queue",
          "Debouncing, Throttling & Clean Event Delegation",
          "CSS3 Flexbox, CSS Grid, Responsive Breakpoints & Mobile-First UI",
          "Tailwind CSS Tokens, Design Consistency & Semantic HTML5",
        ],
        techTools: ["HTML5", "CSS3", "Tailwind CSS", "JavaScript"],
        miniProject: "Interactive Multi-Column Dashboard Shell with Keyboard Shortcuts",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 2,
        title: "Phase 2: React Core & State Management",
        description:
          "Engineer reusable React.js components, eliminate render bottlenecks, and orchestrate shared client state with Redux/Zustand.",
        syllabusTopics: [
          "Hooks Lifecycle, Custom Hooks, Refs & Controlled/Uncontrolled Forms",
          "Global & Feature State Modeling with Redux Toolkit & Zustand",
          "Server-State Caching, Optimistic UI & Skeleton States",
          "Component Composition, Portals & Modal Accessibility",
        ],
        techTools: ["React.js", "Redux/Zustand", "Tailwind CSS"],
        miniProject: "Collaborative Kanban Task Board with Undo/Redo State Store",
        estimatedWeeks: "4 Weeks",
      },
      {
        phaseNumber: 3,
        title: "Phase 3: Next.js SSR/App Router & TypeScript",
        description:
          "Combine static/server rendering, dynamic App Router segments, streaming boundaries, and rock-solid TypeScript generics.",
        syllabusTopics: [
          "TypeScript Prop Unions, Generics & Discriminated Form States",
          "Next.js App Router, Layouts, Route Handlers & SSR vs CSR",
          "Dynamic Routes, Metadata SEO & URL Search-Param State",
          "Streaming Suspense & Resilient Error Boundaries",
        ],
        techTools: ["Next.js", "TypeScript", "React.js"],
        miniProject: "Searchable Multi-Route Tech Catalog with URL Filters & SSR",
        estimatedWeeks: "4 Weeks",
      },
      {
        phaseNumber: 4,
        title: "Phase 4: Web Performance, Accessibility & Testing",
        description:
          "Measure and improve Core Web Vitals, keyboard/screen-reader accessibility, unit tests with Jest, and browser E2E flows with Playwright.",
        syllabusTopics: [
          "Core Web Vitals (LCP, INP, CLS), Code Splitting & Lazy Hydration",
          "List Virtualization, Asset Optimization & Lighthouse Auditing",
          "WCAG Focus Traps, Contrast Ratios & Screen Reader Landmarks",
          "Unit/Component Tests in Jest & End-to-End Journeys in Playwright",
        ],
        techTools: ["Testing (Jest/Playwright)", "Web Performance", "TypeScript"],
        miniProject: "Lighthouse 95+ Storefront Suite Covered by Jest & Playwright E2E Tests",
        estimatedWeeks: "3 Weeks",
      },
    ],
  },
  {
    slug: "data-analyst",
    roleTitle: "Data Analyst",
    tagline:
      "Transform messy datasets into executive decisions using Statistics, Excel, SQL modeling, Python EDA, and Power BI / Tableau dashboards.",
    overview:
      "Data Analysts uncover revenue, growth, and operational insights by writing analytical SQL, analyzing datasets in Excel and Python (Pandas/NumPy), running statistical hypothesis tests, and building executive dashboards in Power BI or Tableau.",
    domain: "Data Analytics & BI",
    difficultyLevel: "Beginner",
    estimatedDuration: "12 Weeks",
    displayOrder: 6,
    techStack: [
      { category: "Spreadsheets & SQL", tools: ["Excel", "SQL", "Statistics"] },
      { category: "Python Analytics", tools: ["Python", "Pandas", "NumPy"] },
      { category: "Visualization & BI", tools: ["Matplotlib", "Seaborn", "Power BI / Tableau"] },
    ],
    howToAchieveSteps: [
      "Build quantitative fluency in descriptive/inferential Statistics, KPI design, and advanced Excel modeling.",
      "Master analytical SQL querying (joins, CTEs, window functions) and star-schema data modeling.",
      "Clean, transform, and explore large tabular datasets using Python, Pandas, NumPy, Matplotlib, and Seaborn.",
      "Publish interactive Power BI / Tableau executive dashboards backed by crisp business storytelling case studies.",
    ],
    phases: [
      {
        phaseNumber: 1,
        title: "Phase 1: Statistics & Advanced Excel",
        description:
          "Solidify probability distributions, hypothesis testing, A/B confidence intervals, and spreadsheet lookup/pivot modeling in Excel.",
        syllabusTopics: [
          "Descriptive Stats (Mean/Median, Variance, Skew, Percentiles)",
          "Hypothesis Testing, P-Values, Confidence Intervals & A/B Tests",
          "Excel XLOOKUP, INDEX/MATCH, Dynamic Arrays & Pivot Tables",
          "Business KPI Trees & Metric Sensitivity Modeling",
        ],
        techTools: ["Statistics", "Excel"],
        miniProject: "E-Commerce Promotion A/B Test & Margin Workbook in Excel",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 2,
        title: "Phase 2: SQL Querying & Data Modeling",
        description:
          "Write multi-table analytical SQL, window ranking/cohort queries, and clean star-schema reporting models.",
        syllabusTopics: [
          "INNER/LEFT/SELF Joins, Aggregations & Conditional CASE Logic",
          "Common Table Expressions (CTEs) & Subquery Composition",
          "Window Functions (`ROW_NUMBER`, `RANK`, `LAG`, `LEAD`, Running Totals)",
          "Fact & Dimension Star Schemas + Data Quality Checks",
        ],
        techTools: ["SQL"],
        miniProject: "SaaS Cohort Retention & Funnel Conversion SQL Analytics Pack",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 3,
        title: "Phase 3: Python Data Wrangling & EDA",
        description:
          "Automate multi-source data cleaning with Pandas and NumPy, and surface trends cleanly using Matplotlib and Seaborn.",
        syllabusTopics: [
          "Pandas DataFrames, Merging, Reshaping & Missing-Value Handling",
          "Vectorized Calculations & Outlier Filtering with NumPy",
          "Distribution, Correlation & Time-Series Plots in Matplotlib & Seaborn",
          "Reproducible Exploratory Data Analysis (EDA) Notebooks",
        ],
        techTools: ["Python", "Pandas", "NumPy", "Matplotlib", "Seaborn"],
        miniProject: "Automated Retail Demand & Seasonality EDA Notebook + Charts",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 4,
        title: "Phase 4: Business Intelligence Dashboards & Storytelling",
        description:
          "Design interactive Power BI / Tableau executive views and practice data-driven root-cause interview case studies.",
        syllabusTopics: [
          "Power BI DAX / Tableau Calculated Fields & Cross-Filters",
          "Executive Layout Hierarchy, Drilldowns & KPI Alert Thresholds",
          "Root-Cause Metric Investigation ('Why did conversion dip 10%?')",
          "Presenting Actionable Business Recommendations to Stakeholders",
        ],
        techTools: ["Power BI / Tableau", "SQL", "Statistics"],
        miniProject: "Executive Sales & Supply-Chain BI Dashboard + Case Study Presentation",
        estimatedWeeks: "3 Weeks",
      },
    ],
  },
  {
    slug: "devops-cloud-engineer",
    roleTitle: "DevOps & Cloud Engineer",
    tagline:
      "Automate cloud infrastructure, CI/CD pipelines, Docker/Kubernetes orchestration, Infrastructure as Code, and SRE observability.",
    overview:
      "DevOps & Cloud Engineers keep software delivery fast, reproducible, and resilient. Interviews evaluate Linux & networking debugging, Docker image optimization, Kubernetes workloads, CI/CD automation, Terraform IaC, and incident telemetry.",
    domain: "DevOps & Cloud Engineering",
    difficultyLevel: "Intermediate",
    estimatedDuration: "16 Weeks",
    displayOrder: 7,
    techStack: [
      { category: "OS & Networking", tools: ["Linux", "Bash", "DNS / TLS", "Nginx"] },
      { category: "Containers & K8s", tools: ["Docker", "Kubernetes", "Helm"] },
      { category: "Cloud & IaC", tools: ["AWS", "Terraform", "IAM / VPC"] },
      { category: "CI/CD & Monitoring", tools: ["GitHub Actions", "Prometheus", "Grafana"] },
    ],
    howToAchieveSteps: [
      "Master Linux processes, permissions, systemd, Bash automation, and TCP/DNS/HTTP troubleshooting.",
      "Build multi-stage Docker images, GitHub Actions CI/CD workflows, and Terraform AWS infrastructure modules.",
      "Deploy containerized microservices onto Kubernetes with automated rollbacks and Grafana alerts.",
      "Practice designing HA VPC topologies, zero-downtime blue-green deployments, and incident postmortems.",
    ],
    phases: [
      {
        phaseNumber: 1,
        title: "Phase 1: Linux Systems, Networking & Bash Scripting",
        description:
          "Build command-line mastery for debugging servers, permissions, systemd services, DNS, and reverse proxies.",
        syllabusTopics: [
          "Linux Filesystem, Permissions, `ps`/`top`/`ss` & Log Investigation",
          "Bash Scripting, Cron Automation & Exit Handling",
          "CIDR Subnets, DNS Resolution, TLS Certificates & Nginx Reverse Proxy",
        ],
        techTools: ["Linux", "Bash", "Nginx"],
        miniProject: "Automated Server Health Audit & Log Alerting Bash Toolkit",
        estimatedWeeks: "3 Weeks",
      },
      {
        phaseNumber: 2,
        title: "Phase 2: Docker Containers & CI/CD Pipelines",
        description:
          "Package lean, secure container images and automate linting, testing, scanning, and registry pushes.",
        syllabusTopics: [
          "Docker Layers, Multi-Stage Builds, Non-Root Users & Compose",
          "GitHub Actions Workflows, Secrets & Matrix Builds",
          "Artifact Tagging, Rollback Pipelines & Image Scanning",
        ],
        techTools: ["Docker", "GitHub Actions"],
        miniProject: "Zero-Touch CI/CD Pipeline Building & Deploying a Containerized API",
        estimatedWeeks: "4 Weeks",
      },
      {
        phaseNumber: 3,
        title: "Phase 3: AWS Cloud Core & Terraform Infrastructure as Code",
        description:
          "Provision secure cloud networks, least-privilege IAM roles, compute services, and repeatable Terraform modules.",
        syllabusTopics: [
          "AWS VPC, Subnets, NAT & Security Groups",
          "IAM Least-Privilege Policies, S3, RDS & Load Balancers",
          "Terraform State Management & Reusable Modules",
        ],
        techTools: ["AWS", "Terraform"],
        miniProject: "Terraform-Provisioned 3-Tier AWS VPC + Load-Balanced App Stack",
        estimatedWeeks: "4 Weeks",
      },
      {
        phaseNumber: 4,
        title: "Phase 4: Kubernetes Orchestration & SRE Observability",
        description:
          "Run resilient workloads on Kubernetes with readiness probes, autoscaling, Prometheus metrics, and Grafana dashboards.",
        syllabusTopics: [
          "Pods, Deployments, Services, Ingress & ConfigMaps/Secrets",
          "Readiness Probes, Resource Quotas & Rolling Updates",
          "Prometheus Metrics, Grafana Dashboards & SLIs/SLOs",
        ],
        techTools: ["Kubernetes", "Helm", "Prometheus", "Grafana"],
        miniProject: "K8s Microservice Cluster with HPA Autoscaling & Grafana Alerts",
        estimatedWeeks: "5 Weeks",
      },
    ],
  },
];

export const FLAGSHIP_ROLE_SLUGS = DEFAULT_ROLE_ROADMAPS.map((r) => r.slug);
