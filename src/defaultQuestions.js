/**
 * Default Question Bank for Online Quiz System
 */
const DEFAULT_QUESTIONS = [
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
    question: "In JavaScript, what will `typeof NaN` evaluate to?",
    options: [
      "\"undefined\"",
      "\"null\"",
      "\"number\"",
      "\"NaN\""
    ],
    correctAnswer: 2,
    explanation: "In JavaScript, NaN (Not-a-Number) is technically a numeric data type representing an unrepresentable value.",
    category: "JavaScript",
    difficulty: "Medium"
  },
  {
    id: 4,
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
    id: 5,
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
    id: 6,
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
    id: 7,
    question: "What is the main benefit of running unit tests in automated CI pipelines?",
    options: [
      "To increase the size of the production build",
      "To detect regressions and bugs immediately when code changes are pushed",
      "To replace the need for documentation completely",
      "To slow down deployments intentionally"
    ],
    correctAnswer: 1,
    explanation: "Automated unit tests ensure fast feedback to developers and prevent regressions from reaching production.",
    category: "DevOps",
    difficulty: "Easy"
  },
  {
    id: 8,
    question: "Which JavaScript array method creates a new array populated with the results of calling a provided function on every element?",
    options: [
      "forEach()",
      "filter()",
      "map()",
      "reduce()"
    ],
    correctAnswer: 2,
    explanation: "The `map()` method creates a new array populated with the results of calling a provided function on every element in the calling array.",
    category: "JavaScript",
    difficulty: "Easy"
  },
  {
    id: 9,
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
    id: 10,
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
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { DEFAULT_QUESTIONS };
}
