-- ==============================================================================
-- PrepPilot: Idempotent Seed for 6 Role-Based Career Roadmaps
-- Prerequisite: Run supabase/migration_role_learning_paths.sql first.
-- Safe & repeatable: Running multiple times will NOT duplicate roadmaps or phases.
-- ==============================================================================

do $$
declare
  v_path_id uuid;
begin
  select id into v_path_id
  from public.learning_paths
  where slug = 'software-development-engineer'
  limit 1;

  if v_path_id is null then
    insert into public.learning_paths (
      program_id, slug, role_title, title, tagline, overview, description,
      domain, difficulty_level, duration, estimated_duration,
      tech_stack, how_to_achieve_steps, status, display_order
    ) values (
      null,
      'software-development-engineer',
      'Software Development Engineer (SDE)',
      'Software Development Engineer (SDE)',
      'Master algorithmic problem solving, core CS subjects, LLD/HLD architecture, and coding interview execution for product engineering teams.',
      'Software Development Engineers architect, implement, and scale reliable software systems across product teams. Product-based companies and startups evaluate SDE candidates rigorously on clean Object-Oriented Programming, Data Structures & Algorithms, Core CS internals (OS, DBMS, Computer Networks), System Design trade-offs, and timed problem-solving communication.',
      'Master algorithmic problem solving, core CS subjects, LLD/HLD architecture, and coding interview execution for product engineering teams.',
      'Software Engineering (SDE)',
      'Intermediate',
      '18 Weeks',
      '18 Weeks',
      '[{"category":"Core Languages","tools":["C++","Java","Python"]},{"category":"Data & Tooling","tools":["Git","Linux","SQL"]},{"category":"Architecture","tools":["System Design","OOP & SOLID","DSA"]}]'::jsonb,
      '["Master one primary coding language (C++, Java, or Python) along with clean OOP modeling, Linux CLI, and Git.","Build pattern-level intuition across Data Structures & Algorithms (Arrays, Trees, Graphs, Dynamic Programming).","Solidify Core CS fundamentals (Operating Systems, DBMS ACID/indexing, and Computer Networks) for technical deep dives.","Learn Low-Level Design (design patterns, SOLID) and High-Level System Design (caching, sharding, queues, load balancing).","Complete timed coding mock rounds while narrating complexity trade-offs and edge-case tests clearly."]'::jsonb,
      'active',
      1
    )
    returning id into v_path_id;
  end if;

  if not exists (
    select 1 from public.roadmap_modules where learning_path_id = v_path_id
  ) then
    insert into public.roadmap_modules (
      learning_path_id, phase_number, title, description,
      syllabus_topics, tech_tools, mini_project, estimated_weeks, display_order
    ) values
      (v_path_id, 1, 'Phase 1: Programming & OOP', 'Establish strong fluency in syntax, memory models, standard collections, Object-Oriented Design principles, Git workflows, and Linux CLI.', '["Asymptotic Complexity Analysis (Big-O Time & Space)","Recursion, Call Stack Frames & STL / Java Collections","Encapsulation, Inheritance, Polymorphism & Abstraction","SOLID Principles & Core OOP Patterns (Factory, Strategy, Singleton)","Git Branching, Rebasing & Linux Shell Productivity"]'::jsonb, '["C++","Java","Python","Git","Linux"]'::jsonb, 'CLI Task Engine & Thread-Safe Logger with SOLID Architecture', '3 Weeks', 1),
      (v_path_id, 2, 'Phase 2: Data Structures & Algorithms', 'Solve medium-to-hard interview problems systematically across linear structures, trees, shortest-path graphs, heaps, and Dynamic Programming.', '["Arrays, Hashing, Two Pointers & Sliding Window Patterns","Monotonic Stack, Queue, Priority Queue / Heaps & Tries","Linked Lists, Binary Search on Answer & Intervals","Binary Trees, BST, BFS/DFS, Topological Sort & Dijkstra","Backtracking, Memoization, 1D/2D & Knapsack Dynamic Programming"]'::jsonb, '["C++","Java","Python"]'::jsonb, 'Graph Route Planner & Custom LRU Cache Data Structure', '6 Weeks', 2),
      (v_path_id, 3, 'Phase 3: Core CS Subjects: OS/DBMS/CN', 'Master the theoretical and practical internals tested across technical screening and hiring manager rounds.', '["OS: Processes, Threads, CPU Scheduling, Mutex/Semaphores & Deadlocks","OS: Virtual Memory, Paging, Thrashing & Context Switching","DBMS: Normalization, B+ Tree Indexing, Joins & SQL Query Tuning","DBMS: ACID Transactions, Isolation Levels & Concurrency Control","CN: OSI/TCP-IP, TCP 3-Way Handshake, DNS, HTTP/2 & TLS"]'::jsonb, '["Linux","SQL","PostgreSQL"]'::jsonb, 'SQL Query Profiler & Multi-Threaded Producer-Consumer Simulation', '4 Weeks', 3),
      (v_path_id, 4, 'Phase 4: Low-Level & High-Level System Design', 'Design clean extensible class hierarchies (LLD) and scalable distributed architectures capable of handling millions of requests (HLD).', '["LLD Case Studies: Parking Lot, Splitwise, Elevator & Rate Limiter","HLD Core Blocks: Load Balancers, CDN, Consistent Hashing & Sharding","Distributed Caching, CAP Theorem & Read/Write Replication","Asynchronous Messaging Queues & Event-Driven Services"]'::jsonb, '["System Design","SQL","Git"]'::jsonb, 'Scalable URL Shortener & Distributed Rate Limiter Design Doc + Prototype', '3 Weeks', 4),
      (v_path_id, 5, 'Phase 5: Coding Interview & Problem-Solving Mastery', 'Bridge preparation and offers with timed 45-minute coding drills, test-driven debugging, and behavioral STAR storytelling.', '["Structured Problem Clarification, Brute-Force -> Optimal Progression","Out-Loud Dry Runs, Edge-Case Verification & Complexity Proofs","Behavioral STAR Stories (Ownership, Ambiguity, Trade-offs)","Timed Mixed-Topic Company Mock Rounds & Resume Walkthroughs"]'::jsonb, '["C++","Java","Python","System Design"]'::jsonb, '3 Full Timed SDE Mock Loops + Post-Interview Error Log', '2 Weeks', 5);
  end if;
