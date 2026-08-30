/**
 * Comprehensive Computer Science Question Bank for Online Quiz System
 * Categories: Java, Python, DBMS, Operating Systems, Computer Networks, Data Structures, DevOps, Web Development
 */

const DEFAULT_QUESTIONS = [
  // ==================== TOPIC 1: Java Programming ====================
  {
    id: 1,
    question: "Which of the following is NOT a feature of the Java programming language?",
    options: [
      "Platform Independence (Bytecode)",
      "Automatic Garbage Collection",
      "Explicit Pointer Arithmetic",
      "Object-Oriented Architecture"
    ],
    correctAnswer: 2,
    explanation: "Java does not support explicit pointer arithmetic to prevent direct memory manipulation and enhance security.",
    category: "Java",
    difficulty: "Easy"
  },
  {
    id: 2,
    question: "What is the size of an `int` primitive data type in Java?",
    options: [
      "16 bits (2 bytes)",
      "32 bits (4 bytes)",
      "64 bits (8 bytes)",
      "Depends on the underlying operating system"
    ],
    correctAnswer: 1,
    explanation: "In Java, an `int` is strictly guaranteed to be 32 bits (4 bytes) signed two's complement integer on all platforms.",
    category: "Java",
    difficulty: "Easy"
  },
  {
    id: 3,
    question: "Which collection class in Java implements a dynamic array and allows random access in O(1) time?",
    options: [
      "LinkedList",
      "ArrayList",
      "TreeSet",
      "PriorityQueue"
    ],
    correctAnswer: 1,
    explanation: "ArrayList wraps a dynamic array offering fast index-based random lookups in O(1) constant time.",
    category: "Java",
    difficulty: "Medium"
  },
  {
    id: 4,
    question: "What happens when an exception is thrown in a `try` block that has a matching `catch` and a `finally` block?",
    options: [
      "The `finally` block is executed only if no exception occurred",
      "The `finally` block is executed regardless of whether an exception is caught or unhandled",
      "The program terminates before entering `finally`",
      "The `catch` block executes after the `finally` block"
    ],
    correctAnswer: 1,
    explanation: "The `finally` block is always executed after `try`/`catch`, ensuring resource cleanup (except in System.exit).",
    category: "Java",
    difficulty: "Medium"
  },

  // ==================== TOPIC 2: Python Programming ====================
  {
    id: 5,
    question: "In Python, which of the following data types is IMMUTABLE?",
    options: [
      "List",
      "Dictionary",
      "Tuple",
      "Set"
    ],
    correctAnswer: 2,
    explanation: "Tuples in Python are immutable; once created, their elements cannot be modified, added, or removed.",
    category: "Python",
    difficulty: "Easy"
  },
  {
    id: 6,
    question: "What will `print(type([x for x in range(5)]))` output in Python 3?",
    options: [
      "<class 'generator'>",
      "<class 'list'>",
      "<class 'tuple'>",
      "<class 'range'>"
    ],
    correctAnswer: 1,
    explanation: "Square brackets `[...]` denote a list comprehension, which constructs and returns a Python `<class 'list'>`.",
    category: "Python",
    difficulty: "Easy"
  },
  {
    id: 7,
    question: "What is the purpose of Python's Global Interpreter Lock (GIL)?",
    options: [
      "To accelerate mathematical matrix operations",
      "To prevent multiple native threads from executing Python bytecodes at the same time in CPython",
      "To lock the computer screen during runtime",
      "To prevent unauthorized file downloads"
    ],
    correctAnswer: 1,
    explanation: "The CPython GIL is a mutex that protects access to Python objects, preventing multiple threads from executing Python bytecodes simultaneously.",
    category: "Python",
    difficulty: "Hard"
  },
  {
    id: 8,
    question: "Which Python keyword is used to create an anonymous inline function?",
    options: [
      "def",
      "lambda",
      "inline",
      "anonymous"
    ],
    correctAnswer: 1,
    explanation: "`lambda` is used to define small anonymous inline functions, e.g., `lambda x: x * 2`.",
    category: "Python",
    difficulty: "Easy"
  },

  // ==================== TOPIC 3: Database Management Systems (DBMS) ====================
  {
    id: 9,
    question: "What does ACID stand for in Database Management Systems (DBMS)?",
    options: [
      "Atomicity, Consistency, Isolation, Durability",
      "Automated, Concurrent, Indexed, Distributed",
      "Access, Control, Integrity, Data",
      "Array, Collection, Iteration, Deletion"
    ],
    correctAnswer: 0,
    explanation: "ACID represents the four key properties of database transactions ensuring reliable data operations.",
    category: "DBMS",
    difficulty: "Easy"
  },
  {
    id: 10,
    question: "Which SQL clause is used to filter aggregated groups created by the GROUP BY clause?",
    options: [
      "WHERE",
      "HAVING",
      "ORDER BY",
      "LIMIT"
    ],
    correctAnswer: 1,
    explanation: "HAVING filters groups created by GROUP BY, while WHERE filters individual records before grouping.",
    category: "DBMS",
    difficulty: "Medium"
  },
  {
    id: 11,
    question: "What is the primary objective of Database Normalization (1NF, 2NF, 3NF, BCNF)?",
    options: [
      "To increase duplicate data across tables",
      "To eliminate data redundancy and prevent insertion, update, and deletion anomalies",
      "To compress images inside relational columns",
      "To replace SQL with NoSQL syntax"
    ],
    correctAnswer: 1,
    explanation: "Normalization systematically reduces data redundancy and prevents database anomalies.",
    category: "DBMS",
    difficulty: "Medium"
  },
  {
    id: 12,
    question: "Which database index structure is balanced and optimized for disk block retrieval and range scans?",
    options: [
      "Hash Table Index",
      "B+ Tree Index",
      "Linear Search Index",
      "Linked List Index"
    ],
    correctAnswer: 1,
    explanation: "B+ Trees maintain sorted key pointers with high fan-out, minimizing disk I/O operations for search and range scans.",
    category: "DBMS",
    difficulty: "Hard"
  },

  // ==================== TOPIC 4: Operating Systems (OS) ====================
  {
    id: 13,
    question: "Which of the following is NOT one of the four necessary Coffman conditions for Deadlock?",
    options: [
      "Mutual Exclusion",
      "Hold and Wait",
      "Preemptive CPU Scheduling",
      "Circular Wait"
    ],
    correctAnswer: 2,
    explanation: "The four Coffman conditions are Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait. Preemption breaks deadlocks.",
    category: "Operating Systems",
    difficulty: "Hard"
  },
  {
    id: 14,
    question: "What is Virtual Memory in modern Operating Systems?",
    options: [
      "Memory located inside the GPU",
      "An illusion of a large address space using a combination of RAM and secondary storage (swap)",
      "Temporary cache inside CPU registers",
      "Memory allocated for VR applications"
    ],
    correctAnswer: 1,
    explanation: "Virtual Memory decouples program memory addresses from physical RAM, allowing systems to run programs larger than physical memory.",
    category: "Operating Systems",
    difficulty: "Medium"
  },
  {
    id: 15,
    question: "What is Thrashing in an Operating System?",
    options: [
      "When the CPU temperature exceeds limits",
      "A state where the system spends more time swapping pages between RAM and disk than executing user processes",
      "When hard drives are formatted simultaneously",
      "A fast sorting algorithm used by the kernel"
    ],
    correctAnswer: 1,
    explanation: "Thrashing occurs when high page fault frequency causes the OS to be overwhelmed by page swapping I/O.",
    category: "Operating Systems",
    difficulty: "Medium"
  },
  {
    id: 16,
    question: "What is the key difference between a Process and a Thread?",
    options: [
      "Processes share memory, while threads have isolated address spaces",
      "A process has its own isolated address space; threads within the same process share code, data, and resources",
      "Threads cannot run concurrently",
      "A process cannot contain multiple threads"
    ],
    correctAnswer: 1,
    explanation: "Processes are independent execution units with dedicated memory; threads are lightweight execution units within a process sharing memory.",
    category: "Operating Systems",
    difficulty: "Easy"
  },

  // ==================== TOPIC 5: Computer Networks (CN) ====================
  {
    id: 17,
    question: "Which OSI reference model layer manages end-to-end communication, flow control, and error recovery?",
    options: [
      "Network Layer (Layer 3)",
      "Transport Layer (Layer 4)",
      "Data Link Layer (Layer 2)",
      "Session Layer (Layer 5)"
    ],
    correctAnswer: 1,
    explanation: "Layer 4 (Transport Layer, e.g. TCP/UDP) provides transparent, reliable data transfer and flow control between end systems.",
    category: "Computer Networks",
    difficulty: "Easy"
  },
  {
    id: 18,
    question: "What are the 3 control flags sent in order during a TCP Three-Way Handshake connection setup?",
    options: [
      "SYN -> SYN-ACK -> ACK",
      "PING -> PONG -> OK",
      "HELLO -> AUTH -> ACK",
      "FIN -> ACK -> FIN-ACK"
    ],
    correctAnswer: 0,
    explanation: "TCP establishes connection using Synchronize (SYN), Synchronize-Acknowledge (SYN-ACK), and Acknowledge (ACK).",
    category: "Computer Networks",
    difficulty: "Medium"
  },
  {
    id: 19,
    question: "What is the standard port number for HTTPS (Secure Hypertext Transfer Protocol)?",
    options: [
      "Port 80",
      "Port 22",
      "Port 443",
      "Port 8080"
    ],
    correctAnswer: 2,
    explanation: "Port 443 is the standard port for TLS/SSL encrypted HTTPS web communications.",
    category: "Computer Networks",
    difficulty: "Easy"
  },
  {
    id: 20,
    question: "Which protocol resolves domain names (e.g. `www.google.com`) into numerical IP addresses?",
    options: [
      "DHCP",
      "DNS",
      "ARP",
      "ICMP"
    ],
    correctAnswer: 1,
    explanation: "Domain Name System (DNS) maps human-readable hostname strings into computer-routable IP addresses.",
    category: "Computer Networks",
    difficulty: "Easy"
  },

  // ==================== TOPIC 6: Data Structures & Algorithms (DSA) ====================
  {
    id: 21,
    question: "What is the average time complexity to search an item in a balanced Binary Search Tree (BST) of size N?",
    options: [
      "O(1)",
      "O(log N)",
      "O(N)",
      "O(N log N)"
    ],
    correctAnswer: 1,
    explanation: "In a balanced BST (like AVL or Red-Black Tree), search operations halve the search space at each level, achieving O(log N).",
    category: "Data Structures",
    difficulty: "Easy"
  },
  {
    id: 22,
    question: "Which data structure operates on a Last-In, First-Out (LIFO) order?",
    options: [
      "Queue",
      "Stack",
      "Binary Heap",
      "Hash Map"
    ],
    correctAnswer: 1,
    explanation: "A Stack pushes and pops items from the top, strictly enforcing LIFO ordering.",
    category: "Data Structures",
    difficulty: "Easy"
  },
  {
    id: 23,
    question: "What is the worst-case time complexity of QuickSort when an unbalanced pivot is chosen repeatedly?",
    options: [
      "O(N)",
      "O(N log N)",
      "O(N^2)",
      "O(2^N)"
    ],
    correctAnswer: 2,
    explanation: "When partitions are maximally unbalanced (e.g. picking minimum/maximum in sorted array), QuickSort degrades to O(N^2).",
    category: "Data Structures",
    difficulty: "Medium"
  },
  {
    id: 24,
    question: "Which tree traversal algorithm on a Binary Search Tree produces values in ascending sorted order?",
    options: [
      "Pre-order Traversal",
      "In-order Traversal",
      "Post-order Traversal",
      "Level-order Traversal"
    ],
    correctAnswer: 1,
    explanation: "In-order traversal (Left subtree -> Root node -> Right subtree) visits nodes of a BST in strictly sorted ascending order.",
    category: "Data Structures",
    difficulty: "Medium"
  },

  // ==================== TOPIC 7: DevOps & CI/CD ====================
  {
    id: 25,
    question: "What is the primary role of Jenkins in a modern software engineering pipeline?",
    options: [
      "Continuous Integration and Continuous Delivery (CI/CD) Automation",
      "Managing Relational Databases",
      "Graphic Design and Wireframing",
      "Static Web Server Hosting"
    ],
    correctAnswer: 0,
    explanation: "Jenkins automates building, testing, linting, packaging, and deploying software projects across platforms.",
    category: "DevOps",
    difficulty: "Easy"
  },
  {
    id: 26,
    question: "Which file defines a Declarative Pipeline workflow in Jenkins source control?",
    options: [
      "Dockerfile",
      "Jenkinsfile",
      "docker-compose.yml",
      "package.json"
    ],
    correctAnswer: 1,
    explanation: "A `Jenkinsfile` stored in the root of a Git repository defines the declarative build, test, and release stages.",
    category: "DevOps",
    difficulty: "Easy"
  },
  {
    id: 27,
    question: "Which Git command creates a new feature branch and immediately switches the workspace to it?",
    options: [
      "git branch -c <name>",
      "git checkout -b <name>",
      "git merge --new <name>",
      "git push <name>"
    ],
    correctAnswer: 1,
    explanation: "`git checkout -b <name>` (or `git switch -c <name>`) creates and checks out the new branch in a single command.",
    category: "DevOps",
    difficulty: "Easy"
  },
  {
    id: 28,
    question: "In Docker, what is the purpose of the `EXPOSE` instruction in a Dockerfile?",
    options: [
      "It publishes the port directly to the host network interface",
      "It documents which network port the application container listens on at runtime",
      "It exposes secret environment passwords to the build log",
      "It restricts network access to localhost only"
    ],
    correctAnswer: 1,
    explanation: "`EXPOSE` functions as documentation between the author and operator, indicating which ports the container intends to use.",
    category: "DevOps",
    difficulty: "Medium"
  },

  // ==================== TOPIC 8: Web Development & JavaScript ====================
  {
    id: 29,
    question: "In JavaScript, what does `typeof NaN` evaluate to?",
    options: [
      "\"undefined\"",
      "\"null\"",
      "\"number\"",
      "\"NaN\""
    ],
    correctAnswer: 2,
    explanation: "In JavaScript, NaN (Not-a-Number) is a special numeric value conforming to IEEE 754 floating-point standards.",
    category: "Web Development",
    difficulty: "Medium"
  },
  {
    id: 30,
    question: "What is a Closure in JavaScript?",
    options: [
      "A function bundled with references to its surrounding lexical state (environment)",
      "A function that automatically closes the browser window",
      "A syntax error caused by missing parenthesis",
      "A technique to delete objects from memory"
    ],
    correctAnswer: 0,
    explanation: "A closure allows an inner function to retain access to outer function scope even after the outer function has completed execution.",
    category: "Web Development",
    difficulty: "Medium"
  },
  {
    id: 31,
    question: "Which HTTP status code signifies that a POST request successfully created a new resource on the server?",
    options: [
      "200 OK",
      "201 Created",
      "204 No Content",
      "304 Not Modified"
    ],
    correctAnswer: 1,
    explanation: "HTTP 201 Created indicates the request succeeded and resulted in the creation of one or more new resources.",
    category: "Web Development",
    difficulty: "Easy"
  },
  {
    id: 32,
    question: "How does the JavaScript Event Loop handle asynchronous callbacks (like setTimeout or fetch)?",
    options: [
      "It halts the browser rendering until callbacks finish",
      "It pushes completed callbacks from the Task Queue onto the Call Stack when the Call Stack becomes empty",
      "It creates a new OS thread for every callback function",
      "It executes asynchronous code synchronously in reverse order"
    ],
    correctAnswer: 1,
    explanation: "The Event Loop continuously checks if the Call Stack is clear; when clear, it pulls ready callbacks from the Task/Microtask Queue.",
    category: "Web Development",
    difficulty: "Hard"
  }
];

