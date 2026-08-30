/**
 * Comprehensive Computer Science Question Bank for Online Quiz System
 * 30+ Questions across multiple core CS disciplines
 */
const DEFAULT_QUESTIONS = [
  // ==================== TOPIC 1: DevOps & CI/CD ====================
  {
    id: 1,
    question: "What is the primary role of Jenkins in a DevOps CI/CD pipeline?",
    options: [
      "Continuous Integration & Continuous Delivery Automation",
      "Relational Database Management",
      "Video Streaming Service",
      "Static Web Hosting"
    ],
    correctAnswer: 0,
    explanation: "Jenkins is an open-source automation server used to automate build, test, and deployment pipelines.",
    category: "DevOps",
    difficulty: "Easy"
  },
  {
    id: 2,
    question: "Which file defines a declarative pipeline workflow in Jenkins?",
    options: [
      "Dockerfile",
      "Jenkinsfile",
      "docker-compose.yml",
      "package.json"
    ],
    correctAnswer: 1,
    explanation: "A Jenkinsfile is a text file that contains the definition of a Jenkins Pipeline and is checked into source control.",
    category: "DevOps",
    difficulty: "Easy"
  },
  {
    id: 3,
    question: "Which Git command is used to create and immediately switch to a new branch?",
    options: [
      "git branch -c <name>",
      "git checkout -b <name>",
      "git switch -new <name>",
      "git merge <name>"
    ],
    correctAnswer: 1,
    explanation: "`git checkout -b <branch-name>` creates a new branch and checks it out in one step.",
    category: "DevOps",
    difficulty: "Easy"
  },
  {
    id: 4,
    question: "In Docker, what is the purpose of the `EXPOSE` instruction in a Dockerfile?",
    options: [
      "It publishes the port to the host system automatically",
      "It documents which port the container application listens on at runtime",
      "It encrypts all network traffic",
      "It stops the container if traffic exceeds limits"
    ],
    correctAnswer: 1,
    explanation: "The EXPOSE instruction informs Docker that the container listens on specified network ports at runtime.",
    category: "DevOps",
    difficulty: "Medium"
  },
  {
    id: 5,
    question: "What is the key difference between Continuous Delivery and Continuous Deployment?",
    options: [
      "Continuous Delivery requires manual approval before release to production, while Deployment deploys automatically",
      "Continuous Deployment only runs tests once a month",
      "Continuous Delivery does not use automated testing",
      "There is no difference between them"
    ],
    correctAnswer: 0,
    explanation: "Continuous Delivery ensures code is always in a deployable state with manual production gate, while Continuous Deployment automatically deploys passing builds straight to production.",
    category: "DevOps",
    difficulty: "Medium"
  },
  {
    id: 6,
    question: "In Kubernetes, what is the smallest deployable computing unit?",
    options: [
      "Node",
      "Cluster",
      "Pod",
      "ReplicaSet"
    ],
    correctAnswer: 2,
    explanation: "A Pod is the smallest execution unit in Kubernetes, encapsulating one or more tightly coupled containers.",
    category: "DevOps",
    difficulty: "Medium"
  },

  // ==================== TOPIC 2: Database Management Systems (DBMS) ====================
  {
    id: 7,
    question: "What does ACID stand for in Database Management Systems (DBMS)?",
    options: [
      "Atomicity, Consistency, Isolation, Durability",
      "Automated, Concurrent, Indexed, Distributed",
      "Access, Control, Integrity, Data",
      "Array, Collection, Iteration, Deletion"
    ],
    correctAnswer: 0,
    explanation: "ACID represents the four key properties of database transactions ensuring data validity.",
    category: "DBMS",
    difficulty: "Easy"
  },
  {
    id: 8,
    question: "Which SQL clause is used to filter rows returned by a GROUP BY clause?",
    options: [
      "WHERE",
      "HAVING",
      "ORDER BY",
      "FILTER"
    ],
    correctAnswer: 1,
    explanation: "HAVING filters groups created by the GROUP BY clause, whereas WHERE filters individual rows before grouping.",
    category: "DBMS",
    difficulty: "Medium"
  },
  {
    id: 9,
    question: "What is the main goal of database normalization (1NF, 2NF, 3NF, BCNF)?",
    options: [
      "To increase data redundancy and storage usage",
      "To eliminate data redundancy and prevent update/insertion/deletion anomalies",
      "To encrypt all database tables",
      "To convert SQL queries into machine code"
    ],
    correctAnswer: 1,
    explanation: "Normalization organizes database tables to minimize redundancy and eliminate insertion, update, and deletion anomalies.",
    category: "DBMS",
    difficulty: "Medium"
  },
  {
    id: 10,
    question: "Which type of database index is structured as a balanced search tree optimized for disk block reads?",
    options: [
      "Hash Index",
      "B+ Tree Index",
      "Linear Index",
      "Bitmap Index"
    ],
    correctAnswer: 1,
    explanation: "B+ Tree indexes store keys in sorted order with high fan-out, making range scans and point lookups highly efficient for disk I/O.",
    category: "DBMS",
    difficulty: "Hard"
  },
  {
    id: 11,
    question: "What is a Foreign Key in a relational database?",
    options: [
      "A key that uniquely identifies each row in its own table",
      "A column or field that refers to the Primary Key of another table, enforcing referential integrity",
      "A password used to connect to a foreign database server",
      "A temporary key stored in browser cache"
    ],
    correctAnswer: 1,
    explanation: "A Foreign Key creates a relationship between two tables by pointing to the Primary Key in the referenced table.",
    category: "DBMS",
    difficulty: "Easy"
  },

  // ==================== TOPIC 3: Operating Systems (OS) ====================
  {
    id: 12,
    question: "What four conditions must hold simultaneously for a Deadlock to occur in an Operating System?",
    options: [
      "Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait",
      "Paging, Segmentation, Swapping, Thrashing",
      "Execution, Waiting, Ready, Terminated",
      "Read, Write, Execute, Append"
    ],
    correctAnswer: 0,
    explanation: "Coffman's conditions: Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait are required for deadlocks.",
    category: "Operating Systems",
    difficulty: "Hard"
  },
  {
    id: 13,
    question: "What is Virtual Memory in Operating Systems?",
    options: [
      "Memory stored exclusively in CPU registers",
      "A storage allocation scheme where secondary memory can be addressed as though it were part of main memory",
      "RAM that is emulated inside a virtual reality headset",
      "Cache memory used by the graphics card"
    ],
    correctAnswer: 1,
    explanation: "Virtual memory maps virtual addresses used by programs to physical memory (RAM) and swap disk space.",
    category: "Operating Systems",
    difficulty: "Medium"
  },
  {
    id: 14,
    question: "What is the purpose of the CPU Scheduler (Short-Term Scheduler)?",
    options: [
      "To power off CPU cores when idle",
      "To select which ready process in memory gets CPU time next",
      "To compile C++ code into machine instructions",
      "To allocate IP addresses to network cards"
    ],
    correctAnswer: 1,
    explanation: "The short-term scheduler selects from among the processes that are ready to execute and allocates the CPU to one of them.",
    category: "Operating Systems",
    difficulty: "Easy"
  },
  {
    id: 15,
    question: "What phenomenon occurs when excessive paging causes the OS to spend more time swapping pages than executing instructions?",
    options: [
      "Deadlock",
      "Thrashing",
      "Starvation",
      "Context Switching"
    ],
    correctAnswer: 1,
    explanation: "Thrashing occurs when high page fault frequency forces the OS to spend almost all its time swapping pages in and out of disk.",
    category: "Operating Systems",
    difficulty: "Medium"
  },
  {
    id: 16,
    question: "What is the primary difference between a Process and a Thread?",
    options: [
      "Processes share the same address space, while threads do not",
      "A process has its own dedicated memory space, while threads of the same process share memory and resources",
      "Threads cannot run concurrently",
      "Processes cannot execute instructions"
    ],
    correctAnswer: 1,
    explanation: "Processes are independent execution units with isolated memory, whereas threads are lightweight execution units sharing the parent process's memory space.",
    category: "Operating Systems",
    difficulty: "Easy"
  },

  // ==================== TOPIC 4: Computer Networks (CN) ====================
  {
    id: 17,
    question: "Which layer of the OSI model is responsible for reliable end-to-end data delivery, flow control, and error correction?",
    options: [
      "Physical Layer (Layer 1)",
      "Network Layer (Layer 3)",
      "Transport Layer (Layer 4)",
      "Application Layer (Layer 7)"
    ],
    correctAnswer: 2,
    explanation: "The Transport Layer (TCP/UDP) handles end-to-end communication, segmentation, flow control, and error recovery.",
    category: "Computer Networks",
    difficulty: "Easy"
  },
  {
    id: 18,
    question: "What are the three packets exchanged during a TCP Three-Way Handshake connection establishment?",
    options: [
      "SYN, SYN-ACK, ACK",
      "PING, PONG, ACK",
      "HELO, AUTH, OK",
      "GET, POST, 200 OK"
    ],
    correctAnswer: 0,
    explanation: "TCP connects via SYN (synchronize) -> SYN-ACK (synchronize-acknowledge) -> ACK (acknowledge).",
    category: "Computer Networks",
    difficulty: "Medium"
  },
  {
    id: 19,
    question: "What protocol translates human-readable domain names (e.g. www.google.com) into numerical IP addresses?",
    options: [
      "DHCP",
      "DNS (Domain Name System)",
      "ARP (Address Resolution Protocol)",
      "BGP (Border Gateway Protocol)"
    ],
    correctAnswer: 1,
    explanation: "DNS acts as the phonebook of the internet, resolving domain names to IP addresses.",
    category: "Computer Networks",
    difficulty: "Easy"
  },
  {
    id: 20,
    question: "What is the default port number used for HTTPS (HTTP Secure) traffic?",
    options: [
      "Port 80",
      "Port 22",
      "Port 443",
      "Port 8080"
    ],
    correctAnswer: 2,
    explanation: "Port 443 is standard for HTTPS (encrypted via TLS/SSL), while Port 80 is for unencrypted HTTP.",
    category: "Computer Networks",
    difficulty: "Easy"
  },
  {
    id: 21,
    question: "Which protocol is connectionless and does not guarantee packet delivery or order?",
    options: [
      "TCP",
      "UDP (User Datagram Protocol)",
      "BGP",
      "SSH"
    ],
    correctAnswer: 1,
    explanation: "UDP is connectionless and prioritizes low latency (used for video streaming, gaming, VoIP) without retransmission overhead.",
    category: "Computer Networks",
    difficulty: "Easy"
  },

  // ==================== TOPIC 5: Data Structures & Algorithms (DSA) ====================
  {
    id: 22,
    question: "What is the average time complexity of Binary Search on a sorted array of size N?",
    options: [
      "O(1)",
      "O(log N)",
      "O(N)",
      "O(N log N)"
    ],
    correctAnswer: 1,
    explanation: "Binary search cuts the search space in half with each iteration, giving O(log N) logarithmic time complexity.",
    category: "Data Structures",
    difficulty: "Easy"
  },
  {
    id: 23,
    question: "Which data structure follows the LIFO (Last In, First Out) principle?",
    options: [
      "Queue",
      "Stack",
      "Linked List",
      "Heap"
    ],
    correctAnswer: 1,
    explanation: "A Stack inserts and removes items from the top, following Last In, First Out (LIFO).",
    category: "Data Structures",
    difficulty: "Easy"
  },
  {
    id: 24,
    question: "What is the worst-case time complexity of QuickSort when a poor pivot is repeatedly chosen?",
    options: [
      "O(N)",
      "O(N log N)",
      "O(N^2)",
      "O(2^N)"
    ],
    correctAnswer: 2,
    explanation: "QuickSort degrades to O(N^2) quadratic time if the pivot chosen is always the smallest or largest element on already sorted data.",
    category: "Data Structures",
    difficulty: "Medium"
  },
  {
    id: 25,
    question: "In a Binary Search Tree (BST), what traversal order visits nodes in ascending sorted numerical order?",
    options: [
      "Pre-order Traversal",
      "In-order Traversal",
      "Post-order Traversal",
      "Level-order Traversal"
    ],
    correctAnswer: 1,
    explanation: "In-order traversal (Left -> Root -> Right) of a BST outputs the keys in non-decreasing sorted order.",
    category: "Data Structures",
    difficulty: "Medium"
  },
  {
    id: 26,
    question: "Which graph traversal algorithm uses a Queue data structure to explore nodes level by level?",
    options: [
      "Depth-First Search (DFS)",
      "Breadth-First Search (BFS)",
      "Dijkstra's Algorithm",
      "Kruskal's Algorithm"
    ],
    correctAnswer: 1,
    explanation: "BFS explores neighboring nodes level by level using a FIFO Queue.",
    category: "Data Structures",
    difficulty: "Easy"
  },

  // ==================== TOPIC 6: Web Development & JavaScript ====================
  {
    id: 27,
    question: "In JavaScript, what will `typeof NaN` evaluate to?",
    options: [
      "\"undefined\"",
      "\"null\"",
      "\"number\"",
      "\"NaN\""
    ],
    correctAnswer: 2,
    explanation: "In JavaScript, NaN (Not-a-Number) is technically a numeric data type representing an unrepresentable value.",
    category: "Web Development",
    difficulty: "Medium"
  },
  {
    id: 28,
    question: "Which JavaScript array method creates a new array populated with the results of calling a provided function on every element?",
    options: [
      "forEach()",
      "filter()",
      "map()",
      "reduce()"
    ],
    correctAnswer: 2,
    explanation: "The `map()` method creates a new array populated with the results of calling a provided function on every element in the calling array.",
    category: "Web Development",
    difficulty: "Easy"
  },
  {
    id: 29,
    question: "Which HTTP status code signifies that a requested resource was successfully created?",
    options: [
      "200 OK",
      "201 Created",
      "204 No Content",
      "301 Moved Permanently"
    ],
    correctAnswer: 1,
    explanation: "HTTP 201 Created indicates that the request has succeeded and led to the creation of a new resource.",
    category: "Web Development",
    difficulty: "Easy"
  },
  {
    id: 30,
    question: "What is a Closure in JavaScript?",
    options: [
      "A function combined with its lexical environment, allowing it to access outer variables even after the outer function has closed",
      "A method that closes the browser tab automatically",
      "A syntax error caused by an unclosed curly bracket",
      "A way to lock the screen during quiz execution"
    ],
    correctAnswer: 0,
    explanation: "A closure gives you access to an outer function's scope from an inner function even after the outer function has finished executing.",
    category: "Web Development",
    difficulty: "Medium"
  },
  {
    id: 31,
    question: "What does the JavaScript Event Loop do?",
    options: [
      "It renders 3D graphics using WebGL",
      "It continuously monitors the Call Stack and Callback Queue to push asynchronous callbacks when the stack is empty",
      "It repeats failed HTTP network requests indefinitely",
      "It compiles TypeScript directly into C code"
    ],
    correctAnswer: 1,
    explanation: "The Event Loop enables non-blocking I/O by executing code, collecting and processing events, and executing queued sub-tasks.",
    category: "Web Development",
    difficulty: "Hard"
  },
  {
    id: 32,
    question: "In CSS, which display value enables a two-dimensional grid layout system with rows and columns?",
    options: [
      "display: flex",
      "display: inline-block",
      "display: grid",
      "display: table-cell"
    ],
    correctAnswer: 2,
    explanation: "CSS Grid is a 2D layout system designed for both columns and rows, whereas Flexbox is primarily a 1D layout system.",
    category: "Web Development",
    difficulty: "Easy"
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { DEFAULT_QUESTIONS };
}