end $$;

do $$
declare
  v_path_id uuid;
begin
  select id into v_path_id
  from public.learning_paths
  where slug = 'full-stack-developer'
  limit 1;

  if v_path_id is null then
    insert into public.learning_paths (
      program_id, slug, role_title, title, tagline, overview, description,
      domain, difficulty_level, duration, estimated_duration,
      tech_stack, how_to_achieve_steps, status, display_order
    ) values (
      null,
      'full-stack-developer',
      'Full Stack Developer',
      'Full Stack Developer',
      'Ship complete production web applications across modern React/Next.js frontends, Node/Express APIs, relational/NoSQL databases, and Docker.',
      'Full Stack Developers own user-facing web features end to end—building accessible React and Next.js interfaces, designing TypeScript Node.js/Express REST APIs, modeling PostgreSQL and MongoDB databases, and shipping containerized apps to production.',
      'Ship complete production web applications across modern React/Next.js frontends, Node/Express APIs, relational/NoSQL databases, and Docker.',
      'Full Stack Development',
      'Intermediate',
      '16 Weeks',
      '16 Weeks',
      '[{"category":"Frontend Core","tools":["HTML5","CSS3","Tailwind CSS","JavaScript (ES6+)","TypeScript"]},{"category":"Frontend Frameworks","tools":["React.js","Next.js"]},{"category":"Backend & APIs","tools":["Node.js","Express.js"]},{"category":"Databases & DevOps","tools":["PostgreSQL","MongoDB","Docker","Git"]}]'::jsonb,
      '["Build solid foundations in semantic HTML5, modern CSS3, Tailwind CSS, JavaScript (ES6+), and TypeScript.","Master component-driven architecture, server/client routing, and data fetching with React.js and Next.js.","Architect secure, validated backend APIs with Node.js, Express.js, JWT/session auth, and middleware.","Model relational schemas in PostgreSQL alongside flexible document collections in MongoDB.","Containerize services with Docker, track cleanly in Git, and deploy a full-stack capstone project."]'::jsonb,
      'active',
      2
    )
    returning id into v_path_id;
  end if;

  if not exists (
    select 1 from public.roadmap_modules where learning_path_id = v_path_id
  ) then
    insert into public.roadmap_modules (
      learning_path_id, phase_number, title, description,
      syllabus_topics, tech_tools, mini_project, estimated_weeks, display_order
    ) values
      (v_path_id, 1, 'Phase 1: Modern Frontend & TypeScript', 'Master semantic markup, responsive Flexbox/Grid styling with Tailwind CSS, asynchronous ES6+ JavaScript, and strict TypeScript.', '["Semantic HTML5, Web Accessibility (ARIA) & CSS Grid / Flexbox","Responsive Design Systems & Utility Styling with Tailwind CSS","ES6+ Closures, Promises, Async/Await & Fetch Lifecycle","TypeScript Interfaces, Unions, Generics & Strict Type Narrowing"]'::jsonb, '["HTML5","CSS3","Tailwind CSS","JavaScript (ES6+)","TypeScript"]'::jsonb, 'Responsive Developer Portfolio & Multi-Filter Job Tracker UI', '3 Weeks', 1),
      (v_path_id, 2, 'Phase 2: React & Next.js Architecture', 'Engineer scalable multi-page apps with React hooks, state patterns, Next.js App Router, server/client boundaries, and optimistic UX.', '["React.js Component Composition, Custom Hooks & Derived State","Next.js App Router, Dynamic Routes & Server vs Client Components","Loading Skeletons, Streaming Suspense & Form Validation","Client Routing, Search Params State & Error Boundaries"]'::jsonb, '["React.js","Next.js","TypeScript","Tailwind CSS"]'::jsonb, 'Interactive Coding Quiz & Study Planner in Next.js App Router', '4 Weeks', 2),
      (v_path_id, 3, 'Phase 3: Backend APIs with Node/Express', 'Design clean RESTful services in Node.js and Express.js featuring input validation, authentication, rate limiting, and centralized error handling.', '["Node.js Event Loop, Modular Routing & Express.js Middleware","RESTful Resource Modeling, Status Codes & Zod Validation","JWT & Cookie Session Auth, Password Hashing & Role Guards","Structured Logging, CORS, Pagination & File Upload Endpoints"]'::jsonb, '["Node.js","Express.js","TypeScript"]'::jsonb, 'Authenticated Project Management & Activity Feed REST API', '3 Weeks', 3),
      (v_path_id, 4, 'Phase 4: Relational & NoSQL Databases', 'Compare relational and document modeling, design normalized PostgreSQL tables with indexes, and build MongoDB aggregation pipelines.', '["PostgreSQL Schemas, Foreign Keys, Joins & Composite Indexes","Transactions, Constraints & Query Performance Diagnostics","MongoDB Document Modeling, Indexing & Aggregation Pipelines","Choosing Relational vs NoSQL Storage & Schema Migrations"]'::jsonb, '["PostgreSQL","MongoDB"]'::jsonb, 'Dual-Store Analytics & Order Ledger Backing Service', '3 Weeks', 4),
      (v_path_id, 5, 'Phase 5: Full-Stack Deployment & Capstone Project', 'Containerize frontend, backend, and database services using Docker, manage clean Git history, and deploy a resume-ready full-stack product.', '["Multi-Stage Dockerfiles, Docker Compose & Environment Secrets","Git Collaboration, Pull Requests, Build Checks & Smoke Tests","Production Hosting, Health Endpoints & Performance Profiling"]'::jsonb, '["Docker","Git","Next.js","Node.js","PostgreSQL"]'::jsonb, 'Deployed End-to-End SaaS Placement Tracker & Peer Review Platform', '3 Weeks', 5);
  end if;
