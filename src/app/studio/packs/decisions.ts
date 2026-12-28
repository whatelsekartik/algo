import { family, type Pack } from "./define.ts";
import { boards } from "../boards.ts";
const tree = `const stack=[],nodes=[],edges=[],path=[]
function enter(tag) {
  stack.push(tag)
  const id=nodes.length
  if(id<48){
    if(path.length)edges.push([path.at(-1),id])
    nodes.push(tag)
    trace("call","Explore "+tag,{stack,nodes,edges,current:[id]},2)
  }else{
    trace("call","Focus on the active branch after 48 calls",{stack,nodes:stack,edges:stack.slice(1).map((_,i)=>[i,i+1]),current:[stack.length-1]},2)
  }
  path.push(id)
}
function leave(){
  path.pop()
  const tag=stack.pop()
  const focus=nodes.length>=48
  trace("return","Leave "+tag,{stack,nodes:focus?stack:nodes,edges:focus?stack.slice(1).map((_,i)=>[i,i+1]):edges,current:!stack.length?[]:[focus?stack.length-1:path.at(-1)]},2)
}`;
const sub = family(15, "recursion", "a:small", "calls", tree);
const back = family(22, "recursion", "n:num", "calls", tree);
const dp = family(21, "recursion", "a:pos t:count", "table");
const table = `if(cap>24)throw Error("Keep table width at most 25.")
const cols=Array.from({length:cap+1},(_,i)=>i)
const rows=["∅", ...a.map((v,i)=>"#"+i+" · "+v)]
let prev=cols.map(w=>BASE)
trace("init","No items available yet",{rows,cols},2)
for(const w of cols)trace("base","Empty prefix",{vars:{w}},2,{at:[0,w],value:prev[w],deps:[]})
for(let i=1;i<=a.length;i++){
  const wt=a[i-1],curr=prev.slice()
  for(const w of cols){
    const deps=[[i-1,w]]
    if(w>=wt){
      deps.push([i-1,w-wt])
      curr[w]=UPDATE
    }
    trace("fill",w<wt?"Too heavy. Carry the preceding row.":"Compare skipping and including this item.",{vars:{i,w,wt}},2,{at:[i,w],value:curr[w],deps})
  }
  prev=curr
}`;
const possible = table
  .replace("BASE", "w===0")
  .replace("UPDATE", "prev[w]||prev[w-wt]");
const count = table
  .replace("BASE", "Number(w===0)")
  .replace("UPDATE", "prev[w]+prev[w-wt]");
const half = `const total=a.reduce((x,y)=>x+y,0),cap=Math.floor(total/2)\n`;
const reused = boards
  .filter((b) => ["word", "sudoku"].includes(b.id))
  .map((b): Pack => ({
    ...b,
    id: "p-" + b.id,
    view: "recursion",
    category: "Backtracking",
    format:
      b.id === "word"
        ? "Use rows of equal length, 1–8 rows and columns, and a nonempty word of up to 64 letters."
        : "Enter a 4×4 or 9×9 Sudoku with zeroes for blanks. Return the first solution, or null if impossible.",
    examples: [
      ...b.examples,
      b.id === "word"
        ? { input: { rows: ["X"], word: "X" }, expected: true }
        : { input: b.examples[0].expected, expected: b.examples[0].expected },
    ],
  }));
