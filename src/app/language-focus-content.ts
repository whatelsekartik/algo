import type { Language } from "./language-content";
export type FocusLesson = {
  id: string;
  title: string;
  explanation: string;
  warning: string;
  code: string;
  output: string;
  question: string;
  answers: string[];
  correct: number;
  feedback: string;
  related: string;
};
export const focusLessons: Record<Language, FocusLesson[]> = {
  "C++": [
    {
      id: "reference",
      title: "References and mutation",
      explanation:
        "A reference can provide another name for an existing object. Here, increment takes an int by reference, so the caller's number changes. Passing by value would instead give the function its own copy.",
      warning:
        "References must refer to valid objects throughout their use. Avoid returning a reference to a local variable that has gone out of scope.",
      code: "#include <iostream>\nvoid increment(int& x) { x++; }\nint main() {\n  int value = 4;\n  increment(value);\n  std::cout << value;\n}",
      output: "5",
      question: "Why does value change?",
      answers: [
        "x refers to the caller's integer",
        "All C++ arguments are always references",
        "The function creates a global",
      ],
      correct: 0,
      feedback:
        "The int& parameter refers to the same integer passed by the caller.",
      related: "add",
    },
    {
      id: "vector",
      title: "Vectors and size",
      explanation:
        "A vector is a resizable sequence. push_back adds a value to the end; size reports the number of elements. Access by index is constant time, while an insertion at the front must move existing elements.",
      warning:
        "Adding elements can reallocate storage and invalidate pointers, references or iterators into the vector. Check bounds before using operator[].",
      code: "#include <iostream>\n#include <vector>\nint main() {\n  std::vector<int> values = {4, 7};\n  values.push_back(9);\n  std::cout << values.size();\n}",
      output: "3",
      question: "What does size report after push_back?",
      answers: ["2", "3", "9"],
      correct: 1,
      feedback: "The vector now contains three entries: 4, 7 and 9.",
      related: "array",
    },
    {
      id: "templates",
      title: "Function templates",
      explanation:
        "A template describes a family of functions. The compiler can instantiate this function for different types when the operations in its body are valid for those types.",
      warning:
        "Template arguments still need to support the operations used inside the template; compilation errors can occur when they do not.",
      code: "#include <iostream>\ntemplate <typename T>\nT twice(T x) { return x + x; }\nint main() { std::cout << twice(6); }",
      output: "12",
      question: "What does twice(6) return?",
      answers: ["6", "12", "36"],
      correct: 1,
      feedback: "The integer instantiation adds 6 to itself.",
      related: "add",
    },
    {
      id: "unordered",
      title: "unordered_map counts",
      explanation:
        "An unordered_map associates keys with values using hashing. The example counts two occurrences of key 5. operator[] creates a missing integer value initialized to zero before it is incremented.",
      warning:
        "Hash table operation costs are expected rather than guaranteed constant time; avoid relying on iteration order.",
      code: "#include <iostream>\n#include <unordered_map>\nint main() {\n  std::unordered_map<int, int> count;\n  for (int x : {5, 3, 5}) count[x]++;\n  std::cout << count[5];\n}",
      output: "2",
      question: "How many 5s were counted?",
      answers: ["1", "2", "3"],
      correct: 1,
      feedback: "The sequence contains 5 twice.",
      related: "count",
    },
  ],
  Python: [
    {
      id: "comprehension",
      title: "List comprehensions",
      explanation:
        "A comprehension constructs a list from an iterable. This one squares the numbers 0, 1 and 2 and stores [0, 1, 4]. It is a compact alternative to an explicit append loop.",
      warning:
        "Comprehensions allocate their result list. For large streams, consider iteration or a generator when materializing every result is unnecessary.",
      code: "squares = [x * x for x in range(3)]\nprint(squares[2])",
      output: "4",
      question: "What is the last value in the resulting list?",
      answers: ["2", "4", "9"],
      correct: 1,
      feedback: "range(3) stops at 2; its square is 4.",
      related: "array",
    },
    {
      id: "generator",
      title: "Generators and yield",
      explanation:
        "A generator function produces values lazily. Calling it creates an iterator; next resumes it until the next yield. The first produced value here is 1.",
      warning:
        "A generator is consumed as it is iterated. Once exhausted, another next call raises StopIteration unless a default is supplied.",
      code: "def numbers():\n    yield 1\n    yield 2\nit = numbers()\nprint(next(it))",
      output: "1",
      question: "What does the first next call produce?",
      answers: ["1", "2", "Both values"],
      correct: 0,
      feedback: "Execution pauses at the first yield and produces 1.",
      related: "sum",
    },
    {
      id: "dict",
      title: "Dictionary defaults",
      explanation:
        "dict.get reads a value by key and can supply a fallback without adding the key. Adding one to that default makes frequency counting concise.",
      warning:
        "Direct indexing of a missing key raises KeyError; get does not insert its default into the dictionary.",
      code: "counts = {}\ncounts['a'] = counts.get('a', 0) + 1\ncounts['a'] = counts.get('a', 0) + 1\nprint(counts['a'])",
      output: "2",
      question: "Does get('missing', 0) itself insert the key?",
      answers: ["Yes", "No", "Only in a loop"],
      correct: 1,
      feedback: "get returns the fallback without inserting a new entry.",
      related: "count",
    },
    {
      id: "slice",
      title: "Slices and copying",
      explanation:
        "A slice creates a new outer list. Here changing b does not change a. The end bound in a slice is exclusive.",
      warning:
        "A list slice is shallow: nested mutable objects can remain shared. A full slice also takes time and space proportional to the number of elements copied.",
      code: "a = [3, 5, 7]\nb = a[1:]\nb[0] = 9\nprint(a[1])",
      output: "5",
      question: "What stays at a[1]?",
      answers: ["3", "5", "9"],
      correct: 1,
      feedback: "b is a new outer list; assigning b[0] leaves a[1] equal to 5.",
      related: "array",
    },
  ],
  Java: [
    {
      id: "arraylist",
      title: "ArrayList and generics",
      explanation:
        "ArrayList<Integer> stores references to boxed integer values in a resizable list. The generic type specifies which element type the list accepts at compile time.",
      warning:
        "Java generic type arguments cannot be primitive types, so use Integer rather than int. Removing by index shifts later entries.",
      code: "import java.util.ArrayList;\nclass Main {\n  public static void main(String[] args) {\n    ArrayList<Integer> a = new ArrayList<>();\n    a.add(3); a.add(7);\n    System.out.println(a.get(1));\n  }\n}",
      output: "7",
      question: "What is stored at index 1?",
      answers: ["1", "3", "7"],
      correct: 2,
      feedback: "The first item is index 0, so index 1 contains 7.",
      related: "array",
    },
    {
      id: "interface",
      title: "Interfaces and implementations",
      explanation:
        "An interface states a contract. A class implements the operation, and a reference of the interface type can use that implementation.",
      warning:
        "An interface reference exposes the interface's declared operations, not every method that might exist on a concrete class.",
      code: "interface Scorer { int score(); }\nclass FixedScore implements Scorer {\n  public int score() { return 8; }\n}\nclass Main {\n  public static void main(String[] args) {\n    Scorer s = new FixedScore();\n    System.out.println(s.score());\n  }\n}",
      output: "8",
      question: "Which object supplies score's implementation?",
      answers: ["FixedScore", "The integer 8", "The interface alone"],
      correct: 0,
      feedback: "The FixedScore object implements the Scorer contract.",
      related: "add",
    },
    {
      id: "queue",
      title: "ArrayDeque as a queue",
      explanation:
        "ArrayDeque can represent a FIFO queue: addLast appends, and removeFirst removes the oldest element. This is a useful building block for breadth-first search.",
      warning:
        "removeFirst throws on an empty deque; check emptiness or use an appropriate alternative such as pollFirst when a sentinel is suitable.",
      code: "import java.util.ArrayDeque;\nclass Main {\n  public static void main(String[] args) {\n    ArrayDeque<Integer> q = new ArrayDeque<>();\n    q.addLast(4); q.addLast(9);\n    System.out.println(q.removeFirst());\n  }\n}",
      output: "4",
      question: "Which value is removed first?",
      answers: ["4", "9", "Both"],
      correct: 0,
      feedback: "FIFO removes the value that was added first.",
      related: "queue",
    },
    {
      id: "exceptions",
      title: "Exception handling",
      explanation:
        "Integer.parseInt throws NumberFormatException for invalid integer text. A matching catch block can handle that expected failure and keep control flow explicit.",
      warning:
        "Catch specific exceptions where practical. Treating all failures as invalid input can conceal programming or infrastructure errors.",
      code: 'class Main {\n  public static void main(String[] args) {\n    try {\n      System.out.println(Integer.parseInt("x"));\n    } catch (NumberFormatException e) {\n      System.out.println("invalid");\n    }\n  }\n}',
      output: "invalid",
      question: "What handles the invalid conversion?",
      answers: ["The matching catch block", "The loop", "The JVM ignores it"],
      correct: 0,
      feedback: "The catch block handles NumberFormatException.",
      related: "count",
    },
  ],
  JavaScript: [
    {
      id: "closures",
      title: "Closures",
      explanation:
        "A closure retains access to bindings from its enclosing function. Each call to makeCounter creates a separate count; repeated calls to the returned function update that same binding.",
      warning:
        "Closures capture bindings, not automatic snapshots of every value. Be careful about shared mutable state and loop-variable scope.",
      code: "function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst next = makeCounter();\nnext();\nconsole.log(next());",
      output: "2",
      question: "What does the second call to next return?",
      answers: ["0", "1", "2"],
      correct: 2,
      feedback: "The same captured count is incremented twice.",
      related: "count",
    },
    {
      id: "map",
      title: "Map and missing keys",
      explanation:
        "Map stores key-value pairs and get returns undefined for a missing key. The nullish coalescing operator supplies zero when get returns undefined or null.",
      warning:
        "Map is distinct from a plain object. Key equality and iteration behavior should be understood before selecting one for a task.",
      code: "const count = new Map();\nfor (const x of [2, 2, 3]) {\n  count.set(x, (count.get(x) ?? 0) + 1);\n}\nconsole.log(count.get(2));",
      output: "2",
      question: "What happens on the first encounter with 2?",
      answers: [
        "The fallback 0 is incremented",
        "get automatically inserts 1",
        "The map sorts itself",
      ],
      correct: 0,
      feedback: "get returns undefined, so ?? supplies zero before adding one.",
      related: "count",
    },
    {
      id: "array",
      title: "Array copies with spread",
      explanation:
        "Spread builds a new outer array. Changing an element in the copy does not replace that element in the original array.",
      warning:
        "Spread is a shallow copy: objects nested inside the two arrays can still be shared.",
      code: "const a = [4, 7];\nconst b = [...a];\nb[0] = 9;\nconsole.log(a[0]);",
      output: "4",
      question: "What remains in a[0]?",
      answers: ["4", "9", "undefined"],
      correct: 0,
      feedback:
        "b is a distinct array, so replacing b[0] does not replace a[0].",
      related: "array",
    },
    {
      id: "async",
      title: "Promises and asynchronous results",
      explanation:
        "A Promise represents an eventual result. A then callback receives that result after the current synchronous work; this example prints the resolved value.",
      warning:
        "Creating a Promise does not make CPU-heavy work run in parallel. Handle rejected promises as well as successful results in production code.",
      code: "Promise.resolve(5).then(value => console.log(value));",
      output: "5",
      question: "What does the then callback receive here?",
      answers: ["5", "A compiler", "An array"],
      correct: 0,
      feedback:
        "The promise resolves with 5, so that is passed to the callback.",
      related: "add",
    },
  ],
};