end $$;

do $$
declare
  v_path_id uuid;
begin
  select id into v_path_id
  from public.learning_paths
  where slug = 'ai-machine-learning-engineer'
  limit 1;

  if v_path_id is null then
    insert into public.learning_paths (
      program_id, slug, role_title, title, tagline, overview, description,
      domain, difficulty_level, duration, estimated_duration,
      tech_stack, how_to_achieve_steps, status, display_order
    ) values (
      null,
      'ai-machine-learning-engineer',
      'AI & Machine Learning Engineer',
      'AI & Machine Learning Engineer',
      'Progress from Python and mathematical foundations to Classical ML, PyTorch/TensorFlow Deep Learning, and production LLM RAG systems.',
      'AI & Machine Learning Engineers build predictive models, train deep neural networks, and architect reliable Generative AI and RAG applications. Hiring teams test Python data manipulation, feature engineering, classical ML diagnostics, PyTorch/TensorFlow modeling, Hugging Face fine-tuning, LangChain workflows, Pinecone vector retrieval, and FastAPI inference serving.',
      'Progress from Python and mathematical foundations to Classical ML, PyTorch/TensorFlow Deep Learning, and production LLM RAG systems.',
      'AI & Machine Learning',
      'Intermediate',
      '18 Weeks',
      '18 Weeks',
      '[{"category":"Python & Data","tools":["Python","NumPy","Pandas"]},{"category":"ML & Deep Learning","tools":["Scikit-learn","PyTorch","TensorFlow","Hugging Face"]},{"category":"GenAI & RAG","tools":["LangChain","Gemini/OpenAI APIs","Vector Databases (Pinecone)"]},{"category":"Serving","tools":["FastAPI"]}]'::jsonb,
      '["Master Python programming alongside linear algebra, calculus gradients, probability, and NumPy vectorization.","Perform thorough data cleaning, exploratory analysis, and feature engineering with Pandas and Scikit-learn pipelines.","Train, regularize, and evaluate supervised & unsupervised Classical ML models with proper validation metrics.","Implement neural architectures (CNNs, RNNs, Transformers) and fine-tune open weights using PyTorch, TensorFlow, and Hugging Face.","Build production LLM & RAG services using LangChain, Gemini/OpenAI APIs, Pinecone vector search, and FastAPI."]'::jsonb,
      'active',
      3
    )
    returning id into v_path_id;
  end if;

  if not exists (
    select 1 from public.roadmap_modules where learning_path_id = v_path_id
  ) then
    insert into public.roadmap_modules (
      learning_path_id, phase_number, title, description,
      syllabus_topics, tech_tools, mini_project, estimated_weeks, display_order
    ) values
      (v_path_id, 1, 'Phase 1: Python & Math for ML', 'Establish fluency in Python vectorization with NumPy and the linear algebra, probability, and calculus intuition behind optimization.', '["Python Idioms, List/Dict Comprehensions & Object-Oriented ML Scripts","Vectors, Matrices, Dot Products, Eigenvalues & Matrix Multiplication","Probability, Bayes Theorem, Distributions & Maximum Likelihood","Derivatives, Chain Rule & Gradient Descent Optimization"]'::jsonb, '["Python","NumPy"]'::jsonb, 'Linear Regression & Logistic Gradient Descent Implemented from Scratch in NumPy', '3 Weeks', 1),
      (v_path_id, 2, 'Phase 2: Data Analysis & Feature Engineering', 'Clean messy real-world datasets, detect leakage, engineer domain features, and prevent distribution issues before modeling.', '["Pandas Grouping, Merging, Window Ops & Missing-Value Imputation","Encoding Categoricals, Scaling, Log Transforms & Target Leakage Guards","Exploratory Data Analysis, Outliers & Train/Val/Test Splitting","Reproducible Preprocessing Pipelines"]'::jsonb, '["Python","Pandas","NumPy","Scikit-learn"]'::jsonb, 'Reusable Feature Engineering Pipeline for Student Placement Prediction', '3 Weeks', 2),
      (v_path_id, 3, 'Phase 3: Classical Machine Learning', 'Master tree ensembles, boosting, clustering, regularization, and metric selection across imbalanced classification and regression tasks.', '["Linear/Ridge/Lasso Regression & Bias-Variance Trade-off","Decision Trees, Random Forests & Gradient Boosted Trees","Precision, Recall, F1, ROC-AUC, PR Curves & K-Fold Cross-Validation","K-Means Clustering, PCA Dimensionality Reduction & Hyperparameter Tuning"]'::jsonb, '["Scikit-learn","Pandas","Python"]'::jsonb, 'Credit Risk & Attrition Scoring Classifier with Benchmark Report', '4 Weeks', 3),
      (v_path_id, 4, 'Phase 4: Deep Learning & Neural Networks', 'Train multi-layer perceptrons, CNNs, and sequence/Transformer models with PyTorch and TensorFlow alongside Hugging Face fine-tuning.', '["PyTorch Tensors, Autograd, Custom Datasets & Training Loops","Activation Functions, BatchNorm, Dropout & AdamW Scheduling","TensorFlow / Keras Workflows vs PyTorch Modularity","Self-Attention, Transformers & Fine-Tuning Pretrained Hugging Face Models"]'::jsonb, '["PyTorch","TensorFlow","Hugging Face"]'::jsonb, 'Fine-Tuned Hugging Face Technical Topic Classifier with Evaluation Metrics', '4 Weeks', 4),
      (v_path_id, 5, 'Phase 5: Generative AI, LLMs & RAG Applications', 'Build grounded Retrieval-Augmented Generation apps using LangChain, Gemini/OpenAI structured outputs, Pinecone vector indexing, and FastAPI.', '["Document Chunking, Dense Embeddings & Pinecone Vector Indexing","LangChain Retrieval Chains, Hybrid Search & Reranking","Gemini/OpenAI Structured JSON Schemas, Tool Calling & Guardrails","Serving Streaming & Grounded AI APIs with FastAPI"]'::jsonb, '["LangChain","Gemini/OpenAI APIs","Vector Databases (Pinecone)","FastAPI"]'::jsonb, 'Full-Stack Resume & Technical Docs RAG Copilot Deployed on FastAPI', '4 Weeks', 5);
  end if;
