import { define } from "./model.ts";
const table = define(
  "Dynamic programming",
  "table",
  "#lesson/fib #dp",
  "Use the JSON shape shown in the example. Integer capacities up to 30.",
);
const helper = `
  const range=n=>Array.from({length:n},(_,i)=>i)
  function cell(i,j,value,deps=[],message="Fill state") {
    trace("write",message+" → "+value,{vars:{row:i,column:j,value}},deps.length?3:2,
      {at:[i,j],value,deps})
  }
`;
const dp = (args: string, body: string) =>
  "function solve(" + args + ") {" + helper + body + "\n}";
const weights = `
  if (!Number.isInteger(target)||target<0||target>30||a.length>10||
      a.some(x=>!Number.isInteger(x)||x<1)) throw Error("Use up to ten positive integers and target 0–30.")
`;
export const tables = [
  table(
    "coins",
    "Coin change · minimum count",
    "O(nt)",
    "O(t)",
    "Make a target amount with the fewest reusable coins.",
    "Let d[s] be the best count for sum s. Remove the final coin c to get an optimal solution for s−c, or replace that prefix with a better one. Store the last choice to rebuild a witness.",
    "Initialize unreachable sums to infinity. Zero coins can form only zero.",
    "Remove the 1 coin and try making 7.",
    "Create amount columns|Seed zero or mark unreachable|Minimize 1 + d[s−c]|Follow chosen coins",
    dp(
      "{a,target}",
      weights +
        `
  const d=range(target+1).map(()=>Infinity), last=[]
  trace("start","Columns are amounts",{rows:["coins"],cols:range(target+1)},1)
  d[0]=0; cell(0,0,0)
  for (let s=1;s<=target;s++) {
    const deps=[]
    for (const c of a) if (c<=s) {
      deps.push([0,s-c])
      if (d[s-c]+1<d[s]) {d[s]=d[s-c]+1;last[s]=c}
    }
    cell(0,s,d[s]===Infinity?"∞":d[s],deps,"Try every final coin")
  }
  const chosen=[]
  for (let s=target;last[s];s-=last[s]) chosen.push(last[s])
  trace("return","Reconstruct a minimum multiset",{vars:{chosen}},4)
  return d[target]===Infinity?-1:d[target]`,
    ),
    [{ a: [1, 3, 4], target: 6 }, 2],
    [{ a: [2, 4], target: 7 }, -1],
    [{ a: [], target: 0 }, 0],
  ),
  table(
    "lis",
    "Longest increasing subsequence",
    "O(n²)",
    "O(n)",
    "Find a longest strictly rising subsequence, allowing gaps.",
    "State i is the longest chain ending exactly at i. Every earlier smaller value offers its chain plus one. The best chain may end before the last index.",
    "Equal values cannot extend a strictly increasing chain.",
    "Change one value to create ties. Inspect the reconstructed witness.",
    "Label positions|Seed singleton chains|Extend eligible predecessors|Follow parents from a maximum",
    dp(
      "a",
      `
  if (a.length>24) throw Error("Use at most 24 values.")
  const d=a.map(()=>1), parent=a.map(()=>-1)
  trace("start","Columns show index and value",{rows:["length"],cols:a.map((v,i)=>i+"·"+v)},1)
  let best=-1
  for (let i=0;i<a.length;i++){
    const deps=[]
    for (let j=0;j<i;j++) if (a[j]<a[i]) {
      deps.push([0,j])
      if(d[j]+1>d[i]){d[i]=d[j]+1;parent[i]=j}
    }
    if(best<0||d[i]>d[best])best=i
    cell(0,i,d[i],deps,"Best chain ending at "+a[i])
  }
  const chain=[]
  for(let i=best;i>=0;i=parent[i])chain.unshift(a[i])
  trace("return","Read parent links in reverse",{vars:{chain,parent}},4)
  return chain.length`,
    ),
    [[3, 1, 5, 2, 6, 4, 9], 4],
    [[4, 4, 4], 1],
    [[], 0],
  ),
  table(
    "subset",
    "Subset sum",
    "O(nt)",
    "O(nt)",
    "Pick each number at most once to form an exact sum.",
    "Row i represents the first i items. Each column either inherits feasibility from the previous row or uses the new value and looks up the remaining sum one row above.",
    "Reading from the same row accidentally permits unlimited copies.",
    "Try one 3 and a target of 6. Explain why the answer is false.",
    "Allocate prefix × sum|Set only zero feasible|Skip OR take from previous row|Recover one subset",
    dp(
      "{a,target}",
      weights +
        `
  trace("start","Rows add one item. Columns are sums.",{rows:["∅",...a],cols:range(target+1)},1)
  const d=[range(target+1).map(j=>j===0)]
  d[0].forEach((v,j)=>cell(0,j,+v))
  for(let i=1;i<=a.length;i++){
    const x=a[i-1];d[i]=[]
    for(let j=0;j<=target;j++){
      const deps=[[i-1,j]]
      if(j>=x)deps.push([i-1,j-x])
      d[i][j]=deps.some(([r,c])=>d[r][c])
      cell(i,j,+d[i][j],deps,"Skip or take "+x)
    }
  }
  const chosen=[]
  if(d[a.length][target])for(let i=a.length,s=target;i;i--)
    if(!d[i-1][s]) {chosen.push(a[i-1]);s-=a[i-1]}
  trace("return","Trace one witness if reachable",{vars:{chosen}},4)
  return d[a.length][target]`,
    ),
    [{ a: [2, 4, 7, 8], target: 9 }, true],
    [{ a: [3], target: 6 }, false],
  ),
  table(
    "grid",
    "Grid DP · blocked paths",
    "O(rc)",
    "O(rc)",
    "Count ways from top left to bottom right using only right and down steps.",
    "At a free cell the final move came from above or left. Those two path sets are disjoint. Walls contribute zero even if an adjacent state has paths.",
    "A blocked origin overrides the usual base case of one.",
    "Block the center of a 3×3 board and count the remaining paths.",
    "Set row and column labels|Seed origin and walls|Add left and upper counts|Read the lower-right corner",
    dp(
      "grid",
      `
  const r=grid.length,c=grid[0]?.length
  if(!r||!c||r>12||c>12||grid.some(row=>row.length!==c||/[^.#]/.test(row)))throw Error("Use a 1–12 by 1–12 rectangle of . and #.")
  trace("start","A # blocks all incoming paths",{rows:range(r),cols:range(c)},1)
  const d=grid.map(()=>[])
  for(let i=0;i<r;i++) for(let j=0;j<c;j++){
    const wall=grid[i][j]==="#",deps=[]
    if(!wall&&i)deps.push([i-1,j])
    if(!wall&&j)deps.push([i,j-1])
    d[i][j]=wall?0:!i&&!j?1:deps.reduce((s,[x,y])=>s+d[x][y],0)
    cell(i,j,wall?"#":d[i][j],deps,wall?"Blocked":"Paths to this cell")
  }
  return d[r-1][c-1]`,
    ),
    [["....", ".#..", "...."], 4],
    [["#"], 0],
    [["..", ".."], 2],
  ),
  table(
    "matrix",
    "Matrix chain multiplication",
    "O(n³)",
    "O(n²)",
    "Choose parentheses to minimize scalar multiplications without changing matrix order.",
    "For dimensions p, matrix i has shape p[i] × p[i+1]. Splitting after k costs the two subchains plus p[i]p[k+1]p[j+1]. Increasing interval length guarantees both children are ready.",
    "The cheapest immediate multiplication can force a much bigger later product.",
    "Compare the two orders for [10,30,5,60].",
    "Label matrices|Single matrices cost zero|Try every final split|Rebuild parentheses",
    dp(
      "p",
      `
  const n=p.length-1
  if(n<1||n>9||p.some(v=>!Number.isInteger(v)||v<1||v>1000))throw Error("Use 2–10 dimensions from 1 to 1000.")
  const names=range(n).map(i=>"A"+i),d=names.map(()=>[]),split=names.map(()=>[])
  trace("start","Upper triangle holds interval costs",{rows:names,cols:names},1)
  for(let i=0;i<n;i++)cell(i,i,d[i][i]=0)
  for(let len=2;len<=n;len++)for(let i=0;i+len<=n;i++){
    const j=i+len-1,deps=[]
    d[i][j]=Infinity
    for(let k=i;k<j;k++){
      const cost=d[i][k]+d[k+1][j]+p[i]*p[k+1]*p[j+1]
      deps.push([i,k],[k+1,j])
      if(cost<d[i][j]){d[i][j]=cost;split[i][j]=k}
    }
    cell(i,j,d[i][j],deps,"Split after A"+split[i][j])
  }
  function order(i,j){const k=split[i][j];return i===j?names[i]:"("+order(i,k)+order(k+1,j)+")"}
  trace("return","Optimal order",{vars:{order:order(0,n-1)}},4)
  return d[0][n-1]`,
    ),
    [[10, 30, 5, 60], 4500],
    [[5, 10], 0],
    [[40, 20, 30, 10, 30], 26000],
  ),
  table(
    "mask",
    "Bitmask DP · assignment",
    "O(n·2ⁿ)",
    "O(2ⁿ)",
    "Assign distinct jobs to workers for minimum total cost.",
    "One bit per job records availability. A mask of k used jobs represents exactly the first k workers. Remove one set bit to try each possible last assignment.",
    "Masks with the same number of bits can leave very different jobs available.",
    "Increase one cheap assignment and find the next optimal matching.",
    "Label masks|Empty assignment costs zero|Remove each used job in turn|Follow choices backward",
    dp(
      "cost",
      `
  const n=cost.length
  if(n<1||n>6||cost.some(r=>r.length!==n))throw Error("Use a square cost matrix up to 6 × 6.")
  const cols=range(1<<n).map(x=>x.toString(2).padStart(n,"0")), d=[0], choice=[]
  trace("start","Rightmost bit is job zero",{rows:["cost"],cols},1)
  cell(0,0,0)
  for(let m=1;m<1<<n;m++){
    const i=cols[m].split("1").length-2,deps=[]
    d[m]=Infinity
    for(let j=0;j<n;j++)if(m>>j&1){
      const prev=m^(1<<j),v=d[prev]+cost[i][j]
      deps.push([0,prev])
      if(v<d[m]){d[m]=v;choice[m]=j}
    }
    cell(0,m,d[m],deps,"Worker "+i+" takes job "+choice[m])
  }
  const jobs=[]
  for(let m=d.length-1;m;m^=1<<choice[m])jobs.unshift(choice[m])
  trace("return","Jobs in worker order",{vars:{jobs}},4)
  return d.at(-1)`,
    ),
    [
      [
        [9, 2, 7],
        [6, 4, 3],
        [5, 8, 1],
      ],
      9,
    ],
    [[[7]], 7],
  ),
  table(
    "digit",
    "Digit DP · bounded sums",
    "O(10·digits·target)",
    "O(digits·target)",
    "Count integers from zero through a bound with a given digit sum.",
    "A tight prefix must respect the next bound digit. A smaller prefix can use all ten digits. Keep the remaining sum in a memoized state, including leading zeroes.",
    "Never merge tight and free states with the same remaining sum.",
    "Count the numbers up to 25 whose digits sum to 4.",
    "Seed digit position, sum and tight flag|Finish only at sum zero|Accumulate suffix counts|Reuse cached states",
    dp(
      "{bound,target}",
      `
  if(!Number.isInteger(bound)||bound<0||bound>99999||!Number.isInteger(target)||target<0||target>12)throw Error("Bound 0–99999 and sum 0–12.")
  const digits=String(bound).split("").map(Number),memo=new Map()
  trace("start","Rows show position and prefix constraint",{rows:range(digits.length+1).flatMap(i=>[i+" free",i+" tight"]),cols:range(target+1)},1)
  function count(i,s,tight){
    const r=2*i+(+tight),key=r+","+s
    if(memo.has(key)){
      trace("hit","Reuse "+key,{vars:{i,s,tight}},4)
      return memo.get(key)
    }
    let total=0
    const deps=[]
    if(i===digits.length) total=+(s===0)
    else for(let d=0;d<=Math.min(s,tight?digits[i]:9);d++){
      const next=tight&&d===digits[i]
      deps.push([2*(i+1)+(+next),s-d])
      total+=count(i+1,s-d,next)
    }
    cell(r,s,total,deps,"Count valid suffixes")
    memo.set(key,total)
    return total
  }
  return count(0,target,true)`,
    ),
    [{ bound: 25, target: 4 }, 3],
    [{ bound: 0, target: 0 }, 1],
  ),
  ...["Unbounded knapsack", "Rod cutting"].map((name, i) =>
    table(
      i ? "rod" : "unbounded",
      name,
      "O(nt)",
      "O(t)",
      "Maximize value with reusable pieces of integer size.",
      "A final piece of size w and price p leaves capacity s−w. Read the already completed smaller capacity and add p. With unit-length pieces available and positive prices every optimal rod is fully sold.",
      "The model permits unused capacity. Include a length-one piece for standard rod cutting.",
      "Compare repeated small pieces with a single large piece.",
      "Initialize capacity columns|Zero capacity gives zero|Try each piece that fits|Recover the chosen sizes",
      dp(
        "{a,prices,target}",
        weights +
          `
  if(a.length!==prices.length)throw Error("Supply one price per size.")
  const d=[0],take=[]
  trace("start","Columns are available sizes",{rows:["value"],cols:range(target+1)},1)
  cell(0,0,0)
  for(let s=1;s<=target;s++){
    d[s]=0
    const deps=[]
    a.forEach((w,i)=>{
      if(w>s)return
      deps.push([0,s-w])
      if(d[s-w]+prices[i]>d[s]){d[s]=d[s-w]+prices[i];take[s]=w}
    })
    cell(0,s,d[s],deps)
  }
  const sizes=[]
  for(let s=target;take[s];s-=take[s])sizes.push(take[s])
  trace("return","Selected sizes",{vars:{sizes}},4)
  return d[target]`,
      ),
      [{ a: [1, 2, 3, 4], prices: [1, 5, 8, 9], target: 4 }, 10],
      [{ a: [1], prices: [2], target: 0 }, 0],
    ),
  ),
];
