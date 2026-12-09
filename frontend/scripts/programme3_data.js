module.exports = {
  title: "AI and Machine Learning Career Programme",
  description: "A comprehensive applied AI career program preparing engineering students for Machine Learning Engineer, Data Scientist, and Generative AI roles. Master Python, NumPy, Pandas, Scikit-Learn, Deep Learning with PyTorch, Vector Search, and LLM Application Engineering.",
  category: "AI / ML Engineering",
  domain: "AI / ML Engineering",
  difficulty_level: "Intermediate",
  duration: "12 Weeks",
  thumbnail_url: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&auto=format&fit=crop&q=80",
  learning_paths: [
    {
      title: "Python for AI and Machine Learning",
      description: "Core Python programming with focus on data structures, OOP, list comprehensions, functional programming, and memory management for ML workflows.",
      domain: "AI / ML Engineering",
      difficulty_level: "Foundational",
      duration: "4 Weeks",
      display_order: 1,
      modules: [
        {
          title: "Python Fundamentals & Data Structures for AI",
          description: "Python data structures (lists, tuples, dicts, sets), list and dict comprehensions, slicing, unpacking operators (*args, **kwargs), and memory mutability.",
          learning_objectives: [
            "Write concise, idiomatic Python using list and dictionary comprehensions",
            "Select optimal data structures for O(1) key lookups vs ordered sequential access",
            "Manage variable scoping, namespaces, and deep vs shallow object copying"
          ],
          content: "Coding Exercise: Implement a text token frequency analyzer in pure Python using defaultdict and Counter.",
          resource_url: "https://docs.python.org/3/tutorial/",
          estimated_duration: "55 mins",
          display_order: 1
        },
        {
          title: "Object-Oriented Python & Custom Data Types",
          description: "Classes, instances, inheritance, dunder methods (__init__, __repr__, __len__, __getitem__), properties (@property), and encapsulation for ML pipelines.",
          learning_objectives: [
            "Construct modular object-oriented Python classes representing datasets and models",
            "Implement custom iterable classes using __iter__ and __next__ protocols",
            "Leverage magic methods to enable arithmetic operators on custom mathematical classes"
          ],
          content: "Assignment: Implement a custom Vector2D and Vector3D class supporting vector addition, dot product, and Euclidean norm calculation.",
          resource_url: "https://docs.python.org/3/reference/datamodel.html",
          estimated_duration: "65 mins",
          display_order: 2
        },
        {
          title: "File I/O, JSON, CSV & Exception Handling",
          description: "Working with structured data formats (CSV, JSON, XML), context managers (with statement), custom exceptions, and robust error handling in data ingestion.",
          learning_objectives: [
            "Safely read and write large files using context managers to prevent descriptor leaks",
            "Serialize and deserialize nested Python dictionaries with the json module",
            "Author custom exception hierarchies for data validation failures"
          ],
          content: "Exercise: Build a robust data ingestion script that parses corrupt CSV files, logs errors, and outputs clean structured JSON records.",
          resource_url: "https://docs.python.org/3/tutorial/errors.html",
          estimated_duration: "60 mins",
          display_order: 3
        },
        {
          title: "Generators, Iterators & Memory Optimization for Large Datasets",
          description: "Lazy evaluation with generator functions (yield), generator expressions, itertools module, and streaming gigabyte-scale datasets without memory exhaustion.",
          learning_objectives: [
            "Contrast in-memory list evaluation against memory-efficient generator streaming",
            "Chain generator pipelines using itertools (islice, chain, groupby)",
            "Measure and profile memory allocation of Python scripts using tracemalloc"
          ],
          content: "Lab Assignment: Write a generator pipeline that streams a multi-gigabyte server log file and calculates hourly error rates in constant memory.",
          resource_url: "https://docs.python.org/3/howto/functional.html",
          estimated_duration: "65 mins",
          display_order: 4
        },
        {
          title: "Virtual Environments, Package Management & Code Quality",
          description: "Managing Python dependencies with virtual environments (venv, conda), requirements.txt, pyproject.toml, and code formatting/linting with Black, Flake8, and Mypy.",
          learning_objectives: [
            "Isolate project dependencies using lightweight virtual environments",
            "Enforce strict static type checking in Python using Mypy annotations",
            "Configure pre-commit hooks to automate code styling and lint checks"
          ],
          content: "Exercise: Setup a standardized ML project repository with virtual environment, strict Mypy type hints, and automated formatting.",
          resource_url: "https://mypy.readthedocs.io/",
          estimated_duration: "50 mins",
          display_order: 5
        },
        {
          title: "Regular Expressions & Text Preprocessing for NLP",
          description: "Pattern matching with Python's re module, string cleaning, stripping punctuation, stopword filtering, tokenization, and regex for data extraction.",
          learning_objectives: [
            "Formulate regular expressions to extract emails, phone numbers, and URLs from raw text",
            "Perform text normalization: lowercasing, accent removal, and whitespace collapsing",
            "Build a modular text preprocessing pipeline for natural language processing models"
          ],
          content: "Assignment: Create a resume parser utility in Python that extracts candidate email, phone number, and technical skill keywords using Regex.",
          resource_url: "https://docs.python.org/3/library/re.html",
          estimated_duration: "60 mins",
          display_order: 6
        },
        {
          title: "Python Capstone: Algorithmic Data Processing Pipeline",
          description: "Assemble an object-oriented, memory-efficient data processing pipeline that reads, filters, transforms, and validates complex tabular data.",
          learning_objectives: [
            "Integrate OOP design, custom generators, and robust exception handling into a unified package",
            "Verify pipeline throughput and memory consumption with benchmarking utilities",
            "Package and document code according to PEP 8 engineering standards"
          ],
          content: "Final Project: Deliver a complete Python Data Processor module capable of batch processing, anomaly filtering, and statistical reporting.",
          resource_url: "https://peps.python.org/pep-0008/",
          estimated_duration: "80 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "NumPy, Pandas and Data Analysis",
      description: "Master numerical computing with NumPy N-dimensional arrays, data manipulation with Pandas DataFrames, and exploratory data visualization.",
      domain: "AI / ML Engineering",
      difficulty_level: "Intermediate",
      duration: "4 Weeks",
      display_order: 2,
      modules: [
        {
          title: "NumPy Arrays, Vectorization & Dimensional Broadcasting",
          description: "Creating N-dimensional arrays (ndarray), data types, vectorized arithmetic operations, slicing/indexing, boolean masking, and broadcasting rules across different shapes.",
          learning_objectives: [
            "Contrast vectorized NumPy operations against standard Python loops for 50x speedups",
            "Apply broadcasting rules to perform arithmetic across arrays with compatible shapes",
            "Filter and manipulate multidimensional arrays using boolean indexing masks"
          ],
          content: "Coding Exercise: Implement a vectorized distance matrix calculator using NumPy broadcasting without using nested for-loops.",
          resource_url: "https://numpy.org/doc/stable/user/basics.broadcasting.html",
          estimated_duration: "65 mins",
          display_order: 1
        },
        {
          title: "NumPy Linear Algebra, Random Sampling & Statistics",
          description: "Matrix multiplications (np.matmul, @), determinants, inverses, eigenvalues, singular value decomposition (SVD), random sampling distributions, and statistical reductions.",
          learning_objectives: [
            "Compute dot products, matrix inverses, and eigenvalues for dimensionality reduction",
            "Generate random arrays following Normal, Uniform, and Binomial probability distributions",
            "Compute variance, covariance matrices, and standard deviations along specific array axes"
          ],
          content: "Assignment: Calculate the covariance matrix and principal eigenvalues for a 5-feature dataset using pure NumPy linear algebra.",
          resource_url: "https://numpy.org/doc/stable/reference/routines.linalg.html",
          estimated_duration: "70 mins",
          display_order: 2
        },
        {
          title: "Pandas DataFrames, Series & Data Ingestion",
          description: "Core Pandas data structures: Series and DataFrames, reading CSV, JSON, and SQL sources, loc/iloc indexers, column operations, and memory footprint inspection.",
          learning_objectives: [
            "Ingest tabular data from multiple formats (CSV, Excel, Parquet) into Pandas DataFrames",
            "Select rows and columns precisely using label-based (.loc) and positional (.iloc) indexers",
            "Optimize DataFrame memory usage by casting object columns to efficient categorical types"
          ],
          content: "Exercise: Load a 50,000-row student placement dataset and produce summary statistics for GPA, technical test scores, and package offerings.",
          resource_url: "https://pandas.pydata.org/docs/user_guide/10min.html",
          estimated_duration: "60 mins",
          display_order: 3
        },
        {
          title: "Data Cleaning: Missing Values, Outliers & Duplicates",
          description: "Handling missing data (dropna, fillna, interpolation), detecting outliers using IQR and Z-scores, deduplication, string methods (.str), and date-time conversions (.dt).",
          learning_objectives: [
            "Diagnose missing data mechanisms (MCAR, MAR, MNAR) and apply appropriate imputation",
            "Identify and treat numerical outliers using the 1.5 * Interquartile Range (IQR) rule",
            "Parse date-time strings and extract temporal features (day of week, month, quarter)"
          ],
          content: "Practical Lab: Clean a messy campus placement dataset containing missing values, corrupt strings, and duplicate entries.",
          resource_url: "https://pandas.pydata.org/docs/user_guide/missing_data.html",
          estimated_duration: "75 mins",
          display_order: 4
        },
        {
          title: "Data Aggregation, GroupBy & Multi-Table Merging",
          description: "Split-Apply-Combine methodology using .groupby(), aggregation functions (.agg()), pivot tables (.pivot_table()), and joining DataFrames with merge and concat.",
          learning_objectives: [
            "Perform multi-column group-by aggregations calculating mean, median, and counts",
            "Reshape DataFrames using pivot tables and melt operations for reporting",
            "Combine relational tables using inner, left, and outer merges based on primary keys"
          ],
          content: "Assignment: Merge student demographic data with interview assessment scores and build a summary pivot table showing hiring rates by engineering discipline.",
          resource_url: "https://pandas.pydata.org/docs/user_guide/groupby.html",
          estimated_duration: "70 mins",
          display_order: 5
        },
        {
          title: "Exploratory Data Analysis (EDA) & Visualization with Seaborn",
          description: "Univariate and bivariate statistical analysis, distribution plots (histograms, KDE), box plots for category variance, correlation heatmaps, and pair plots using Seaborn and Matplotlib.",
          learning_objectives: [
            "Generate correlation matrices and visualize feature collinearity with Seaborn heatmaps",
            "Detect data skewness and variance across categories using box and violin plots",
            "Synthesize descriptive insights and communicate data stories through publication-ready charts"
          ],
          content: "Visualization Lab: Create an 8-chart exploratory data analysis visual report investigating factors that correlate with placement success.",
          resource_url: "https://seaborn.pydata.org/tutorial.html",
          estimated_duration: "75 mins",
          display_order: 6
        },
        {
          title: "Data Analysis Capstone: Campus Placement Analytics Report",
          description: "Execute an end-to-end data analysis project: data audit, cleaning, hypothesis testing, exploratory visualization, and business recommendations.",
          learning_objectives: [
            "Document the end-to-end data preparation lifecycle with clear analytical justifications",
            "Perform statistical hypothesis testing (t-tests, Chi-square tests) to validate assumptions",
            "Deliver an executive summary report with actionable insights for university placement officers"
          ],
          content: "Final Project: Complete an end-to-end Exploratory Data Analysis notebook on campus recruitment trends with interactive charts and executive findings.",
          resource_url: "https://docs.preppilot.com/ai/eda-capstone",
          estimated_duration: "90 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "Machine Learning Fundamentals",
      description: "Understand classical supervised and unsupervised machine learning algorithms, model evaluation metrics, feature engineering, and Scikit-Learn pipelines.",
      domain: "AI / ML Engineering",
      difficulty_level: "Intermediate",
      duration: "5 Weeks",
      display_order: 3,
      modules: [
        {
          title: "ML Workflow, Problem Formulation & Scikit-Learn Foundations",
          description: "Supervised vs unsupervised learning, regression vs classification, training/validation/test splits, data leakage prevention, and Scikit-Learn Estimator API conventions.",
          learning_objectives: [
            "Formulate real-world engineering questions into supervised or unsupervised ML problems",
            "Split datasets using train_test_split with stratification to preserve target class ratios",
            "Utilize the fit(), transform(), and predict() Estimator API design patterns"
          ],
          content: "Exercise: Build a baseline classification pipeline in Scikit-Learn evaluating training vs testing accuracy to detect overfitting.",
          resource_url: "https://scikit-learn.org/stable/getting_started.html",
          estimated_duration: "60 mins",
          display_order: 1
        },
        {
          title: "Feature Engineering, Scaling & Preprocessing Pipelines",
          description: "Feature transformations: StandardScaler, MinMaxScaler, RobustScaler, OneHotEncoder for nominal variables, OrdinalEncoder, and Scikit-Learn ColumnTransformer.",
          learning_objectives: [
            "Explain why feature scaling is critical for distance-based and gradient descent algorithms",
            "Handle categorical variables without causing dimensional explosion",
            "Assemble ColumnTransformer pipelines that process numerical and categorical features simultaneously"
          ],
          content: "Coding Assignment: Build an end-to-end Scikit-Learn Pipeline that imputes missing data, scales numerical columns, one-hot encodes categories, and feeds into a classifier.",
          resource_url: "https://scikit-learn.org/stable/modules/compose.html",
          estimated_duration: "75 mins",
          display_order: 2
        },
        {
          title: "Linear & Logistic Regression: Theory, Cost Functions & Regularization",
          description: "Ordinary Least Squares, gradient descent optimization, learning rate, sigmoid function for binary classification, log-loss, and L1 (Lasso) vs L2 (Ridge) regularization.",
          learning_objectives: [
            "Derive the Mean Squared Error (MSE) cost function and trace gradient descent updates",
            "Interpret Logistic Regression model coefficients in terms of log-odds ratios",
            "Apply L1 Lasso regularization for automatic feature selection and L2 Ridge for multicollinearity"
          ],
          content: "Exercise: Train a regularized Logistic Regression model to predict student placement probability and analyze top predictive feature weights.",
          resource_url: "https://scikit-learn.org/stable/modules/linear_model.html",
          estimated_duration: "75 mins",
          display_order: 3
        },
        {
          title: "Decision Trees, Random Forests & Ensemble Learning",
          description: "Decision tree splits, Gini impurity, entropy, information gain, tree pruning to prevent overfitting, Bagging principles, and Random Forest ensemble mechanics.",
          learning_objectives: [
            "Calculate Gini impurity and Information Gain for potential feature split thresholds",
            "Explain how Random Forests reduce model variance through bootstrap aggregating and feature subsampling",
            "Extract and visualize feature importance scores from trained Random Forest ensembles"
          ],
          content: "Practical Lab: Train a Random Forest classifier, tune max_depth and n_estimators hyperparameters, and plot the feature importance chart.",
          resource_url: "https://scikit-learn.org/stable/modules/ensemble.html",
          estimated_duration: "75 mins",
          display_order: 4
        },
        {
          title: "Model Evaluation Metrics & K-Fold Cross-Validation",
          description: "Confusion matrix, Precision, Recall, F1-Score, specificity, ROC curve, Area Under Curve (ROC-AUC), K-Fold and Stratified K-Fold cross-validation.",
          learning_objectives: [
            "Select appropriate evaluation metrics for imbalanced datasets (Precision-Recall vs Accuracy)",
            "Interpret ROC curves and calculate ROC-AUC scores for binary classification models",
            "Validate model generalization using 5-fold Stratified Cross-Validation"
          ],
          content: "Assignment: Evaluate 3 competing classifiers on an imbalanced medical diagnosis dataset using Precision, Recall, and ROC-AUC curves.",
          resource_url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
          estimated_duration: "70 mins",
          display_order: 5
        },
        {
          title: "Unsupervised Learning: K-Means Clustering & Dimensionality Reduction (PCA)",
          description: "K-Means algorithm, centroid initialization (k-means++), Elbow method, Silhouette score, and Principal Component Analysis (PCA) for projecting high-dimensional features.",
          learning_objectives: [
            "Implement K-Means clustering and determine optimal cluster count via the Elbow heuristic",
            "Evaluate cluster cohesion and separation using Silhouette coefficients",
            "Reduce 20-dimensional feature spaces to 2 principal components with PCA for 2D visualization"
          ],
          content: "Exercise: Perform unsupervised student cohort segmentation using K-Means and visualize the discovered clusters in 2D using PCA.",
          resource_url: "https://scikit-learn.org/stable/modules/clustering.html",
          estimated_duration: "70 mins",
          display_order: 6
        },
        {
          title: "Machine Learning Capstone: Predictive Placement Engine",
          description: "Synthesize preprocessing, model training, hyperparameter tuning with GridSearchCV, and evaluation into a complete predictive machine learning pipeline.",
          learning_objectives: [
            "Optimize model hyperparameters systematically using GridSearchCV and RandomizedSearchCV",
            "Export the final trained model pipeline using Joblib for production deployment",
            "Present model evaluation metrics, confusion matrix, and feature importances in a technical report"
          ],
          content: "Final Project: Build, tune, and export an end-to-end Predictive Student Placement Classifier achieving over 85% ROC-AUC score.",
          resource_url: "https://scikit-learn.org/stable/modules/grid_search.html",
          estimated_duration: "90 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "Deep Learning Fundamentals",
      description: "Master neural network architecture, backpropagation, activation functions, loss optimization, Convolutional Neural Networks (CNNs), and PyTorch tensors.",
      domain: "AI / ML Engineering",
      difficulty_level: "Advanced",
      duration: "5 Weeks",
      display_order: 4,
      modules: [
        {
          title: "Biological vs Artificial Neurons, Perceptrons & Activation Functions",
          description: "Perceptron model, Multilayer Perceptron (MLP) architecture, forward propagation, dot products, and non-linear activation functions (Sigmoid, Tanh, ReLU, Leaky ReLU, Softmax).",
          learning_objectives: [
            "Explain why non-linear activation functions are required to learn non-linear decision boundaries",
            "Compare ReLU against Sigmoid and address the vanishing gradient problem",
            "Implement a single artificial neuron from scratch in Python calculating forward weighted sums"
          ],
          content: "Coding Exercise: Implement forward propagation for a 2-layer neural network from scratch using pure NumPy matrix multiplications.",
          resource_url: "https://pytorch.org/tutorials/beginner/blitz/neural_networks_tutorial.html",
          estimated_duration: "65 mins",
          display_order: 1
        },
        {
          title: "Loss Functions, Gradient Descent & Backpropagation Calculus",
          description: "Loss functions (Mean Squared Error, Binary Cross-Entropy, Categorical Cross-Entropy), computation graphs, chain rule of calculus, and backpropagation weight updates.",
          learning_objectives: [
            "Derive gradient calculations using the chain rule across multiple hidden layers",
            "Calculate cross-entropy loss for multi-class classification predictions",
            "Contrast Stochastic Gradient Descent (SGD) with Mini-batch and Adam optimizers"
          ],
          content: "Assignment: Implement backpropagation for a 2-layer neural network in NumPy, verifying gradients with numerical gradient checking.",
          resource_url: "https://cs231n.github.io/optimization-2/",
          estimated_duration: "80 mins",
          display_order: 2
        },
        {
          title: "Introduction to PyTorch: Tensors, Autograd & GPU Acceleration",
          description: "PyTorch tensor operations, CPU vs CUDA GPU device mapping, dynamic computational graphs, and automatic differentiation using torch.autograd (requires_grad, backward()).",
          learning_objectives: [
            "Create, reshape, and index multidimensional PyTorch tensors",
            "Move tensors and models seamlessly between CPU and CUDA GPU accelerators",
            "Compute automatic gradients on complex mathematical equations using tensor.backward()"
          ],
          content: "Coding Lab: Implement a polynomial regression model using pure PyTorch tensors and automatic differentiation via torch.autograd.",
          resource_url: "https://pytorch.org/docs/stable/autograd.html",
          estimated_duration: "70 mins",
          display_order: 3
        },
        {
          title: "Building Deep Neural Networks with PyTorch nn.Module & DataLoaders",
          description: "Structuring models using torch.nn.Module, defining layers (nn.Linear), loss functions (nn.CrossEntropyLoss), optimizers (torch.optim.Adam), Dataset and DataLoader batching.",
          learning_objectives: [
            "Subclass torch.nn.Module and define clean forward() pass execution graphs",
            "Batch, shuffle, and load training samples efficiently using PyTorch DataLoader",
            "Write standard PyTorch training and validation epoch loops with loss and accuracy tracking"
          ],
          content: "Project Exercise: Build, train, and evaluate a multi-layer deep neural network classifying handwritten digits on the MNIST dataset.",
          resource_url: "https://pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html",
          estimated_duration: "80 mins",
          display_order: 4
        },
        {
          title: "Convolutional Neural Networks (CNNs) for Computer Vision",
          description: "Image representation, 2D convolution kernels, edge detection filters, stride, padding (valid vs same), Max/Average pooling, and feature map depth.",
          learning_objectives: [
            "Explain translational invariance and parameter sharing benefits in convolutional layers",
            "Calculate output feature map dimensions given kernel size, padding, and stride parameters",
            "Construct a convolutional architecture using Conv2d, BatchNorm2d, ReLU, and MaxPool2d layers"
          ],
          content: "Assignment: Implement a CNN in PyTorch to classify images from the CIFAR-10 dataset achieving over 75% test accuracy.",
          resource_url: "https://cs231n.github.io/convolutional-networks/",
          estimated_duration: "85 mins",
          display_order: 5
        },
        {
          title: "Regularization: Dropout, Batch Normalization & Early Stopping",
          description: "Combatting neural network overfitting: Dropout layers, Batch Normalization for internal covariate shift, weight decay (L2 penalty), and learning rate schedulers.",
          learning_objectives: [
            "Implement Dropout layers to prevent co-adaptation of hidden neuron activations",
            "Accelerate convergence and stabilize training using Batch Normalization",
            "Configure Early Stopping checkpoints that save model weights at the optimal validation loss epoch"
          ],
          content: "Experiment Lab: Benchmark an overfitted deep neural network before and after applying Dropout, Batch Normalization, and Early Stopping.",
          resource_url: "https://pytorch.org/docs/stable/nn.html#normalization-layers",
          estimated_duration: "75 mins",
          display_order: 6
        },
        {
          title: "Deep Learning Capstone: Transfer Learning Computer Vision Classifier",
          description: "Apply pre-trained state-of-the-art vision models (ResNet-18, MobileNetV2), fine-tune final classification heads, and evaluate accuracy on a custom domain dataset.",
          learning_objectives: [
            "Freeze base convolutional weights and fine-tune classifier output layers",
            "Apply data augmentation (random flips, rotations, color jitter) to boost generalization",
            "Export the trained PyTorch model weights (.pth) for production inference"
          ],
          content: "Final Project: Train and deploy a Transfer Learning image classification model in PyTorch achieving top-tier accuracy on a custom dataset.",
          resource_url: "https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html",
          estimated_duration: "90 mins",
          display_order: 7
        }
      ]
    },
    {
      title: "AI Project Development",
      description: "Deploy production AI models: FastAPI inference microservices, Vector embeddings with Pinecone, RAG with Google Gemini LLMs, and monitoring.",
      domain: "AI / ML Engineering",
      difficulty_level: "Advanced",
      duration: "4 Weeks",
      display_order: 5,
      modules: [
        {
          title: "Model Serialization, TorchScript & ONNX Exporting",
          description: "Exporting trained Scikit-Learn and PyTorch models for production deployment: Pickle, Joblib, TorchScript tracing, and Open Neural Network Exchange (ONNX) format.",
          learning_objectives: [
            "Serialize Scikit-Learn pipelines using Joblib with compression",
            "Convert dynamic PyTorch models into optimized static TorchScript graphs",
            "Benchmark inference latency between standard Python runtime vs optimized ONNX runtime"
          ],
          content: "Exercise: Export a PyTorch neural network to ONNX format and benchmark latency reduction using the ONNX Runtime engine.",
          resource_url: "https://onnxruntime.ai/",
          estimated_duration: "60 mins",
          display_order: 1
        },
        {
          title: "High-Performance AI Inference APIs with FastAPI",
          description: "Building production prediction APIs using FastAPI: asynchronous request handling, Pydantic input schemas, loading model weights at application startup, and healthchecks.",
          learning_objectives: [
            "Build asynchronous prediction endpoints accepting JSON feature payloads",
            "Validate incoming inference requests using strict Pydantic BaseModel schemas",
            "Load heavy model weights into memory once during application startup lifecycle"
          ],
          content: "Project Assignment: Build a complete FastAPI microservice that exposes a /predict endpoint for real-time model inference with Swagger documentation.",
          resource_url: "https://fastapi.tiangolo.com/",
          estimated_duration: "75 mins",
          display_order: 2
        },
        {
          title: "Vector Embeddings & Semantic Search with Pinecone",
          description: "Understanding text embeddings (768/1536-dimensional vectors), cosine similarity, approximate nearest neighbor (ANN) search, and deploying Pinecone vector databases.",
          learning_objectives: [
            "Generate semantic vector embeddings using state-of-the-art embedding models",
            "Create and configure a serverless Pinecone vector index with cosine similarity metric",
            "Execute top-k nearest neighbor vector queries with metadata filtering"
          ],
          content: "Coding Lab: Build a semantic resume search engine that indexes candidate resumes in Pinecone and queries them by natural language job descriptions.",
          resource_url: "https://docs.pinecone.io/guides/get-started/overview",
          estimated_duration: "80 mins",
          display_order: 3
        },
        {
          title: "Retrieval-Augmented Generation (RAG) with Google Gemini",
          description: "RAG architecture: Document chunking strategies, vector database retrieval, prompt engineering, context window injection, and grounded answer generation with Gemini 2.5.",
          learning_objectives: [
            "Chunk technical documents with optimal token lengths and overlap to preserve semantic context",
            "Retrieve top-k relevant context chunks from vector database and inject into LLM system prompts",
            "Generate hallucination-free, factual answers grounded strictly in retrieved context documents"
          ],
          content: "Practical Project: Implement a complete RAG question-answering assistant using Google Gemini API and Pinecone vector retrieval.",
          resource_url: "https://ai.google.dev/gemini-api/docs",
          estimated_duration: "85 mins",
          display_order: 4
        },
        {
          title: "Model Monitoring, Drift Detection & Evaluation Metrics",
          description: "Monitoring production AI systems: data distribution drift (Kolmogorov-Smirnov test), concept drift, tracking inference latency, and evaluating LLM answer quality.",
          learning_objectives: [
            "Detect statistical covariate shift between training data and incoming live inference requests",
            "Monitor API request volume, 95th percentile latency, and error rates",
            "Evaluate RAG responses using faithfulness and answer relevance evaluation frameworks"
          ],
          content: "Exercise: Implement a drift detection utility in Python that compares test distributions against baseline training distributions.",
          resource_url: "https://docs.preppilot.com/ai/monitoring",
          estimated_duration: "65 mins",
          display_order: 5
        },
        {
          title: "Containerizing AI Microservices with Docker",
          description: "Packaging machine learning inference services with Docker: minimizing image sizes, caching pip wheels, managing environment variables, and Docker Compose testing.",
          learning_objectives: [
            "Write multi-stage Dockerfiles that keep final deployment image size under 500MB",
            "Configure CPU threading and worker concurrency for optimal FastAPI throughput",
            "Test containerized AI services locally using Docker Compose before cloud deployment"
          ],
          content: "Assignment: Dockerize a FastAPI and PyTorch inference service, verify its healthcheck endpoint, and test container startup time.",
          resource_url: "https://docs.docker.com/language/python/",
          estimated_duration: "70 mins",
          display_order: 6
        },
        {
          title: "AI Project Capstone: Production Generative AI Assistant",
          description: "Final capstone: Build, containerize, and deploy a full-scale Generative AI Assistant featuring vector search, Gemini reasoning, and interactive web interface.",
          learning_objectives: [
            "Deliver an end-to-end deployed AI solution featuring retrieval, LLM generation, and streaming responses",
            "Document architecture, vector index schema, and API contracts in a professional portfolio README",
            "Defend engineering trade-offs regarding chunk size, embedding dimensions, and temperature settings"
          ],
          content: "Final Capstone Project: Deploy a live, production-grade AI Placement Assistant with RAG vector search, FastAPI backend, and web interface.",
          resource_url: "https://docs.preppilot.com/ai/capstone",
          estimated_duration: "90 mins",
          display_order: 7
        }
      ]
    }
  ]
};