end $$;

do $$
declare
  v_path_id uuid;
begin
  select id into v_path_id
  from public.learning_paths
  where slug = 'backend-developer'
  limit 1;

  if v_path_id is null then
    insert into public.learning_paths (
      program_id, slug, role_title, title, tagline, overview, description,
      domain, difficulty_level, duration, estimated_duration,
      tech_stack, how_to_achieve_steps, status, display_order
    ) values (
      null,
      'backend-developer',
      'Backend Developer',
      'Backend Developer',
      'Design resilient APIs, tune PostgreSQL databases, scale with Redis and message queues, harden auth, and deploy distributed services.',
      'Backend Developers engineer the API contracts, database integrity, caching layers, security controls, and asynchronous processing behind scalable products. Technical interviews probe REST/GraphQL design, SQL query indexing, Redis caching, auth defense, and distributed fault tolerance.',
      'Design resilient APIs, tune PostgreSQL databases, scale with Redis and message queues, harden auth, and deploy distributed services.',
      'Backend Engineering',
      'Intermediate',
      '16 Weeks',
      '16 Weeks',
      '[{"category":"Languages & APIs","tools":["Node.js","TypeScript","Python/Java","REST & GraphQL"]},{"category":"Databases & Cache","tools":["PostgreSQL","Redis"]},{"category":"Messaging & Infra","tools":["Docker","Kafka/Queues","AWS/Linux"]}]'::jsonb,
      '["Master server-side runtime concurrency, HTTP semantics, and clean REST & GraphQL API design in Node.js/TypeScript or Python/Java.","Go deep on PostgreSQL relational schemas, composite indexes, EXPLAIN ANALYZE tuning, and ACID transactions.","Introduce Redis caching patterns, sliding-window rate limits, and asynchronous background jobs via Kafka/Queues.","Harden endpoints with OAuth2/JWT rotation, RBAC authorization, input validation, and secrets hygiene.","Containerize with Docker and design distributed systems on AWS/Linux with observability, retries, and graceful degradation."]'::jsonb,
      'active',
      4
    )
    returning id into v_path_id;
  end if;

  if not exists (
    select 1 from public.roadmap_modules where learning_path_id = v_path_id
  ) then
    insert into public.roadmap_modules (
      learning_path_id, phase_number, title, description,
      syllabus_topics, tech_tools, mini_project, estimated_weeks, display_order
    ) values
      (v_path_id, 1, 'Phase 1: Server-Side Fundamentals & APIs', 'Architect maintainable controller/service layers supporting both clean REST endpoints and typed GraphQL schemas.', '["HTTP Lifecycle, Status Semantics, Idempotency & API Versioning","RESTful Design vs GraphQL Schemas, Resolvers & DataLoader Batching","Structured Error Handling, Request Validation & Correlation IDs","Node.js Async Event Loop vs Python/Java Concurrency Models"]'::jsonb, '["Node.js","TypeScript","Python/Java","REST & GraphQL"]'::jsonb, 'Multi-Tenant Issue Tracking Service exposing REST & GraphQL APIs', '3 Weeks', 1),
      (v_path_id, 2, 'Phase 2: Advanced Databases & Indexing', 'Eliminate slow queries and race conditions with PostgreSQL normalization, index strategies, locks, and connection pooling.', '["Relational Modeling, Foreign Keys, Constraints & Migrations","B-Tree, Composite, Partial & GIN Indexes + EXPLAIN ANALYZE","ACID Isolation Levels, Row Locking & Deadlock Prevention","Keyset Pagination, Read Replicas & N+1 Query Prevention"]'::jsonb, '["PostgreSQL"]'::jsonb, 'High-Concurrency Ticket Inventory Engine with Transaction Guarantees', '3 Weeks', 2),
      (v_path_id, 3, 'Phase 3: Caching & Asynchronous Workers', 'Offload heavy jobs and protect database throughput using Redis caching patterns and Kafka/Queue consumers.', '["Cache-Aside, Write-Through, TTL Invalidation & Cache Stampede Fixes","Distributed Locks & Sliding-Window Rate Limiting in Redis","Producers, Consumers, Retries & Dead-Letter Queues in Kafka/Queues","Idempotent Event Handlers & Webhook Delivery Reliability"]'::jsonb, '["Redis","Kafka/Queues"]'::jsonb, 'Async Notification & PDF Report Worker Pipeline with Dead-Letter Recovery', '3 Weeks', 3),
      (v_path_id, 4, 'Phase 4: Authentication & Security', 'Secure backend APIs against common vulnerabilities with strong token lifecycles, RBAC policies, and OWASP defenses.', '["JWT Access/Refresh Token Rotation & Session Revocation","Role-Based Access Control (RBAC) & Row-Level Tenant Isolation","Password Hashing (Argon2/bcrypt), CSRF/XSS/SQLi Prevention","TLS Termination, Secrets Management & Audit Logging"]'::jsonb, '["Node.js","TypeScript","PostgreSQL","Redis"]'::jsonb, 'Zero-Trust Auth Gateway with Token Rotation & Audit Log Stream', '3 Weeks', 4),
      (v_path_id, 5, 'Phase 5: Distributed Systems & Scalability', 'Package containerized services with Docker, deploy onto AWS/Linux hosts, and design fault-tolerant microservices.', '["Multi-Stage Docker Builds, Health Checks & Graceful Shutdown","Circuit Breakers, Exponential Backoff & Bulkhead Isolation","Consistent Hashing, Sharding Trade-offs & Observability Metrics","AWS/Linux Deployment, Reverse Proxies & Horizontal Autoscaling"]'::jsonb, '["Docker","AWS/Linux","Kafka/Queues"]'::jsonb, 'Dockerized Micro-Order & Analytics Stack with Prometheus Metrics', '4 Weeks', 5);
  end if;
