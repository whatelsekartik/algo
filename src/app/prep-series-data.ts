/**
 * Structured index of the Intern-Prep-Series-25 snapshot vendored in
 * `public/intern-prep-series-25/` (see THIRD-PARTY-NOTICES.md for provenance,
 * the pinned upstream revision and the missing upstream license).
 *
 * All reader-facing `href`s are in-app `#prep/<path>` routes handled by
 * `prep-doc.tsx`; nothing is fetched from the network at runtime except the
 * vendored static files. Topic, company and author labels are factual; the
 * prose itself lives in the vendored files unaltered (except for the removal
 * of one personal phone number, noted in THIRD-PARTY-NOTICES.md).
 */
import { prepManifest, prepManifestSha } from "./prep-manifest.ts";

export const PREP_SHA = prepManifestSha;
export const PREP_BASE = "/intern-prep-series-25/";

export const prepSeriesMeta = {
  name: "SDE Intern Prep Series 2025",
  org: "DevClub, IIT Delhi",
  sha: prepManifestSha,
  pinned: "2026-12-27",
  repo: "https://github.com/devclub-iitd/Intern-Prep-Series-25",
  note: "The upstream repository is public but unlicensed, so this is a vendored snapshot at a pinned revision, not a fork and not a mirror we update. Content © DevClub, IIT Delhi and the named authors; see THIRD-PARTY-NOTICES.md.",
} as const;

export const prepDoc = (path: string) => "#prep/" + encodeURIComponent(path);


export type PrepDayLink = { day: number; topic: string; href: string };
export type PrepTrackSection = {
  id: string;
  title: string;
  blurb: string;
  days: PrepDayLink[];
};

const day = (n: number, topic: string): PrepDayLink => ({
  day: n,
  topic,
  href: prepDoc(`Daily Resources/Day${String(n).padStart(2, "0")}/dev.md`),
});

/** 40-day CS fundamentals track, grouped as the upstream index groups it. Topics are factual labels. */
export const prepTrackSections: PrepTrackSection[] = [
  {
    id: "fundamentals",
    title: "CS fundamentals & Linux",
    blurb: "How a program becomes a process, memory layout, the shell, and what a buffer overflow is.",
    days: [
      day(1, "Journey of a program to a process"),
      day(2, "Stack vs heap and memory layout"),
      day(3, "Linux shell and file permissions"),
      day(4, "Buffer overflows and stack smashing"),
    ],
  },
  {
    id: "architecture",
    title: "Computer architecture",
    blurb: "Caches, write policies, alignment and branch prediction — why hardware shapes fast code.",
    days: [
      day(5, "Cache hierarchy and locality"),
      day(6, "Write-through vs write-back, MESI"),
      day(7, "Memory alignment and padding"),
      day(8, "Branch prediction and pipelining"),
    ],
  },
  {
    id: "oops",
    title: "Programming & OOPs",
    blurb: "Object-oriented C++: principles, vtables, RAII, move semantics and a taste of templates.",
    days: [
      day(9, "OOP principles"),
      day(10, "Virtual functions and vtables"),
      day(11, "Operator overloading, constructors, destructors"),
      day(12, "RAII and smart pointers"),
      day(13, "Move semantics and copy elision"),
      day(14, "Templates and CRTP"),
    ],
  },
  {
    id: "tooling",
    title: "Git & dev environment",
    blurb: "Everyday tooling: Git workflows and a first containerised build.",
    days: [
      day(15, "Git basics and branching"),
      day(16, "Merge, rebase and stash"),
      day(17, "Docker basics and containerising a project"),
    ],
  },
  {
    id: "dev-concepts",
    title: "Dev concepts",
    blurb: "What happens between the browser and the database: requests, REST, auth and caching.",
    days: [
      day(18, "Journey of a request: frontend to backend"),
      day(19, "REST APIs and status codes"),
      day(20, "Sessions vs JWT authentication"),
      day(21, "Caching basics: Redis and CDNs"),
    ],
  },
  {
    id: "ml",
    title: "ML basics",
    blurb: "A gentle first pass at regression, neural networks and feature engineering.",
    days: [
      day(22, "Linear and logistic regression"),
      day(23, "Neural network basics"),
      day(24, "Feature engineering basics"),
    ],
  },
  {
    id: "dbms",
    title: "DBMS",
    blurb: "SQL from joins to window functions, plus normalization and indexing.",
    days: [
      day(25, "SQL basics and joins"),
      day(26, "Subqueries and CTEs"),
      day(27, "Aggregates, grouping and window functions"),
      day(28, "Functional dependencies and normalization"),
      day(29, "NoSQL vs SQL and indexing basics"),
    ],
  },
  {
    id: "os",
    title: "Operating systems",
    blurb: "Processes, scheduling, synchronisation, virtual memory and the boot process.",
    days: [
      day(30, "Processes vs threads"),
      day(31, "Scheduling, starvation and aging"),
      day(32, "Mutexes, semaphores and deadlocks"),
      day(33, "Virtual memory and paging"),
      day(34, "mmap and sbrk for memory allocation"),
      day(35, "The OS boot process"),
    ],
  },
  {
    id: "networking",
    title: "Networking",
    blurb: "Models, handshakes, addressing and how a packet reaches an application.",
    days: [
      day(36, "OSI and TCP/IP models"),
      day(37, "TCP handshake and connection lifecycle"),
      day(38, "Ports, IPs, sockets and protocols"),
      day(39, "DHCP, ICMP, ARP, FTP and DNS"),
      day(40, "How data flows from NIC to application"),
    ],
  },
];

