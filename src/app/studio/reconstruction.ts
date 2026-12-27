import { define } from "./model.ts";
const grid = define(
  "Dynamic programming",
  "table",
  "#dp",
  "Use two ASCII strings a and b, each up to 16 characters.",
);
const prefix = `function solve({a,b}) {
  if(a.length>16||b.length>16||!/^[ -~]*$/.test(a+b))throw Error("Up to 16 ASCII characters per string.")
  const d=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0))
  trace("start","Each coordinate counts characters consumed.",{rows:["∅",...a],cols:["∅",...b]},1)
  for(let i=0;i<=a.length;i++)for(let j=0;j<=b.length;j++){
    const deps=[],same=i>0&&j>0&&a[i-1]===b[j-1]
`;
const record = `
    trace("write",!i||!j?"Seed the empty prefix":same?"Characters agree. Read the diagonal.":"Compare alternatives.",{vars:{i,j,value:d[i][j]}},!i||!j?2:3,{at:[i,j],value:d[i][j],deps})
  }
  let i=a.length,j=b.length
`;
export const reconstruction = [
  grid(
    "align",
    "Longest common subsequence · recover a witness",
    "O(mn)",
    "O(mn)",
    "Return one longest sequence that appears in order in both strings, allowing gaps.",
    "Define d[i,j] on prefixes of lengths i and j. Matching final characters can end an optimal subsequence. Otherwise the last character of at least one prefix must be skipped. Choose the better of the two shorter prefixes. Trace backward to recover the characters in reverse.",
    "Substrings must be consecutive. A subsequence can skip positions. On a tie this implementation moves up.",
    "Try AB and BA. Change the tie rule to move left. Does the length change?",
    "Label the two prefixes|Seed row and column zero|Match diagonally or maximize over up and left|Walk backward, recording diagonal matches",
    prefix +
      `
    if(i&&j){
      if(same){d[i][j]=d[i-1][j-1]+1;deps.push([i-1,j-1])}
      else {d[i][j]=Math.max(d[i-1][j],d[i][j-1]);deps.push([i-1,j],[i,j-1])}
    }` +
      record +
      `
  const result=[]
  while(i&&j){
    const active=[i*(b.length+1)+j]
    if(a[i-1]===b[j-1]){result.push(a[--i]);j--}
    else if(d[i-1][j]>=d[i][j-1])i--
    else j--
    trace("recover","Continue at ["+i+","+j+"]",{active,vars:{i,j,reversed:result}},4)
  }
  return result.reverse().join("")
}`,
    [{ a: "ABCBDAB", b: "BDCABA" }, "BCBA"],
    [{ a: "AB", b: "BA" }, "A"],
    [{ a: "", b: "test" }, ""],
  ),
  grid(
    "levenshtein",
    "Edit distance · recover changes",
    "O(mn)",
    "O(mn)",
    "Find the fewest single-character insertions, deletions or replacements needed to convert a into b.",
    "Deleting the last source character reads the cell above. An insertion reads the cell to the left. Replacement reads the diagonal. Equal characters need no edit. The cheapest valid predecessor plus its edit cost gives the optimal distance because every edit script ends in one of these actions.",
    "Converting an empty prefix to a prefix of length j costs j insertions. Only the origin has zero cost on both axes.",
    "Convert kitten into sitting. Read the recovered edits from the end toward the beginning.",
    "Label source and target prefixes|Seed empty-string costs|Match or choose the cheapest edit|Walk backward through one optimal script",
    prefix +
      `
    if(!i||!j)d[i][j]=i+j
    else if(same){d[i][j]=d[i-1][j-1];deps.push([i-1,j-1])}
    else {
      d[i][j]=1+Math.min(d[i-1][j-1],d[i][j-1],d[i-1][j])
      deps.push([i-1,j-1],[i,j-1],[i-1,j])
    }` +
      record +
      `
  const edits=[]
  while(i||j){
    const active=[i*(b.length+1)+j]
    let action
    if(i&&j&&a[i-1]===b[j-1]){action="Keep "+a[--i];j--}
    else {
      if(i&&j&&d[i][j]===1+d[i-1][j-1]) action="Replace "+a[--i]+" with "+b[--j]
      else if(i&&d[i][j]===1+d[i-1][j])action="Delete "+a[--i]
      else action="Insert "+b[--j]
      edits.push(action)
    }
    trace("recover",action,{active,vars:{i,j,reverseEdits:edits}},4)
  }
  return d[a.length][b.length]
}`,
    [{ a: "kitten", b: "sitting" }, 3],
    [{ a: "", b: "x" }, 1],
    [{ a: "ab", b: "ab" }, 0],
    [{ a: "ab", b: "ba" }, 2],
  ),
  define(
    "Dynamic programming",
    "table",
    "#knapsack",
    "Supply up to 10 [weight,value] pairs with positive integer weights, nonnegative values and capacity 0–24. Return the optimal value.",
  )(
    "pack",
    "0/1 knapsack · pick the items",
    "O(n(W+1))",
    "O(n(W+1))",
    "Decide which items to carry home when every item is unique.",
    "The row index limits how many items are available. Either skip the newest item or pay its weight and take its value. Both alternatives use the previous row, which prevents reuse. Walk upward and record items where the value strictly improved.",
    "Reading from the current row after taking an item allows reuse. That solves unbounded knapsack.",
    "Increase capacity from 4 to 5. Why can the previous winning item disappear?",
    "Index the columns by capacity|No items gives zero|Compare skipping with taking|Follow strict improvements",
    `function solve({items,capacity}){
  if(capacity<0||capacity>24||items.length>10||items.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isInteger)||p[0]<1||p[1]<0))throw Error("Check capacities, weights and values.")
  const cols=Array.from({length:capacity+1},(_,i)=>i)
  const rows=["∅",...items.map(([w,v])=>w+" · "+v)]
  trace("start","Each row adds one item (weight · value).",{rows,cols},1)
  const d=rows.map(()=>cols.map(()=>0))
  for(let i=0;i<rows.length;i++)for(const c of cols){
    const deps=[]
    let message="With no items the value is zero"
    if(i){
      const [w,v]=items[i-1]
      d[i][c]=d[i-1][c];deps.push([i-1,c]);message="No room. Skip this item."
      if(w<=c){
        const take=v+d[i-1][c-w]
        message="Take for "+take+" or skip for "+d[i][c]
        d[i][c]=Math.max(take,d[i][c]);deps.push([i-1,c-w])
      }
    }
    trace("write",message,{vars:{i,c,value:d[i][c]}},i?3:2,{at:[i,c],value:d[i][c],deps})
  }
  const picked=[]
  let c=capacity
  for(let i=items.length;i>0;i--){
    const active=[i*cols.length+c],take=d[i][c]>d[i-1][c]
    if(take){picked.push(i-1);c-=items[i-1][0]}
    trace("recover",(take?"Pack":"Leave")+" item "+(i-1),{active,vars:{picked,remaining:c}},4)
  }
  return d[items.length][capacity]
}`,
    [
      {
        items: [
          [2, 4],
          [3, 5],
          [4, 7],
        ],
        capacity: 4,
      },
      7,
    ],
    [
      {
        items: [
          [2, 4],
          [3, 5],
          [4, 7],
        ],
        capacity: 5,
      },
      9,
    ],
    [{ items: [], capacity: 4 }, 0],
    [{ items: [[2, 4]], capacity: 6 }, 4],
  ),
  define(
    "Dynamic programming",
    "table",
    "#recursion #lesson/fib",
    "Supply an integer from 0 to 32. F(0) = 0 and F(1) = 1.",
  )(
    "memo",
    "Fibonacci · memoization",
    "O(n)",
    "O(n)",
    "Let recursive calls share a cache. A repeated question can return immediately.",
    "Each call reduces n until a base case or a cached result is reached. Each non-base state is computed once and reads two smaller states. The active stack still grows linearly. A bottom-up loop can use just two numbers if earlier results are unnecessary.",
    "A cache entry can contain zero. Check membership explicitly.",
    "Compare calls for n = 7 with the uncached recursion tree. Where is the first cache hit?",
    "Push the pending call|Look up the argument|Store the base case or sum|Return and pop",
    `function solve(n){
  if(n<0||n>32)throw Error("Choose n from 0 to 32.")
  const memo=[],stack=[],cols=Array.from({length:n+1},(_,i)=>i)
  let hits=0
  function fib(k){
    stack.push(k)
    trace("call","Request F("+k+")",{stack,rows:["F"],cols,active:[k],vars:{k,hits}},1)
    if(memo[k]!==undefined){
      hits++
      trace("hit","Read the cached answer",{vars:{k,hits,value:memo[k]}},2)
    }else{
      const value=k<2?k:fib(k-1)+fib(k-2)
      memo[k]=value
      trace("write",k<2?"Base case":"Store the sum",{active:[k],vars:{k,value,hits}},3,{at:[0,k],value,deps:k<2?[]:[[0,k-1],[0,k-2]]})
    }
    stack.pop()
    trace("return","F("+k+") = "+memo[k],{stack,active:[k],vars:{k,hits,value:memo[k]}},4)
    return memo[k]
  }
  return fib(n)
}`,
    [7, 13],
    [0, 0],
    [1, 1],
    [32, 2178309],
  ),
];