end $$;

do $$
declare
  v_path_id uuid;
begin
  select id into v_path_id
  from public.learning_paths
  where slug = 'frontend-developer'
  limit 1;

  if v_path_id is null then
    insert into public.learning_paths (
      program_id, slug, role_title, title, tagline, overview, description,
      domain, difficulty_level, duration, estimated_duration,
      tech_stack, how_to_achieve_steps, status, display_order
    ) values (
      null,
      'frontend-developer',
      'Frontend Developer',
      'Frontend Developer',
      'Build responsive, accessible, sub-second React and Next.js interfaces backed by TypeScript, modern state management, and automated E2E testing.',
      'Frontend Developers craft fast, accessible, interactive browser applications. Interviews assess deep JavaScript and CSS layout mastery, predictable React & Redux/Zustand state architecture, Next.js App Router & TypeScript proficiency, Core Web Vitals performance tuning, accessibility, and automated Jest/Playwright test coverage.',
      'Build responsive, accessible, sub-second React and Next.js interfaces backed by TypeScript, modern state management, and automated E2E testing.',
      'Frontend Engineering',
      'Beginner',
      '14 Weeks',
      '14 Weeks',
      '[{"category":"Web Foundations","tools":["HTML5","CSS3","Tailwind CSS","JavaScript"]},{"category":"App Architecture","tools":["TypeScript","React.js","Next.js","Redux/Zustand"]},{"category":"Quality & Speed","tools":["Testing (Jest/Playwright)","Web Performance"]}]'::jsonb,
      '["Master core JavaScript runtime mechanics, semantic HTML5, modern CSS3 Grid/Flexbox, and Tailwind CSS.","Build modular React.js component systems and manage complex UI/client state cleanly with Redux/Zustand.","Adopt strict TypeScript and Next.js SSR/App Router patterns for SEO, streaming, and nested layouts.","Audit and ship accessible (WCAG) interfaces tested with Jest/Playwright and optimized for Web Performance."]'::jsonb,
      'active',
      5
    )
    returning id into v_path_id;
  end if;

  if not exists (
    select 1 from public.roadmap_modules where learning_path_id = v_path_id
  ) then
    insert into public.roadmap_modules (
      learning_path_id, phase_number, title, description,
      syllabus_topics, tech_tools, mini_project, estimated_weeks, display_order
    ) values
      (v_path_id, 1, 'Phase 1: Modern JavaScript & Responsive UI', 'Solidify JavaScript runtime fundamentals (closures, `this`, event loop, DOM) alongside fluid Tailwind CSS and CSS3 responsive systems.', '["JavaScript Scope, Closures, Prototypes & Microtask/Macrotask Queue","Debouncing, Throttling & Clean Event Delegation","CSS3 Flexbox, CSS Grid, Responsive Breakpoints & Mobile-First UI","Tailwind CSS Tokens, Design Consistency & Semantic HTML5"]'::jsonb, '["HTML5","CSS3","Tailwind CSS","JavaScript"]'::jsonb, 'Interactive Multi-Column Dashboard Shell with Keyboard Shortcuts', '3 Weeks', 1),
      (v_path_id, 2, 'Phase 2: React Core & State Management', 'Engineer reusable React.js components, eliminate render bottlenecks, and orchestrate shared client state with Redux/Zustand.', '["Hooks Lifecycle, Custom Hooks, Refs & Controlled/Uncontrolled Forms","Global & Feature State Modeling with Redux Toolkit & Zustand","Server-State Caching, Optimistic UI & Skeleton States","Component Composition, Portals & Modal Accessibility"]'::jsonb, '["React.js","Redux/Zustand","Tailwind CSS"]'::jsonb, 'Collaborative Kanban Task Board with Undo/Redo State Store', '4 Weeks', 2),
      (v_path_id, 3, 'Phase 3: Next.js SSR/App Router & TypeScript', 'Combine static/server rendering, dynamic App Router segments, streaming boundaries, and rock-solid TypeScript generics.', '["TypeScript Prop Unions, Generics & Discriminated Form States","Next.js App Router, Layouts, Route Handlers & SSR vs CSR","Dynamic Routes, Metadata SEO & URL Search-Param State","Streaming Suspense & Resilient Error Boundaries"]'::jsonb, '["Next.js","TypeScript","React.js"]'::jsonb, 'Searchable Multi-Route Tech Catalog with URL Filters & SSR', '4 Weeks', 3),
      (v_path_id, 4, 'Phase 4: Web Performance, Accessibility & Testing', 'Measure and improve Core Web Vitals, keyboard/screen-reader accessibility, unit tests with Jest, and browser E2E flows with Playwright.', '["Core Web Vitals (LCP, INP, CLS), Code Splitting & Lazy Hydration","List Virtualization, Asset Optimization & Lighthouse Auditing","WCAG Focus Traps, Contrast Ratios & Screen Reader Landmarks","Unit/Component Tests in Jest & End-to-End Journeys in Playwright"]'::jsonb, '["Testing (Jest/Playwright)","Web Performance","TypeScript"]'::jsonb, 'Lighthouse 95+ Storefront Suite Covered by Jest & Playwright E2E Tests', '3 Weeks', 4);
  end if;