// Pre-configured Quiz Catalog
const DEFAULT_QUIZZES = [
  {
    id: "quiz-all",
    title: "Comprehensive Computer Science Exam",
    category: "All",
    difficulty: "Medium",
    durationMinutes: 20,
    questionCount: 15,
    isActive: true,
    description: "Multi-subject comprehensive exam covering Java, Python, DBMS, OS, Networks, DSA, DevOps, and Web."
  },
  {
    id: "quiz-java",
    title: "Java Programming Fundamentals",
    category: "Java",
    difficulty: "Easy",
    durationMinutes: 5,
    questionCount: 4,
    isActive: true,
    description: "Test your core Java knowledge: OOP, Exception handling, Collections framework, and Bytecode."
  },
  {
    id: "quiz-python",
    title: "Python Core & Advanced Concepts",
    category: "Python",
    difficulty: "Medium",
    durationMinutes: 5,
    questionCount: 4,
    isActive: true,
    description: "Explore Python data structures, comprehensions, GIL, lambdas, and dynamic typing."
  },
  {
    id: "quiz-dbms",
    title: "Database Management Systems (DBMS)",
    category: "DBMS",
    difficulty: "Medium",
    durationMinutes: 5,
    questionCount: 4,
    isActive: true,
    description: "Master ACID properties, SQL group queries, 1NF-BCNF Normalization, and B+ Tree indexes."
  },
  {
    id: "quiz-os",
    title: "Operating Systems Architecture",
    category: "Operating Systems",
    difficulty: "Hard",
    durationMinutes: 5,
    questionCount: 4,
    isActive: true,
    description: "Deep dive into Deadlocks, Virtual Memory, Thrashing, and Process/Thread concurrency."
  },
  {
    id: "quiz-networks",
    title: "Computer Networks & Protocols",
    category: "Computer Networks",
    difficulty: "Easy",
    durationMinutes: 5,
    questionCount: 4,
    isActive: true,
    description: "Validate knowledge of OSI Layers, TCP Handshake, DNS resolution, and HTTPS ports."
  },
  {
    id: "quiz-dsa",
    title: "Data Structures & Algorithms",
    category: "Data Structures",
    difficulty: "Medium",
    durationMinutes: 5,
    questionCount: 4,
    isActive: true,
    description: "Time complexities, BST traversals, Stack LIFO mechanics, and QuickSort partitioning."
  },
  {
    id: "quiz-devops",
    title: "DevOps, CI/CD & Cloud Automation",
    category: "DevOps",
    difficulty: "Easy",
    durationMinutes: 5,
    questionCount: 4,
    isActive: true,
    description: "Jenkins automation, Declarative Pipelines, Dockerfiles, and Git branching strategies."
  },
  {
    id: "quiz-web",
    title: "Modern Web & JavaScript Engine",
    category: "Web Development",
    difficulty: "Medium",
    durationMinutes: 5,
    questionCount: 4,
    isActive: true,
    description: "Closures, Event Loop mechanics, HTTP REST status codes, and asynchronous operations."
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { DEFAULT_QUESTIONS, DEFAULT_QUIZZES };
}
