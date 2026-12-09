module.exports = {
  title: "Full Stack Developer Training Programme",
  description: "A comprehensive industry-ready full stack engineering curriculum for engineering graduates. Learn modern frontend development with React.js, robust backend microservices with Node.js and Express.js, relational database design with PostgreSQL, secure JWT authentication, RESTful APIs, and full-stack deployment.",
  category: "Frontend Engineering",
  domain: "Frontend Engineering",
  difficulty_level: "Intermediate",
  duration: "12 Weeks",
  thumbnail_url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format&fit=crop&q=80",
  learning_paths: [
    {
      title: "Frontend Development with React.js",
      description: "Master modern client-side application engineering with React 19, TypeScript, state management, hooks, and responsive Tailwind CSS.",
      domain: "Frontend Engineering",
      difficulty_level: "Intermediate",
      duration: "5 Weeks",
      display_order: 1,
      modules: [
        {
          title: "Modern JavaScript (ES6+), DOM & TypeScript Foundations",
          description: "Arrow functions, object destructuring, optional chaining, Promises, async/await, DOM events, and TypeScript interfaces, types, and generics.",
          learning_objectives: [
            "Write clean asynchronous code using async/await and Promise.all()",
            "Define strict TypeScript types and interfaces for complex application state",
            "Leverage array methods (map, filter, reduce, find) for immutable data transformations"
          ],
          content: "Coding Exercise: Implement a typed JavaScript utility library for array grouping, deduplication, and deep cloning with TypeScript.",
          resource_url: "https://www.typescriptlang.org/docs/",
          estimated_duration: "60 mins",
          display_order: 1
        },
        {
          title: "React Components, JSX Architecture & Props",
          description: "Virtual DOM reconciliation, JSX syntax rules, functional components, props drilling, children prop composition, and conditional rendering.",
          learning_objectives: [
            "Explain how the React Virtual DOM diffing algorithm minimizes actual browser repaints",
            "Build reusable, modular UI components with strongly typed props interfaces",
            "Implement compound component patterns using children and slot composition"
          ],
          content: "Assignment: Create a responsive product catalog component grid supporting badge tags, rating stars, and action buttons.",
          resource_url: "https://react.dev/learn",
          estimated_duration: "60 mins",
          display_order: 2
        },
        {
          title: "State Management with React Hooks: useState, useEffect & useRef",
          description: "Local component state, side-effect lifecycle management with cleanup functions, dependency arrays, and DOM references with useRef.",
          learning_objectives: [
            "Manage complex component state transitions without mutating existing state objects",
            "Execute API fetch side effects with proper cancellation and error handling",
            "Utilize useRef for persisting mutable values without triggering re-renders"
          ],
          content: "Coding Exercise: Build a live debounced search bar with autocomplete suggestions that fetches data from a public API.",
          resource_url: "https://react.dev/reference/react",
          estimated_duration: "75 mins",
          display_order: 3
        },
        {
          title: "Performance Optimization: useMemo, useCallback & React.memo",
          description: "Prevent unnecessary component re-renders, memoize expensive calculations, and maintain stable function references across renders.",
          learning_objectives: [
            "Profile React components using React DevTools Profiler to identify render bottlenecks",
            "Apply useMemo for CPU-intensive data transformations and filtering lists",
            "Stabilize callback function references with useCallback when passing to memoized children"
          ],
          content: "Assignment: Benchmark and optimize a 1,000-item searchable table by applying React.memo and useCallback.",
          resource_url: "https://react.dev/reference/react/useMemo",
          estimated_duration: "65 mins",
          display_order: 4
        },
        {
          title: "Advanced Forms, Custom Hooks & Zod Validation",
          description: "Controlled vs uncontrolled form inputs, building reusable custom hooks, Formik/React Hook Form integration, and runtime schema validation with Zod.",
          learning_objectives: [
            "Extract repeated stateful logic into clean, reusable custom hooks",
            "Validate user inputs on change and blur using declarative Zod schemas",
            "Display field-level validation errors and handle asynchronous form submissions"
          ],
          content: "Practical Project: Build a complete multi-step user registration form with live password strength indicator and validation.",
          resource_url: "https://zod.dev",
          estimated_duration: "70 mins",
          display_order: 5
        },
        {
          title: "Client-Side Routing & Global State with Zustand",
          description: "React Router dynamic routes, URL query parameters, protected routes, and lightweight scalable global state management using Zustand.",
          learning_objectives: [
            "Configure client-side routing with nested layouts and 404 fallback views",
            "Protect authenticated routes by checking token validity before rendering",
            "Create a centralized Zustand store with actions, selectors, and local storage persistence"
          ],
          content: "Coding Exercise: Implement a global Shopping Cart and User Session store with Zustand that synchronizes across page reloads.",
          resource_url: "https://github.com/pmndrs/zustand",
          estimated_duration: "75 mins",
          display_order: 6
        },
        {
          title: "Frontend Capstone: Interactive Analytics Dashboard",
          description: "Synthesize all React skills into a high-performance, responsive analytics dashboard featuring live charts, filterable tables, and dark mode.",
          learning_objectives: [
            "Architect a scalable component tree with separated container and presentational logic",
            "Integrate Lucide-react icons, Tailwind utility styling, and Chart.js/Recharts data visualizations",
            "Deploy the production React application to Vercel with zero console warnings"
          ],
          content: "Final Project: Build and deploy a complete Interactive Placement Analytics Dashboard with mock candidate data and CSV export.",
          resource_url: "https://tailwindcss.com/docs",
          estimated_duration: "90 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "Backend Development with Node.js and Express.js",
      description: "Build scalable, non-blocking asynchronous servers, middleware pipelines, error-handling mechanisms, and file processors using Node.js and Express.",
      domain: "Backend Engineering",
      difficulty_level: "Intermediate",
      duration: "4 Weeks",
      display_order: 2,
      modules: [
        {
          title: "Node.js Architecture: Event Loop, Libuv & Non-Blocking I/O",
          description: "Deep dive into the Node.js runtime, single-threaded event loop phases (timers, I/O polling, check), process.nextTick(), Buffers, and Streams.",
          learning_objectives: [
            "Explain how Libuv handles asynchronous disk and network I/O operations via thread pools",
            "Analyze order of execution between microtasks (Promises, process.nextTick) and macrotasks",
            "Stream large files chunk-by-chunk using Readable and Writable streams"
          ],
          content: "Exercise: Write a Node.js script that streams a 500MB log file line-by-line and calculates keyword occurrences without exceeding 50MB RAM.",
          resource_url: "https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/",
          estimated_duration: "65 mins",
          display_order: 1
        },
        {
          title: "Express.js Server Architecture & RESTful Routing",
          description: "Initialize Express applications, modular router architecture, HTTP methods (GET, POST, PUT, PATCH, DELETE), request params, query strings, and body parsers.",
          learning_objectives: [
            "Design consistent, RESTful resource endpoints according to HTTP standards",
            "Separate concerns into Controller, Service, and Router layers",
            "Parse incoming JSON and URL-encoded request payloads safely"
          ],
          content: "Coding Assignment: Build an Express CRUD API for student profile management with separated routing and controller layers.",
          resource_url: "https://expressjs.com/en/guide/routing.html",
          estimated_duration: "60 mins",
          display_order: 2
        },
        {
          title: "Middleware Pipeline, Logging & Centralized Error Handling",
          description: "Express middleware execution flow (next()), third-party middleware (Morgan, Cors), Winston structured logging, and synchronous/asynchronous error handling.",
          learning_objectives: [
            "Author custom middleware for request timing, correlation IDs, and validation",
            "Catch unhandled Promise rejections and route errors in a single centralized error handler",
            "Return standardized error response envelopes with appropriate HTTP status codes"
          ],
          content: "Exercise: Implement a centralized error handler class in Express that maps operational errors (400, 401, 404, 429) vs unexpected system faults (500).",
          resource_url: "https://expressjs.com/en/guide/error-handling.html",
          estimated_duration: "70 mins",
          display_order: 3
        },
        {
          title: "Data Validation, Sanitization & API Security Hardening",
          description: "Input validation with Zod, preventing NoSQL/SQL injection, cross-site scripting (XSS) prevention, Helmet security headers, CORS origin restrictions, and rate limiting.",
          learning_objectives: [
            "Validate incoming JSON request bodies against strict schemas before hitting database logic",
            "Configure Helmet middleware to set Content-Security-Policy, X-Frame-Options, and HSTS headers",
            "Implement IP-based rate limiting to protect endpoints against brute force attacks"
          ],
          content: "Practical Assignment: Secure an Express application using Helmet, Cors whitelist, Express-rate-limit, and Zod input validation middleware.",
          resource_url: "https://expressjs.com/en/advanced/best-practice-security.html",
          estimated_duration: "65 mins",
          display_order: 4
        },
        {
          title: "File Uploads, Multipart Data & Cloud Storage Integration",
          description: "Handling binary file uploads using Multer, file type MIME validation, disk storage vs memory buffer, and uploading assets to Supabase Storage or AWS S3.",
          learning_objectives: [
            "Configure Multer with file size limits and file extension filtering",
            "Upload processed binary buffers directly to cloud object storage buckets",
            "Generate signed URLs for secure, time-limited asset downloads"
          ],
          content: "Coding Project: Implement a resume and avatar upload endpoint that validates PDF/PNG formats and uploads them to Supabase Storage.",
          resource_url: "https://github.com/expressjs/multer",
          estimated_duration: "75 mins",
          display_order: 5
        },
        {
          title: "Performance Optimization, Clustering & Worker Threads",
          description: "Scale Node.js applications across multiple CPU cores using the Cluster module, offload CPU-intensive tasks with Worker Threads, and profile memory leaks.",
          learning_objectives: [
            "Fork multiple worker processes using Node.js Cluster to handle increased concurrent traffic",
            "Delegate CPU-bound computations (e.g., image resizing or crypto hashing) to Worker Threads",
            "Monitor server health, uptime, and memory usage via a dedicated healthcheck endpoint"
          ],
          content: "Exercise: Benchmark an Express server under load with Autocannon before and after enabling multi-core clustering.",
          resource_url: "https://nodejs.org/api/cluster.html",
          estimated_duration: "70 mins",
          display_order: 6
        },
        {
          title: "Backend Capstone: Production Microservice API",
          description: "Construct, test, and document an enterprise-ready Express.js backend microservice featuring structured logging, configuration management, and health checks.",
          learning_objectives: [
            "Assemble a production-grade folder structure (config, controllers, services, middleware, routes)",
            "Document all endpoints using OpenAPI/Swagger interactive UI",
            "Verify server stability under concurrent requests and error conditions"
          ],
          content: "Final Project: Complete and deploy a modular Career Opportunities backend microservice with full CRUD and health monitoring.",
          resource_url: "https://swagger.io/specification/",
          estimated_duration: "90 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "Database Management with PostgreSQL",
      description: "Learn relational database design, data modeling, SQL queries, indexing strategies, constraints, transactions, and Supabase PostgreSQL integration.",
      domain: "Backend Engineering",
      difficulty_level: "Intermediate",
      duration: "4 Weeks",
      display_order: 3,
      modules: [
        {
          title: "Relational Modeling & Schema Design in PostgreSQL",
          description: "Entity-Relationship (ER) diagrams, primary keys, composite keys, foreign key constraints (ON DELETE CASCADE, RESTRICT), data types (UUID, JSONB, TIMESTAMPTZ).",
          learning_objectives: [
            "Design 3NF relational schemas for multi-tenant applications",
            "Select appropriate PostgreSQL data types: UUID vs SERIAL, JSONB for flexible attributes",
            "Define foreign key constraints with safe referential integrity cascade policies"
          ],
          content: "Assignment: Draw an ER diagram and write DDL SQL scripts to create a university recruitment portal database schema.",
          resource_url: "https://www.postgresql.org/docs/current/ddl.html",
          estimated_duration: "65 mins",
          display_order: 1
        },
        {
          title: "Advanced SQL Queries: Joins, Subqueries & Window Functions",
          description: "Master INNER, LEFT, RIGHT, FULL OUTER joins, self-joins, correlated subqueries, Common Table Expressions (WITH clauses), and window functions (RANK, ROW_NUMBER, DENSE_RANK).",
          learning_objectives: [
            "Construct multi-table JOIN queries to extract relational data efficiently",
            "Utilize Window Functions for pagination, running totals, and ranking without GROUP BY collapses",
            "Write readable recursive CTEs for hierarchical data structures"
          ],
          content: "Exercise: Write 10 advanced SQL queries solving analytical questions like 'Top 3 scorers per department' and 'Rolling 7-day user signup average'.",
          resource_url: "https://www.postgresql.org/docs/current/tutorial-window.html",
          estimated_duration: "75 mins",
          display_order: 2
        },
        {
          title: "Indexing Strategies, Query Planning & Performance Tuning",
          description: "B-Tree indexes, Hash indexes, GIN/GiST indexes for text and JSONB, composite indexes, partial indexes, and reading EXPLAIN ANALYZE execution plans.",
          learning_objectives: [
            "Diagnose slow queries using EXPLAIN (ANALYZE, BUFFERS) to detect Sequential Scans",
            "Create composite indexes matching column ordering in WHERE and ORDER BY clauses",
            "Index JSONB columns with GIN indexes for fast key-value lookups"
          ],
          content: "Assignment: Optimize a query scanning 100,000 rows from 450ms down to under 5ms using appropriate B-Tree and partial indexes.",
          resource_url: "https://www.postgresql.org/docs/current/indexes.html",
          estimated_duration: "70 mins",
          display_order: 3
        },
        {
          title: "Transactions, ACID Guarantees & Row-Level Security (RLS)",
          description: "BEGIN, COMMIT, ROLLBACK transactions, transaction isolation levels (Read Committed, Repeatable Read, Serializable), row-level locks (FOR UPDATE), and Supabase RLS policies.",
          learning_objectives: [
            "Implement atomic multi-step database transactions with rollback on failure",
            "Prevent race conditions and double-spending anomalies using SELECT FOR UPDATE",
            "Author fine-grained PostgreSQL Row-Level Security (RLS) policies based on auth.uid()"
          ],
          content: "Coding Exercise: Implement a money transfer transaction in PostgreSQL that safely transfers balance between two accounts without concurrency race conditions.",
          resource_url: "https://supabase.com/docs/guides/auth/row-level-security",
          estimated_duration: "75 mins",
          display_order: 4
        },
        {
          title: "Database Migrations, Versioning & Seeding",
          description: "Database change management, forward migrations, rollback strategies, idempotency (IF NOT EXISTS), and populating reproducible development seeds.",
          learning_objectives: [
            "Write repeatable, safe SQL migration scripts that run smoothly without downtime",
            "Structure migration rollback scripts to undo schema alterations",
            "Automate data seeding for local development and continuous integration environments"
          ],
          content: "Exercise: Create a 3-step migration sequence that adds new columns, migrates existing data, and enforces NOT NULL constraints safely.",
          resource_url: "https://www.postgresql.org/docs/current/ddl-alter.html",
          estimated_duration: "60 mins",
          display_order: 5
        },
        {
          title: "Object-Relational Mapping (ORM) with Prisma & Type-Safety",
          description: "Prisma schema modeling, Prisma Client queries, relation filters, nested writes, transactions, and end-to-end TypeScript type-safety.",
          learning_objectives: [
            "Define schemas using Prisma syntax and generate matching PostgreSQL tables",
            "Execute type-safe queries preventing typo-based runtime SQL exceptions",
            "Perform atomic nested writes (e.g. creating user with nested profile and address records)"
          ],
          content: "Assignment: Integrate Prisma ORM with Express to replace raw SQL queries with type-safe Prisma client methods.",
          resource_url: "https://www.prisma.io/docs",
          estimated_duration: "70 mins",
          display_order: 6
        },
        {
          title: "Database Capstone: High-Throughput Relational Architecture",
          description: "Synthesize relational design, indexes, triggers, constraints, RLS policies, and complex views into a production-grade database instance.",
          learning_objectives: [
            "Deploy a normalized database schema with full constraint validation and foreign keys",
            "Create materialized views with automated refresh triggers for analytics reporting",
            "Benchmark query latency under concurrent simulated traffic"
          ],
          content: "Final Project: Deliver a fully indexed, RLS-secured PostgreSQL schema for an interview preparation platform supporting 50 concurrent transactions.",
          resource_url: "https://www.postgresql.org/docs/current/",
          estimated_duration: "85 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "Authentication and REST API Development",
      description: "Implement enterprise-grade authentication, JWT token rotation, bcrypt password hashing, OAuth2 social login, and RESTful API standards.",
      domain: "System Architecture",
      difficulty_level: "Intermediate",
      duration: "3 Weeks",
      display_order: 4,
      modules: [
        {
          title: "Authentication vs Authorization & Cryptographic Password Hashing",
          description: "Core authentication concepts, salting and hashing passwords using bcrypt, preventing timing attacks, and secure storage in database profiles.",
          learning_objectives: [
            "Explain why plain MD5 and SHA-256 are dangerous for passwords compared to bcrypt work factors",
            "Implement asynchronous password hashing with 12 salt rounds during registration",
            "Verify passwords securely with bcrypt.compare() preventing timing leaks"
          ],
          content: "Exercise: Build a secure user registration and login service that validates passwords and hashes them with bcrypt.",
          resource_url: "https://github.com/kelektiv/node.bcrypt.js",
          estimated_duration: "60 mins",
          display_order: 1
        },
        {
          title: "JSON Web Tokens (JWT) & Refresh Token Rotation",
          description: "Structure of JWTs (Header, Payload, Signature), signing tokens with HMAC-SHA256 vs RS256, short-lived access tokens, and secure httpOnly refresh token rotation.",
          learning_objectives: [
            "Sign and verify JWT access tokens with expiration timestamps (15 minutes)",
            "Store refresh tokens in secure, httpOnly, sameSite cookies to mitigate XSS attacks",
            "Implement refresh token rotation to invalidate compromised tokens upon use"
          ],
          content: "Coding Assignment: Build an Express auth middleware that validates JWT bearer tokens and attaches the verified user payload to the request object.",
          resource_url: "https://jwt.io/introduction",
          estimated_duration: "75 mins",
          display_order: 2
        },
        {
          title: "Role-Based Access Control (RBAC) & Route Protection",
          description: "Defining user roles ('student', 'interviewer', 'admin'), permission matrices, hierarchical roles, and higher-order middleware guards for route security.",
          learning_objectives: [
            "Design an RBAC permission checking middleware: authorize('admin', 'interviewer')",
            "Protect sensitive administrative routes from unauthorized student access",
            "Enforce resource ownership (users can only edit their own profile, admins can edit all)"
          ],
          content: "Exercise: Implement a reusable requireRole(['admin']) middleware and test it against student and admin user tokens.",
          resource_url: "https://docs.preppilot.com/auth/rbac",
          estimated_duration: "65 mins",
          display_order: 3
        },
        {
          title: "OAuth2 & Social Login (Google & GitHub Auth)",
          description: "OAuth2 authorization code grant flow, client IDs, client secrets, redirect URIs, state parameters to prevent CSRF, and exchanging codes for user profiles.",
          learning_objectives: [
            "Diagram the OAuth2 authorization code flow between Client, Server, and Identity Provider",
            "Exchange authorization code for access tokens with Google/GitHub API",
            "Link external OAuth identities with existing internal database user records"
          ],
          content: "Project Exercise: Integrate Google OAuth2 social login into an Express backend and link user accounts on email match.",
          resource_url: "https://oauth.net/2/",
          estimated_duration: "75 mins",
          display_order: 4
        },
        {
          title: "RESTful API Standards, Versioning & Swagger Documentation",
          description: "REST architectural constraints, uniform resource identifiers (URIs), appropriate HTTP verbs and status codes, semantic API versioning (/api/v1), and Swagger/OpenAPI.",
          learning_objectives: [
            "Choose accurate HTTP status codes (200, 201, 204, 400, 401, 403, 404, 409, 422, 500)",
            "Structure API versioning in URLs to guarantee backward compatibility for clients",
            "Generate interactive API documentation using swagger-ui-express and JSDoc annotations"
          ],
          content: "Assignment: Document an entire Authentication and User Management API using OpenAPI 3.0 annotations and expose it via /api-docs.",
          resource_url: "https://restfulapi.net/",
          estimated_duration: "65 mins",
          display_order: 5
        },
        {
          title: "API Security: Rate Limiting, CSRF Protection & CORS Whitelisting",
          description: "Protecting APIs against brute force, cross-site request forgery (CSRF), cross-origin resource sharing (CORS) misconfigurations, and clickjacking.",
          learning_objectives: [
            "Configure express-rate-limit with memory/Redis storage to prevent login credential stuffing",
            "Implement Double Submit Cookie pattern or custom headers to prevent CSRF exploits",
            "Configure strict CORS headers permitting only whitelisted frontend domains"
          ],
          content: "Security Lab: Run automated security tests against an API and fix 3 vulnerabilities related to permissive CORS and missing rate limits.",
          resource_url: "https://owasp.org/www-project-api-security/",
          estimated_duration: "70 mins",
          display_order: 6
        },
        {
          title: "Authentication Capstone: Production Auth Microservice",
          description: "Assemble a complete, battle-tested authentication service featuring signup, login, JWT refresh rotation, password reset via email, and role-based access control.",
          learning_objectives: [
            "Implement token-based password reset with timed cryptographic tokens",
            "Enforce security headers, rate limits, and sanitized responses",
            "Verify complete auth flow through automated integration tests with Supertest"
          ],
          content: "Final Project: Deliver a standalone, production-ready Auth Service with automated test coverage and Swagger documentation.",
          resource_url: "https://docs.preppilot.com/auth/capstone",
          estimated_duration: "85 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "Full Stack Project Development",
      description: "Synthesize frontend and backend skills into a comprehensive, production-grade full-stack web application deployed to cloud infrastructure.",
      domain: "System Architecture",
      difficulty_level: "Advanced",
      duration: "4 Weeks",
      display_order: 5,
      modules: [
        {
          title: "Full-Stack Architecture Planning & Monorepo Configuration",
          description: "System architecture design, entity relationship diagrams, API contracts between frontend and backend, monorepo configuration with npm/pnpm workspaces.",
          learning_objectives: [
            "Draft a complete Product Requirements Document (PRD) and architecture blueprint",
            "Define shared TypeScript types and API interfaces between client and server",
            "Configure a clean workspace for concurrent frontend and backend development"
          ],
          content: "Assignment: Create an architecture proposal document with system diagram, database schema, and REST API contract specification.",
          resource_url: "https://docs.preppilot.com/fullstack/architecture",
          estimated_duration: "60 mins",
          display_order: 1
        },
        {
          title: "Connecting React Frontend with Backend REST APIs",
          description: "Axios client setup with request/response interceptors for automatic JWT renewal, TanStack React Query for data fetching, caching, and optimistic UI updates.",
          learning_objectives: [
            "Configure Axios interceptors to intercept 401 errors, refresh tokens, and retry requests transparently",
            "Leverage React Query hooks (useQuery, useMutation) for automatic background data refetching",
            "Implement optimistic UI updates for instant perceived application speed"
          ],
          content: "Coding Exercise: Connect a React dashboard to backend CRUD endpoints with automatic JWT token refresh on expiration.",
          resource_url: "https://tanstack.com/query/latest",
          estimated_duration: "75 mins",
          display_order: 2
        },
        {
          title: "Real-Time Updates with WebSockets & Supabase Realtime",
          description: "Bidirectional real-time communication using Socket.io or Supabase Realtime channels, subscribing to database INSERT/UPDATE events, and live notifications.",
          learning_objectives: [
            "Establish persistent WebSocket connections between React client and Express server",
            "Subscribe to Supabase PostgreSQL table change streams in real-time",
            "Build an interactive live notification bell badge that increments instantly on events"
          ],
          content: "Project Lab: Implement a live real-time candidate assessment scoring feed that broadcasts scores to interviewers without page reloads.",
          resource_url: "https://supabase.com/docs/guides/realtime",
          estimated_duration: "80 mins",
          display_order: 3
        },
        {
          title: "Automated Testing: Unit, Integration & End-to-End Tests",
          description: "Testing pyramid: Unit testing backend business logic with Jest, API integration tests with Supertest, and React component tests with React Testing Library.",
          learning_objectives: [
            "Write isolated unit tests with mock database dependencies",
            "Test HTTP API endpoints including status codes, headers, and response payloads using Supertest",
            "Verify user interactions and form submissions in React components using React Testing Library"
          ],
          content: "Assignment: Write an automated test suite achieving 80% test coverage across authentication and module progress tracking services.",
          resource_url: "https://jestjs.io/docs/getting-started",
          estimated_duration: "75 mins",
          display_order: 4
        },
        {
          title: "Containerization with Docker & Multi-Stage Builds",
          description: "Docker fundamentals, writing efficient Dockerfiles, multi-stage builds to minimize image size, Docker Compose for multi-container orchestration (App, Database, Redis).",
          learning_objectives: [
            "Containerize a Next.js frontend and Express backend using slim Alpine images",
            "Configure Docker Compose to spin up the entire application stack with a single command",
            "Manage persistent volumes and internal network bridges between containers"
          ],
          content: "Exercise: Write a docker-compose.yml file that launches the frontend, backend, and PostgreSQL database with health checks.",
          resource_url: "https://docs.docker.com/get-started/",
          estimated_duration: "70 mins",
          display_order: 5
        },
        {
          title: "Continuous Integration & Deployment (CI/CD) with GitHub Actions",
          description: "Automating testing and deployment pipelines: GitHub Actions workflows, linting, build checks, environment secrets management, and zero-downtime deployment.",
          learning_objectives: [
            "Construct a GitHub Actions YAML workflow that runs linters and test suites on pull requests",
            "Store and inject production secrets securely using GitHub Secrets",
            "Deploy the frontend to Vercel and backend to Railway/Render automatically upon merge to main"
          ],
          content: "Assignment: Set up a functional GitHub Actions CI pipeline that blocks pull requests if automated tests fail.",
          resource_url: "https://docs.github.com/en/actions",
          estimated_duration: "65 mins",
          display_order: 6
        },
        {
          title: "Full Stack Capstone: End-to-End Production Showcase",
          description: "Final project showcase: Deploy, test, profile, and defend a complete production-grade full-stack web application suitable for top-tier software engineering placement interviews.",
          learning_objectives: [
            "Demonstrate a live, public URL with responsive UI, real database persistence, and authentication",
            "Present architecture trade-offs, scalability considerations, and security safeguards to evaluators",
            "Package source code on GitHub with professional README, setup guides, and architectural diagrams"
          ],
          content: "Final Capstone: Present and defend your full-stack web application in a simulated senior engineer code review interview.",
          resource_url: "https://docs.preppilot.com/fullstack/capstone",
          estimated_duration: "90 mins",
          display_order: 7
        }
      ]
    }
  ]
};