const solutionFiles = (dir: string): string[] =>
  prepManifest.filter((p) => p.startsWith(dir + "/"));

export type PrepDsaSpecial = {
  day: number;
  topic: string;
  notesHref: string;
  /** Vendored solution files (C++/Python) for this special; empty when none were published. */
  solutions: string[];
  /** Number of distinct problems with published solutions, or null when none. */
  solvedProblems: number | null;
};

const special = (
  dayN: number,
  topic: string,
  solutionsDir: string | null,
  solvedProblems: number | null,
): PrepDsaSpecial => {
  const dayDir = `Daily Resources/Day${String(dayN).padStart(2, "0")}`;
  return {
    day: dayN,
    topic,
    notesHref: prepDoc(`${dayDir}/DSA - ${topic}.md`),
    solutions: solutionsDir ? solutionFiles(`${dayDir}/${solutionsDir}`) : [],
    solvedProblems,
  };
};

export const prepDsaSpecials: PrepDsaSpecial[] = [
  special(1, "Binary Search", "DSA - Binary Search Solutions", 7),
  special(3, "Dynamic Programming", "DSA - Dynamic Programming Solutions", 8),
  special(5, "Prefix and Difference Arrays", "DSA - Prefix and Difference Arrays Solutions", 8),
  special(7, "Sliding Window", "DSA - Sliding Window Solutions", 8),
  special(9, "Graphs", "DSA - Graphs Solutions", 9),
  special(11, "Trees", "DSA - Tree Solutions", 7),
  special(13, "Two Pointers", "DSA - Two Pointers Solutions", 8),
  special(15, "Bitmasking", "DSA - Bitmasking Solutions", 8),
  special(17, "Stack", null, null),
  {
    day: 38,
    topic: "Disjoint Set Union",
    notesHref: prepDoc("Daily Resources/Day38/DSA - Disjoint Set Union (DSU).md"),
    solutions: [],
    solvedProblems: null,
  },
  {
    day: 38,
    topic: "Tries",
    notesHref: prepDoc("Daily Resources/Day38/DSA - Tries.md"),
    solutions: [],
    solvedProblems: null,
  },
];

export const prepQuant = {
  blurb:
    "Most days from Day 1 to Day 34 also published a quant puzzle, usually followed by its solution the next day — probability, expectation, combinatorics and brainteaser territory. Every puzzle note and solution is vendored in this workspace.",
  href: "#prep",
} as const;