export const decisions = [
  ...[false, true].map((unique) =>
    sub(
      unique ? "unique-subsets" : "subsets",
      unique ? "Distinct subsets" : "Index subsets",
      "List " +
        (unique ? "distinct sorted subsets" : "all subsets by position") +
        " in depth-first preorder, extending each prefix in index order. Use up to five numbers.",
      "Only append indices after the last choice. " +
        (unique
          ? "Skip repeated siblings, but allow a duplicate at the next depth."
          : "Emit the current prefix before extending it."),
      "O(n·2ⁿ)",
      `if(a.length>5)throw Error("Use up to 5 items.")
${unique ? "a.sort((x,y)=>x-y)" : ""}
const out=[]
function visit(start,prefix){
  enter(prefix.join(",")||"∅")
  out.push(prefix)
  for(let i=start;i<a.length;i++){
    ${unique ? "if(i>start&&a[i]===a[i-1])continue" : ""}
    visit(i+1,[...prefix,a[i]])
  }
  leave()
}
visit(0,[])
return out`,
      [
        [[3, 3], unique ? [[], [3], [3, 3]] : [[], [3], [3, 3], [3]]],
        [[], [[]]],
        [
          [2, 4],
          [[], [2], [2, 4], [4]],
        ],
      ],
      undefined,
      "O(n² + output)",
    ),
  ),
  sub(
    "permutations",
    "Reorder a sequence",
    "Enumerate distinct permutations of up to four integers, in numeric lexicographic order.",
    "Remove each candidate for just one level. Equal sibling choices would create duplicate subtrees.",
    "O(n·n!)",
    `if(a.length>4)throw Error("Use at most four items.")
const out=[]
function go(rest,prefix){
  enter(prefix.at(-1)??"∅")
  if(!rest.length)out.push(prefix)
  rest.forEach((v,i)=>{
    if(!i||v!==rest[i-1])go(rest.filter((_,j)=>j!==i),[...prefix,v])
  })
  leave()
}
go(a.sort((x,y)=>x-y),[])
return out`,
    [
      [
        [3, 1],
        [
          [1, 3],
          [3, 1],
        ],
      ],
      [[], [[]]],
      [[1, 1], [[1, 1]]],
    ],
    undefined,
    "O(n² + output)",
  ),
  sub(
    "cases",
    "Letter case branches",
    "Vary the case of every ASCII letter in s, lowercase first. Preserve other symbols. Use up to five characters.",
    "Nonletters have one continuation. Letters have two disjoint continuations.",
    "O(n·2ⁿ)",
    `if(s.length>5)throw Error("Use at most five characters.")
const out=[]
function go(p){
  enter(p||"∅")
  if(p.length===s.length)out.push(p)
  else for(const c of new Set([s[p.length].toLowerCase(),s[p.length].toUpperCase()]))go(p+c)
  leave()
}
go("")
return out`,
    [
      ["A1", ["a1", "A1"]],
      ["", [""]],
      ["42", ["42"]],
    ],
    "s:text",
    "O(n² + output)",
  ),
  sub(
    "balanced",
    "Balanced parentheses",
    "Generate strings of n balanced pairs, opening first. Use 0–4 pairs.",
    "A close needs an unmatched opening. A prefix that violates this can never recover.",
    "O(n·4ⁿ) upper bound",
    `if(n>4)throw Error("Use at most four pairs.")
const out=[]
function go(p,l,r){
  enter(p.at(-1)||"∅")
  if(r===n)out.push(p)
  if(l<n)go(p+"(",l+1,r)
  if(r<l)go(p+")",l,r+1)
  leave()
}
go("",0,0)
return out`,
    [
      [2, ["(())", "()()"]],
      [0, [""]],
      [1, ["()"]],
    ],
    "n:count",
    "O(n² + output)",
  ),
  sub(
    "abbreviate",
    "Count skipped letters",
    "For up to five letters, replace each omitted run by its length. Explore keeping before skipping.",
    "Carry the unfinished skip count until a kept letter or the end forces a flush.",
    "O(n·2ⁿ)",
    `if(!/^[a-zA-Z]{0,5}$/.test(s))throw Error("Use up to five letters.")
const out=[]
function go(i,p,k){
  enter(k?"+"+k:p.at(-1)||"∅")
  const shown=p+(k||"")
  if(i===s.length)out.push(shown)
  else {go(i+1,shown+s[i],0);go(i+1,p,k+1)}
  leave()
}
go(0,"",0)
return out`,
    [
      ["go", ["go", "g1", "1o", "2"]],
      ["", [""]],
      ["Z", ["Z", "1"]],
    ],
    "s:text",
    "O(n² + output)",
  ),
  dp(
    "knapsack",
    "Pack once",
    "Weights a have corresponding profits v. Maximize profit at capacity t, using each item at most once.",
    "Read only the preceding row to avoid packing the same item twice.",
    "O(n·(t+1))",
    `if(v.length!==a.length)throw Error("Supply a profit for every item.")
const cap=t
${table.replace("BASE", "0").replace("UPDATE", "Math.max(prev[w],v[i-1]+prev[w-wt])")}
return prev[t]`,
    [
      [[2, 3, 4], [4, 6, 9], 5, 10],
      [[], [], 3, 0],
      [[2], [3], 4, 3],
    ],
    "a:pos v:nums t:count",
    "O(n+t)",
  ),
  dp(
    "partition",
    "Equal halves",
    "Can two disjoint groups of equal weight cover a? Total weight ≤49.",
    "An odd total cannot split evenly. For an even total, one half determines the other.",
    "O(n·(S+1))",
    half + possible + "\nreturn total%2===0 && prev[cap]",
    [
      [[1, 2, 3], true],
      [[], true],
      [[3], false],
    ],
    "a:pos",
    "O(n+S)",
  ),
  dp(
    "subset",
    "Exact sum",
    "Can a selection of these positive weights add up to t?",
    "Each true cell records a witness with or without the current weight.",
    "O(n·(t+1))",
    "const cap=t\n" + possible + "\nreturn prev[t]",
    [
      [[2, 5, 8], 7, true],
      [[], 0, true],
      [[2], 4, false],
    ],
    undefined,
    "O(n+t)",
  ),
  dp(
    "difference",
    "Balance two loads",
    "Divide weights into two groups minimizing the absolute gap. Total ≤49.",
    "The largest reachable sum below or at half the total minimizes the remaining gap.",
    "O(n·(S+1))",
    half + possible + "\nreturn total-2*prev.lastIndexOf(true)",
    [
      [[3, 7, 2], 2],
      [[], 0],
      [[5], 5],
    ],
    "a:pos",
    "O(n+S)",
  ),
  dp(
    "ways",
    "Count exact selections",
    "Count index subsets with sum t. Equal weights at different positions are distinct choices.",
    "Add counts because subsets that take the item cannot also skip it.",
    "O(n·(t+1))",
    "const cap=t\n" + count + "\nreturn prev[t]",
    [
      [[2, 2, 4], 4, 2],
      [[], 0, 1],
      [[2], 1, 0],
    ],
    undefined,
    "O(n+t)",
  ),
  dp(
    "signs",
    "Signed target",
    "Choose + or − for every weight. Count assignments reaching t. Keep total weight ≤24.",
    "Positive weights must sum to (total + target) / 2. Reject fractional or impossible targets.",
    "O(n·(S+1))",
    `const total=a.reduce((x,y)=>x+y,0)
if(total>24)throw Error("Total weight must not exceed 24.")
if(Math.abs(t)>total||(total+t)%2)return 0
const cap=(total+t)/2
${count}
return prev[cap]`,
    [
      [[1, 1, 1], 1, 3],
      [[], 0, 1],
      [[2], -2, 1],
    ],
    "a:pos t:num",
    "O(n+S)",
  ),
  ...reused,
  back(
    "combination",
    "Reusable summands",
    "List nondecreasing combinations summing to t ≤ 10 with unlimited use of the supplied positive numbers, smallest first.",
    "Recurse from the chosen index, so repetitions remain possible and smaller values stay excluded.",
    "O(n log n + t·(n+1)ᵗ)",
    `if(t>10)throw Error("Use t ≤ 10.")
const nums=[...new Set(a)].sort((x,y)=>x-y),out=[]
function go(start,rem,p){
 enter(rem)
 if(!rem)out.push(p)
 for(let i=start;i<nums.length&&nums[i]<=rem;i++)go(i,rem-nums[i],[...p,nums[i]])
 leave()
}
go(0,t,[])
return out`,
    [
      [[2, 3, 6], 6, [[2, 2, 2], [3, 3], [6]]],
      [[], 0, [[]]],
      [[4], 3, []],
    ],
    "a:pos t:count",
    "O(n+t²+output)",
  ),
  back(
    "factors",
    "Multiplicative partitions",
    "List factorizations of 1–120 into at least two factors above one in nondecreasing order. Emit a pair before refining its last factor.",
    "Stop at the square root of the remaining product. Larger first choices would reverse a pair.",
    "O(calls · (√n + log n))",
    `if(n<1||n>120)throw Error("Use 1–120.")
const out=[]
function go(x,min,p){
  enter(x)
  for(let i=min;i*i<=x;i++)if(x%i===0){
    out.push([...p,i,x/i])
    go(x/i,i,[...p,i])
  }
  leave()
}
go(n,2,[])
return out`,
    [
      [
        12,
        [
          [2, 6],
          [2, 2, 3],
          [3, 4],
        ],
      ],
      [1, []],
      [7, []],
    ],
    undefined,
    "O(log² n + output)",
  ),
  back(
    "split",
    "Unique pieces",
    "Cut up to seven characters into as many distinct nonempty pieces as possible. Return the maximum count.",
    "Track only pieces on the current branch. Undo the choice before trying a longer cut.",
    "O(n²·2ⁿ) upper bound",
    `if(s.length>7)throw Error("Use at most seven characters.")
const used=new Set()
let best=0
function go(i){
 enter(i)
 if(i===s.length)best=Math.max(best,used.size)
 for(let j=i+1;j<=s.length;j++){
   const part=s.slice(i,j)
   if(used.has(part))continue
   used.add(part);go(j);used.delete(part)
 }
 leave()
}
go(0)
return best`,
    [
      ["abac", 3],
      ["", 0],
      ["aa", 1],
    ],
    "s:text",
    "O(n)",
  ),
];