function more(
  language: Language,
  id: string,
  title: string,
  explanation: string,
  warning: string,
  source: string,
  output: string,
  wrong: string,
  related = "array",
) {
  const code =
    language === "C++"
      ? "#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n" +
        source +
        "\n}"
      : language === "Java"
        ? "import java.util.*;\nclass Main { public static void main(String[] args){\n" +
          source +
          "\n}}"
        : source;
  const correct = id.length % 3,
    answers = wrong.split("|");
  answers.splice(correct, 0, output);
  focusLessons[language].push({
    id,
    title,
    explanation,
    warning,
    code,
    output,
    question: "Trace the original code. What reaches standard output?",
    answers,
    correct,
    related,
    feedback: explanation,
  });
}
const c = "C++",
  j = "Java",
  p = "Python",
  s = "JavaScript";
more(
  c,
  "pointer",
  "Pointers and lifetime",
  "A pointer stores the location of an object. Dereferencing p writes to that object, so adding three through p changes x from 4 to 7.",
  "A pointer to a local variable cannot be used after its scope ends.",
  "int x=4;\nint *p=&x;\n*p+=3;\ncout<<x;",
  "7",
  "4|3",
  "add",
);
more(
  c,
  "ownership",
  "Dynamic memory and move semantics",
  "make_unique constructs a heap object. Moving its owning pointer transfers responsibility for destruction. The moved-from unique_ptr becomes empty and the destination still reaches 8.",
  "Do not dereference an empty owner or manually delete its managed object.",
  "auto a=make_unique<int>(8);\nauto b=move(a);\ncout<<(a?1:0)<<' '<<*b;",
  "0 8",
  "1 8|0 0",
);
more(
  c,
  "raii",
  "Classes, constructors and destructors",
  "A constructor establishes the object state before use. At the closing brace the destructor runs, releasing resources before the next statement. The output follows that lifetime exactly.",
  "The destructor of a local object runs at scope exit, even on an early return.",
  "class Guard { public:\n Guard(){cout<<1;}\n ~Guard(){cout<<3;}\n};\n{Guard g;cout<<2;}\ncout<<4;",
  "1234",
  "1243|123",
);
more(
  c,
  "virtual",
  "Inheritance and virtual dispatch",
  "A struct is public by default. The virtual interface lets a Base reference invoke the override belonging to the actual object. The derived object supplies 9.",
  "Passing the base by value can slice away the derived part.",
  "struct Base { virtual int score(){return 2;} virtual ~Base()=default; };\nstruct Bonus: Base { int score() override{return 9;} };\nBonus b; Base& view=b;\ncout<<view.score();",
  "9",
  "2|0",
  "count",
);
more(
  c,
  "ordered",
  "Pairs, sets and iterators",
  "An ordered set removes duplicates and compares pairs lexicographically. The first two entries tie on key 1, so the smaller second value wins. begin points to that pair.",
  "Never dereference end(). In an empty set begin equals end.",
  "set<pair<int,int>> s{{1,8},{1,3},{1,8}};\ncout<<s.size()<<' '<<s.begin()->second;",
  "2 3",
  "3 8|2 8",
);
more(
  c,
  "deque",
  "STL adaptors and deques",
  "A deque can grow at either end. A stack exposes the last value pushed. A queue exposes the first. The same input sequence gives different next elements.",
  "Check empty before top, front or pop. The C++ pop operations return void.",
  "deque<int> d{2,4}; d.push_front(7);\nstack<int> s; queue<int> q;\nfor(int x:d){s.push(x);q.push(x);}\ncout<<s.top()<<' '<<q.front();",
  "4 7",
  "7 4|2 4",
  "queue",
);
more(
  c,
  "stlmap",
  "Ordered maps and algorithms",
  "A map iterates by key. Increment inserts zero for a missing integer key. The algorithm count_if then sees two keys, but only one repeated key.",
  "Use find for read-only lookups to avoid unexpected insertions.",
  "map<int,int> f;\nfor(int x:{5,1,5}) ++f[x];\ncout<<count_if(f.begin(),f.end(),[](auto e){return e.second>1;});",
  "1",
  "2|3",
  "count",
);
more(
  c,
  "streams",
  "Compilation and stream input",
  "The preprocessor includes declarations, the compiler checks types and the linker resolves definitions. Here a string stream supplies two whitespace-separated integers using the same extraction operator as cin. Integer division truncates toward zero.",
  "Check extraction success before using input. Build locally with warnings enabled to find suspicious conversions.",
  'istringstream in("17 5");\nint a,b;\nif(in>>a>>b)cout<<a/b<<" "<<a%b;',
  "3 2",
  "3.4 2|2 3",
  "add",
);
more(
  p,
  "tuple",
  "Tuples and unpacking",
  "The right-hand tuple is fully evaluated before assigning names. Unpacking swaps the two values without overwriting either source first.",
  "A tuple is immutable, but a list inside a tuple can still change.",
  "a,b = (2,5)\na,b = b,a\nprint(a-b)",
  "3",
  "-3|0",
  "add",
);
more(
  p,
  "iteration",
  "Iterators and exhaustion",
  "iter returns a cursor. Each next consumes exactly one item. The final sum sees only the unconsumed suffix.",
  "Calling next on an exhausted cursor raises StopIteration unless you supply a default.",
  "it=iter([2,4,8])\nprint(next(it), sum(it))",
  "2 12",
  "2 14|2 8",
  "sum",
);
more(
  p,
  "modules",
  "Modules and the standard library",
  "A module groups related definitions. Counter builds a mapping from characters to their frequencies. Missing characters give zero, so the subtraction is defined.",
  "Import only the names you need. A local file named collections.py can shadow a library module.",
  'from collections import Counter\nf=Counter("abracadabra")\nprint(f["a"]-f["z"])',
  "5",
  "4|KeyError",
  "count",
);
more(
  p,
  "exceptions",
  "Exceptions and cleanup",
  "Parsing the empty token raises ValueError. The handler appends a fallback and finally runs whether parsing succeeded or failed.",
  "Catch the exception you expect. A blanket handler could hide an unrelated bug.",
  'a=[]\ntry:\n    a.append(int(""))\nexcept ValueError:\n    a.append(7)\nfinally:\n    a.append(1)\nprint(sum(a))',
  "8",
  "7|1",
  "sum",
);
more(
  p,
  "inheritance",
  "Instances and inherited methods",
  "Method lookup starts on the instance type. Calling total on Double uses its override. super delegates the underlying value to the parent before multiplication.",
  "Store mutable per-instance data on self. Class attributes are shared.",
  "class Base:\n    def total(self): return 3\nclass Double(Base):\n    def total(self): return super().total()*2\nprint(Double().total())",
  "6",
  "3|9",
  "add",
);
more(
  p,
  "parsing",
  "Parsing and numeric operators",
  "split tokenizes whitespace exactly as it would on input(). map applies int lazily. Floor division rounds toward negative infinity so quotient times divisor plus remainder still reconstructs the dividend.",
  "Python // differs from C++ integer division for negative operands.",
  'a,b=map(int,"-7 3".split())\nprint(a//b,a%b)',
  "-3 2",
  "-2 -1|-2 2",
  "add",
);
more(
  j,
  "jvm",
  "JDK, JVM and input",
  "javac compiles Main.java into bytecode. The JVM starts main and Scanner parses whitespace-separated tokens. Reading two ints makes division truncate toward zero.",
  "Scanner.nextLine may consume a leftover newline after nextInt. Use consistent token or line parsing.",
  'Scanner in=new Scanner("11 4");\nSystem.out.println(in.nextInt()/in.nextInt());',
  "2",
  "2.75|3",
  "add",
);
more(
  j,
  "abstract",
  "Abstract classes and access control",
  "An abstract base can own private state and expose a method to subclasses. Runtime dispatch chooses Bonus.score, which doubles the inherited accessor value.",
  "Private fields belong to the base implementation. Use a method to preserve its invariants.",
  "abstract class Base { private int n=3; protected int get(){return n;} abstract int score(); }\nclass Bonus extends Base { int score(){return get()*2;} }\nBase v=new Bonus();System.out.println(v.score());",
  "6",
  "3|0",
  "add",
);
more(
  j,
  "trees",
  "TreeMap and TreeSet",
  "Sorted collections maintain key order. floorKey locates the greatest key no larger than the query. The set constructed from the keys has the same smallest key.",
  "A missing floor returns null and cannot be unboxed safely.",
  "TreeMap<Integer,Integer> m=new TreeMap<>();\nm.put(2,7);m.put(9,3);\nTreeSet<Integer> s=new TreeSet<>(m.keySet());\nSystem.out.println(m.floorKey(6)+s.first());",
  "4",
  "11|9",
  "lower",
);
more(
  j,
  "hashing",
  "HashMap and HashSet",
  "A hash set suppresses repeated keys. A map merge combines repeated keys by addition. Two unique keys and two occurrences of 3 sum to four.",
  "Hash iteration order is unspecified. Use equals and hashCode consistently on custom keys.",
  "HashMap<Integer,Integer> f=new HashMap<>();\nfor(int x:new int[]{3,1,3})f.merge(x,1,Integer::sum);\nHashSet<Integer> keys=new HashSet<>(f.keySet());\nSystem.out.println(keys.size()+f.get(3));",
  "4",
  "5|3",
  "count",
);
more(
  j,
  "linked",
  "LinkedList as a stack",
  "LinkedList implements Deque. push adds to the front and pop removes from that same end, leaving the oldest entry visible.",
  "Indexed traversal of a linked list can be quadratic. Use iteration for a full pass.",
  "Deque<Integer> q=new LinkedList<>();\nq.push(4);q.push(9);q.pop();\nSystem.out.println(q.peek());",
  "4",
  "9|null",
  "stack",
);
more(
  s,
  "iteration",
  "Iterators and generators",
  "A generator suspends at yield. Reading once consumes 2, so spreading the same iterator afterward observes just 4 and 8.",
  "An exhausted generator does not restart. Call the generator function again to create a fresh iterator.",
  "function* powers(){yield 2;yield 4;yield 8}\nconst it=powers();\nconsole.log(it.next().value,[...it].length);",
  "2 2",
  "2 3|4 2",
  "array",
);
more(
  s,
  "pipeline",
  "Array methods and callbacks",
  "filter retains odd entries. map squares those entries, and reduce combines the resulting 1 and 9 with the initial zero.",
  "Supply a starting value to reduce when the array may be empty.",
  "const odd=[1,2,3].filter(x=>x%2);\nconsole.log(odd.map(x=>x*x).reduce((s,x)=>s+x,0));",
  "10",
  "14|4",
  "sum",
);
more(
  s,
  "identity",
  "Object identity and memory",
  "Spreading a record copies its top-level bindings. Both records still hold the same nested object. Mutating the shared counter is visible through the first record.",
  "A shallow copy cannot isolate nested objects. Explicitly copy the changed branch.",
  "const a={node:{n:1}};\nconst b={...a};\nb.node.n++;\nconsole.log(a.node.n);",
  "2",
  "1|undefined",
);
more(
  s,
  "parse",
  "Parsing and debugging",
  "split creates strings. Adding strings concatenates them, while mapping Number before reducing produces numeric addition. Log types at the input boundary to diagnose unexpected concatenation.",
  "Number of an empty string is zero. Reject blank tokens before converting.",
  'const parts="3 5".split(" ");\nconsole.log(parts[0]+parts[1],parts.map(Number).reduce((a,b)=>a+b));',
  "35 8",
  "8 8|35 35",
  "add",
);