export type PrepInterview = {
  org: string;
  role: string;
  author: string;
  href: string;
  path: string;
};

const interview = (org: string, role: string, author: string, file: string): PrepInterview => ({
  org,
  role,
  author,
  path: `Interviews/${file}`,
  href: prepDoc(`Interviews/${file}`),
});

/** First-hand interview write-ups vendored in this repository, attributed to their authors. */
export const prepInterviews: PrepInterview[] = [
  interview("Google (Bangalore)", "Software Engineering Intern", "Ambarish Pradhan", "AmbarishPradhanGoogleBanglore.md"),
  interview("Google", "Software Engineering Intern", "Ayush Gupta", "Google_Ayush_Gupta.md"),
  interview("DE Shaw", "Internship preparation and selection", "Saumitra Garg", "DEShaw_Saumitra_Garg.md"),
  interview("Citadel", "Internship experience", "Pritesh Mehta", "Citadel_Pritesh_Mehta.md"),
  interview("Graviton Research Capital (Gurgaon)", "Software Engineering Intern", "Arunabh Roy", "Graviton_Interview_Arunabh_Roy.md"),
  interview("Graviton Research Capital", "Quantitative Research Intern", "Vagesh Mahajan", "Graviton_Trader_Vagesh_Mahajan.md"),
  interview("Millennium Management", "Quantitative Research Intern", "Shrenik Sakala", "Millennium_Shrenik_Sakala.md"),
  interview("QRT", "Quant Developer Intern", "Arnav Jain", "QRT_Arnav_Jain.md"),
  interview("Quadeye", "Quant Intern", "Maalav Mehta", "Quadeye_Maalav_Mehta.md"),
  interview("Optiver (Amsterdam)", "Quant Trading & Research Intern", "Tirth", "optiver_tirth.md"),
  interview("Tower Research Capital", "Internship journey", "Tarang Shah", "Tower_Tarang_Shah.md"),
  interview("AlphaGrep", "Interview experience", "Vishakha", "Vishakha_Alphagrep_Interview.md"),
  interview("Quantbox", "Interview experience", "Abhinav Shripad", "Quantbox_Interview_Abhinav_Shripad.md"),
  interview("Goldman Sachs", "Quant Strategist Intern", "Parth Bharadwaj", "GS_Parth_Bharadwaj.md"),
  interview("JPMorgan Chase", "Quant Analyst Intern", "Tanya Jain", "JPMC_QA_Tanya_Jain.md"),
  interview("Eightfold AI", "Engineering Intern", "Himanshu Shekhar", "EightfoldAI_Himanshu_Shekhar.md"),
  interview("Eightfold AI", "Engineering Intern", "Aditya Sahu", "Eightfold_AI_Aditya_Sahu.md"),
  interview("Salesforce", "Engineering Intern", "Rakshit Aryan", "Salesforce_Rakshit_Aryan.md"),
  interview("Wells Fargo", "Internship experience", "Akash Meshram", "Wells_Fargo_Akash_Meshram.md"),
  interview("Bain & Company (Mumbai)", "Summer Intern", "Jahnabi", "Bain_True_North_Jahnabi.md"),
  interview("L.E.K. Consulting (Mumbai)", "Summer Intern", "Rohil Jain", "LEK_Rohil_Jain.md"),
  interview("ITC (KITES Program)", "Summer Intern", "Manas Kesharwani", "ITC_KITES_Manas_Kesharwani.md"),
  interview("Civil core companies (IIT Delhi)", "Core-sector internships overview", "Jayant Gupta", "Civil_Core_Jayant_Gupta"),
  interview("Chemical engineering", "ChemE internship guide", "DevClub IIT Delhi", "ChemInternGuide.md"),
];

export type PrepResource = { label: string; href: string; note: string };
export type PrepResourceGroup = { id: string; title: string; resources: PrepResource[] };