end $$;

do $$
declare
  v_path_id uuid;
begin
  select id into v_path_id
  from public.learning_paths
  where slug = 'data-analyst'
  limit 1;

  if v_path_id is null then
    insert into public.learning_paths (
      program_id, slug, role_title, title, tagline, overview, description,
      domain, difficulty_level, duration, estimated_duration,
      tech_stack, how_to_achieve_steps, status, display_order
    ) values (
      null,
      'data-analyst',
      'Data Analyst',
      'Data Analyst',
      'Transform messy datasets into executive decisions using Statistics, Excel, SQL modeling, Python EDA, and Power BI / Tableau dashboards.',
      'Data Analysts uncover revenue, growth, and operational insights by writing analytical SQL, analyzing datasets in Excel and Python (Pandas/NumPy), running statistical hypothesis tests, and building executive dashboards in Power BI or Tableau.',
      'Transform messy datasets into executive decisions using Statistics, Excel, SQL modeling, Python EDA, and Power BI / Tableau dashboards.',
      'Data Analytics & BI',
      'Beginner',
      '12 Weeks',
      '12 Weeks',
      '[{"category":"Spreadsheets & SQL","tools":["Excel","SQL","Statistics"]},{"category":"Python Analytics","tools":["Python","Pandas","NumPy"]},{"category":"Visualization & BI","tools":["Matplotlib","Seaborn","Power BI / Tableau"]}]'::jsonb,
      '["Build quantitative fluency in descriptive/inferential Statistics, KPI design, and advanced Excel modeling.","Master analytical SQL querying (joins, CTEs, window functions) and star-schema data modeling.","Clean, transform, and explore large tabular datasets using Python, Pandas, NumPy, Matplotlib, and Seaborn.","Publish interactive Power BI / Tableau executive dashboards backed by crisp business storytelling case studies."]'::jsonb,
      'active',
      6
    )
    returning id into v_path_id;
  end if;

  if not exists (
    select 1 from public.roadmap_modules where learning_path_id = v_path_id
  ) then
    insert into public.roadmap_modules (
      learning_path_id, phase_number, title, description,
      syllabus_topics, tech_tools, mini_project, estimated_weeks, display_order
    ) values
      (v_path_id, 1, 'Phase 1: Statistics & Advanced Excel', 'Solidify probability distributions, hypothesis testing, A/B confidence intervals, and spreadsheet lookup/pivot modeling in Excel.', '["Descriptive Stats (Mean/Median, Variance, Skew, Percentiles)","Hypothesis Testing, P-Values, Confidence Intervals & A/B Tests","Excel XLOOKUP, INDEX/MATCH, Dynamic Arrays & Pivot Tables","Business KPI Trees & Metric Sensitivity Modeling"]'::jsonb, '["Statistics","Excel"]'::jsonb, 'E-Commerce Promotion A/B Test & Margin Workbook in Excel', '3 Weeks', 1),
      (v_path_id, 2, 'Phase 2: SQL Querying & Data Modeling', 'Write multi-table analytical SQL, window ranking/cohort queries, and clean star-schema reporting models.', '["INNER/LEFT/SELF Joins, Aggregations & Conditional CASE Logic","Common Table Expressions (CTEs) & Subquery Composition","Window Functions (`ROW_NUMBER`, `RANK`, `LAG`, `LEAD`, Running Totals)","Fact & Dimension Star Schemas + Data Quality Checks"]'::jsonb, '["SQL"]'::jsonb, 'SaaS Cohort Retention & Funnel Conversion SQL Analytics Pack', '3 Weeks', 2),
      (v_path_id, 3, 'Phase 3: Python Data Wrangling & EDA', 'Automate multi-source data cleaning with Pandas and NumPy, and surface trends cleanly using Matplotlib and Seaborn.', '["Pandas DataFrames, Merging, Reshaping & Missing-Value Handling","Vectorized Calculations & Outlier Filtering with NumPy","Distribution, Correlation & Time-Series Plots in Matplotlib & Seaborn","Reproducible Exploratory Data Analysis (EDA) Notebooks"]'::jsonb, '["Python","Pandas","NumPy","Matplotlib","Seaborn"]'::jsonb, 'Automated Retail Demand & Seasonality EDA Notebook + Charts', '3 Weeks', 3),
      (v_path_id, 4, 'Phase 4: Business Intelligence Dashboards & Storytelling', 'Design interactive Power BI / Tableau executive views and practice data-driven root-cause interview case studies.', '["Power BI DAX / Tableau Calculated Fields & Cross-Filters","Executive Layout Hierarchy, Drilldowns & KPI Alert Thresholds","Root-Cause Metric Investigation (''Why did conversion dip 10%?'')","Presenting Actionable Business Recommendations to Stakeholders"]'::jsonb, '["Power BI / Tableau","SQL","Statistics"]'::jsonb, 'Executive Sales & Supply-Chain BI Dashboard + Case Study Presentation', '3 Weeks', 4);
  end if;
end $$;