/** Curated external sources from the upstream README. These stay external; only inline content was vendored. */
export const prepResourceGroups: PrepResourceGroup[] = [
  {
    id: "theory",
    title: "DSA theory",
    resources: [
      { label: "NPTEL: Data Structures and Algorithms", href: "https://www.youtube.com/playlist?list=PLBF3763AF2E1C572F", note: "Prof. Naveen Garg, IIT Delhi — YouTube playlist" },
      { label: "MIT OCW 6.006 Introduction to Algorithms", href: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", note: "Spring 2020 course materials" },
    ],
  },
  {
    id: "reference",
    title: "Reference",
    resources: [
      { label: "cppreference", href: "https://cppreference.com/", note: "C and C++ reference" },
      { label: "CSES Competitive Programmer's Handbook", href: "https://cses.fi/book/book.pdf", note: "Free PDF handbook" },
      { label: "CP-Algorithms", href: "https://cp-algorithms.com/", note: "Algorithm encyclopedia for contests" },
    ],
  },
  {
    id: "practice",
    title: "Practice",
    resources: [
      { label: "LeetCode", href: "https://leetcode.com/", note: "Interview-style problem sets" },
      { label: "NeetCode", href: "https://neetcode.io/", note: "Curated roadmaps and solutions" },
      { label: "Striver's A2Z DSA Course", href: "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/", note: "Structured problem sheet" },
      { label: "CodeForces", href: "https://codeforces.com/", note: "Rated contests" },
    ],
  },
  {
    id: "quant",
    title: "Quant & math",
    resources: [
      { label: "Brainstellar", href: "https://brainstellar.com/", note: "Probability puzzles, gentler start" },
      { label: "Fifty Challenging Problems in Probability", href: "https://www.amazon.in/Challenging-Problems-Probability-Solutions-Mathematics/dp/0486653552", note: "Frederick Mosteller's classic book" },
      { label: "PuzzledQuant", href: "https://www.puzzledquant.com/", note: "Regularly updated quant puzzle practice" },
      { label: "Cut The Knot", href: "https://cut-the-knot.org/", note: "Mathematics and reasoning puzzles" },
    ],
  },
  {
    id: "forums",
    title: "Compensation & reviews",
    resources: [
      { label: "LeetCode Discuss", href: "https://leetcode.com/discuss/", note: "Interview experiences and compensation threads" },
      { label: "Levels.fyi", href: "https://www.levels.fyi/", note: "Compensation data by level and company" },
      { label: "Glassdoor", href: "https://www.glassdoor.co.in/Reviews/index.htm", note: "Reviews and interview reports" },
      { label: "AmbitionBox", href: "https://www.ambitionbox.com/reviews", note: "India-focused company reviews" },
    ],
  },
  {
    id: "beyond",
    title: "Further IIT Delhi resources",
    resources: [
      { label: "DevClub Summer of Code", href: "https://github.com/devclub-iitd/summer-of-code-2024", note: "Projects to build across domains" },
      { label: "ANCC competitive programming resources", href: "https://ancc-iitd.github.io/competitive-programming-resources/", note: "CP roadmap from IIT Delhi's algorithmic club" },
      { label: "IITD-CSE internship season notes", href: "https://github.com/ChinmayMittal/IITD-CSE/tree/main/3rd-year/internship-season", note: "Company lists and experiences" },
      { label: "quant-prep", href: "https://github.com/Aniruddha-Deb/quant-prep", note: "Quant interview preparation" },
      { label: "BSW Career Portal", href: "https://bswcareerportal.iitd.ac.in/", note: "Compilation from IIT Delhi's placement cell" },
      { label: "OCS PrepCatalyst", href: "https://owncloud.iitd.ac.in/nextcloud/index.php/s/3XW3mRbnbbm8YH9", note: "Preparation guides across tracks (IIT Delhi)" },
      { label: "Surviving the IITD Internship Marathon", href: "https://chlorinated-sand-491.notion.site/Surviving-the-IITD-Internship-Marathon-1cc8f10a3c60802cbf80e0e00e934ddc", note: "Student-written survival guide" },
    ],
  },
];

