import { define } from "./model.ts";
const sequence = define(
  "Searching",
  "sequence",
  "#lesson/binary",
  "Sorted integer array a and target t. At most 50 entries.",
);
const searches = [
  [
    "jump",
    "Jump search",
    "O(√n)",
    "Probe block ends, then scan only the first viable block.",
    "A block ending below the target contains no possible answer. A stride near √n balances block probes and the final linear scan.",
    "Clamp the last block when n is not a square.",
    `
 const step=Math.max(1,Math.floor(Math.sqrt(a.length)))
 while(l<=r){
   const end=Math.min(l+step-1,r)
   if(probe(end)>=t){r=end;break}
   l=end+1
 }
 while(l<=r){if(probe(l)===t)return l;l++}
 return -1`,
  ],
  [
    "interpolation",
    "Interpolation search",
    "O(n) worst",
    "Estimate the target position from the endpoint values.",
    "With near-uniform spacing a numeric fraction predicts rank. Every failed probe still removes at least one element. Skewed spacing can force linear progress.",
    "A constant segment needs a separate branch to avoid division by zero.",
    `
 while(l<=r&&a[l]<=t&&t<=a[r]){
   const m=a[l]===a[r]?l:l+Math.floor((r-l)*(t-a[l])/(a[r]-a[l]))
   const x=probe(m)
   if(x===t)return m
   if(x<t)l=m+1;else r=m-1
 }
 return -1`,
  ],
  [
    "exponential",
    "Exponential search",
    "O(log n)",
    "Double the probe distance until the target is bracketed.",
    "Once a probe reaches the target or exceeds the end, binary search just the remaining bracket. The work depends logarithmically on the insertion position.",
    "Keep the upper probe in the bracket when it equals the target.",
    `
 let i=1
 while(i<a.length&&probe(i)<t){l=i+1;i*=2}
 r=Math.min(r,i)
 while(l<=r){
   const m=(l+r)>>1,v=probe(m)
   if(v===t)return m
   if(v<t)l=m+1;else r=m-1
 }
 return -1`,
  ],
  [
    "ternary",
    "Ternary search · sorted keys",
    "O(log n)",
    "Cut a sorted search range into thirds.",
    "Two comparisons locate the only third that could still contain the key. The range shrinks geometrically, though binary search can use fewer probes.",
    "This variant searches sorted keys. A unimodal maximum requires a different rule.",
    `
 while(l<=r){
   const d=Math.floor((r-l)/3),i=l+d,j=r-d
   const x=probe(i)
   if(x===t)return i
   if(t<x){r=i-1;continue}
   const y=probe(j)
   if(t===y)return j
   if(t>y)l=j+1;else{l=i+1;r=j-1}
 }
 return -1`,
  ],
].map(([id, name, cost, idea, why, trap, body]) =>
  sequence(
    id,
    name,
    cost,
    "O(1)",
    idea,
    why,
    trap,
    "Find a target immediately outside the endpoints. How many probes survive?",
    "Validate sorted input|Probe an index|Discard impossible positions|Report a match or −1",
    `function solve({a,t}){
 if(a.length>50||[...a,t].some(x=>!Number.isInteger(x)||Math.abs(x)>1000000)||a.some((x,i)=>i&&x<a[i-1]))throw Error("Use up to 50 sorted integers within ±1,000,000.")
 let l=0,r=a.length-1,iteration=0
 trace("start","All positions are candidates",{values:a,vars:{t}},1)
 function probe(mid){
   iteration++
   trace("compare","Compare "+a[mid]+" with "+t,{active:[mid],fixed:a.map((_,i)=>i).filter(i=>i<l||i>r),vars:{l,r,mid,iteration,t}},2)
   return a[mid]
 }
 function search(){${body}
 }
 const result=search()
 trace("finish",result<0?"No match":"Found at index "+result,{active:result<0?[]:[result],vars:{result,iteration}},4)
 return result
}`,
    [{ a: [-3, 1, 2, 5, 9, 12, 18, 30], t: 12 }, 5],
    [{ a: [], t: 0 }, -1],
    [{ a: [2, 2], t: 3 }, -1],
  ),
);
const calls = define(
  "Recursion",
  "calls",
  "#recursion",
  "Choose a small integer n. Generation tasks accept n ≤ 4.",
);
const callHead = `function solve(n){
 const stack=[],nodes=[],edges=[],ids=[],out=[]
 function enter(name){
   const id=nodes.length
   if(ids.length)edges.push([ids.at(-1),id])
   ids.push(id);stack.push(name);nodes.push(name)
   trace("call","Enter "+name,{nodes,edges,stack,current:[id]},1)
 }
 function leave(value){
   const i=ids.pop()
   stack.pop()
   trace("return","Return "+value,{stack,current:[i],vars:{value}},4)
   return value
 }
`;
const matching = define(
  "Strings",
  "text",
  "#lesson/linear",
  "Use ASCII text and pattern. Nonempty patterns only.",
);
const matchHead = `function solve({text,pattern:p}){
 const n=text.length,m=p.length
 if(!m||n>80||m>32)throw Error("Text up to 80, pattern 1–32.")
 const matches=[]
 trace("start","Find every match",{values:text.split(""),aux:p.split("")},1)
 function inspect(i,j){
   trace("compare",text[i]+" vs "+p[j],{active:[i],vars:{i,j,start:i-j,matches}},2)
 }
`;
export const explore = [
  ...searches,
  sequence(
    "answer",
    "Binary search on answer",
    "O(n log S)",
    "O(1)",
    "Find the smallest capacity that ships ordered parcels in t days.",
    "Greedily load the longest possible prefix each day. This minimizes days for fixed capacity since taking fewer parcels cannot improve the remaining suffix. Feasibility stays true as capacity increases up to the sum S.",
    "Never start below the heaviest parcel. Input order is fixed here and need not be sorted.",
    "Try t = 1, then t equal to the parcel count.",
    "Bound the capacity|Count days greedily|Cut the capacity range|Return first feasible value",
    `function solve({a,t}){
 if(!a.length||!Number.isInteger(t)||t<1||a.some(x=>!Number.isInteger(x)||x<1||x>10000))throw Error("Positive weights up to 10000 and at least one day.")
 let l=Math.max(...a),r=a.reduce((s,x)=>s+x)
 trace("start","Bound by maximum and sum",{values:a,vars:{l,r,t}},1)
 while(l<r){
   const mid=Math.floor((l+r)/2)
   let days=1,load=0
   const labels=[]
   for(const w of a){
     if(load+w>mid){days++;load=0}
     load+=w;labels.push(days)
   }
   trace("pack","Labels show shipping day",{labels,vars:{mid,days,t}},2)
   if(days<=t)r=mid;else l=mid+1
   trace("cut","Keep capacities "+l+"…"+r,{vars:{l,r}},3)
 }
 return l
}`,
    [{ a: [3, 2, 2, 4, 1, 4], t: 3 }, 6],
    [{ a: [5], t: 1 }, 5],
  ),
  calls(
    "factorial",
    "Factorial",
    "O(n)",
    "O(n)",
    "Count ways to arrange n distinct objects.",
    "Choose one of n first objects, then arrange the remaining n−1. Each suspended multiplication waits for a smaller result. The empty arrangement contributes one.",
    "Zero factorial is one. Larger products can exceed exact integer precision.",
    "Trace how the pending multipliers unwind for n = 4.",
    "Push n!|Stop at zero|Multiply by the smaller factorial|Return to caller",
    callHead +
      `
 if(!Number.isInteger(n)||n<0||n>16)throw Error("Use n = 0–16.")
 function f(k){
   enter(k+"!")
   if(!k){trace("base","One empty order",{},2);return leave(1)}
   const v=f(k-1)
   trace("multiply",k+" × "+v,{current:ids.slice(-1),vars:{k,v}},3)
   return leave(k*v)
 }
 return f(n)
}`,
    [4, 24],
    [0, 1],
  ),
  calls(
    "hanoi",
    "Tower of Hanoi",
    "O(2ⁿ)",
    "O(n) stack",
    "Move a stack of disks using one spare peg.",
    "Move n−1 disks to the spare peg. The largest disk can now move directly. Move the smaller stack onto it. Thus T(n)=2T(n−1)+1.",
    "The spare peg changes role in each child call.",
    "Count moves for four disks. Can you explain the extra one?",
    "Enter subproblem|Move smaller tower aside|Transfer disk|Return",
    callHead +
      `
 if(!Number.isInteger(n)||n<1||n>5)throw Error("Choose 1–5 disks.")
 const pegs={A:Array.from({length:n},(_,i)=>n-i),B:[],C:[]}
 let moves=0
 function move(k,a,b,c){
   enter(k+a+b)
   if(k>1)move(k-1,a,c,b)
   pegs[b].push(pegs[a].pop());moves++
   trace("move","Disk "+k+" from "+a+" to "+b,{vars:{...pegs,moves},current:ids.slice(-1)},3)
   if(k>1)move(k-1,c,b,a)
   leave(k)
 }
 move(n,"A","C","B")
 return moves
}`,
    [3, 7],
    [1, 1],
  ),
  ...["Permutations", "Subsets", "Combinations"].map((name, k) =>
    calls(
      name.toLowerCase(),
      name + (k === 2 ? " · pairs" : ""),
      "O(n·" + (k === 0 ? "n!" : k === 1 ? "2ⁿ" : "n²") + ")",
      "O(n) stack",
      [
        "List all orders of distinct digits.",
        "List each subset, including the empty set.",
        "List every unordered pair of distinct digits.",
      ][k],
      "A prefix determines all legal continuations. " +
        (k === 0
          ? "Track used digits to avoid reusing them within a permutation."
          : "Only choose larger digits next, so each set has a unique increasing representation."),
      "Undo the final choice before exploring another branch.",
      "Trace n = 3 and predict the number of accepted prefixes.",
      "Enter prefix|Record valid output|Choose then undo|Return from branch",
      callHead +
        `
 if(!Number.isInteger(n)||n<0||n>4)throw Error("Choose 0–4.")
 function visit(prefix){
   enter(prefix||"∅")
   if(${["prefix.length===n", "true", "prefix.length===2"][k]}){
     out.push(prefix)
     trace("accept","Record "+(prefix||"∅"),{vars:{out}},2)
     ${k === 1 ? "" : "return leave(prefix)"}
   }
   for(let i=${k === 0 ? "1" : "Number(prefix.at(-1)||0)+1"};i<=n;i++){
     if(prefix.includes(String(i)))continue
     visit(prefix+i)
     trace("undo","Backtrack to "+(prefix||"∅"),{current:ids.slice(-1)},3)
   }
   leave(prefix)
 }
 visit("")
 return out.length
}`,
      [3, [6, 8, 3][k]],
      [2, [2, 4, 1][k]],
    ),
  ),
  matching(
    "kmp",
    "Knuth–Morris–Pratt",
    "O(n + m)",
    "O(m)",
    "Reuse matched prefixes after a mismatch.",
    "The failure table holds the length of the longest proper prefix that is also a suffix. Falling back preserves that many matched characters. The text cursor never retreats, and each fallback spends a previous advance.",
    "After a full match, fall back through the failure table so overlaps survive.",
    "Find all occurrences of aaa in aaaaa.",
    "Build prefix lengths|Compare the next characters|Fallback without consuming text|Report a full match",
    matchHead +
      `
 const pi=Array(m).fill(0)
 for(let i=1,j=0;i<m;i++){
   while(j&&p[i]!==p[j])j=pi[j-1]
   if(p[i]===p[j])j++
   pi[i]=j
   trace("prefix","Border length at "+i+" is "+j,{vars:{pi}},1)
 }
 for(let i=0,j=0;i<n;){
   inspect(i,j)
   if(text[i]===p[j]){i++;j++}
   else if(j){j=pi[j-1];trace("fallback","Keep "+j+" characters",{vars:{pi,i,j}},3)}
   else i++
   if(j===m){
     matches.push(i-m);j=pi[j-1]
     trace("match","Record start "+(i-m),{vars:{matches,j}},4)
   }
 }
 return matches
}`,
    [{ text: "abababaca", pattern: "ababa" }, [0, 2]],
    [{ text: "aaaa", pattern: "aa" }, [0, 1, 2]],
    [{ text: "", pattern: "x" }, []],
  ),
  matching(
    "naive",
    "Naive pattern matching",
    "O(nm)",
    "O(1) excluding output",
    "Try every possible starting position.",
    "Each alignment is independent. The first unequal character rules it out, so later characters in that alignment can be skipped.",
    "Include the final start at n−m. A match may overlap the previous match.",
    "Use a repeated character to force long failed comparisons.",
    "Align the pattern|Compare characters|Stop at mismatch|Record a full match",
    matchHead +
      `
 for(let s=0;s<=n-m;s++){
   let j=0
   while(j<m){inspect(s+j,j);if(text[s+j]!==p[j])break;j++}
   if(j===m){matches.push(s);trace("match","Found at "+s,{vars:{matches}},4)}
 }
 return matches
}`,
    [{ text: "banana", pattern: "ana" }, [1, 3]],
    [{ text: "hi", pattern: "hello" }, []],
  ),
  matching(
    "rabin",
    "Rabin–Karp",
    "O(nm) worst",
    "O(1) excluding output",
    "Filter candidate windows with a rolling polynomial value.",
    "Remove the leading character times the highest base power, multiply by the base, then append the incoming character. Verify exact equality when the two values agree.",
    "Different strings can map to the same number. A hash match alone proves nothing.",
    "Try overlapping matches in banana.",
    "Seed two rolling values|Check the current window|Verify equal values|Roll forward",
    matchHead +
      `
 let target=0,hash=0,power=1
 const mod=1009,b=31
 if(n<m)return []
 for(let i=0;i<m;i++){
   target=(target*b+p.charCodeAt(i))%mod
   hash=(hash*b+text.charCodeAt(i))%mod
   if(i)power=power*b%mod
 }
 for(let i=0;i<=n-m;i++){
   trace("window","Check rolling value",{active:Array.from({length:m},(_,j)=>i+j),vars:{hash,target,i}},2)
   if(hash===target&&text.startsWith(p,i)){
     matches.push(i);trace("match","Verified characters",{vars:{matches}},3)
   }
   if(i<n-m)hash=(((hash-text.charCodeAt(i)*power)%mod+mod)*b+text.charCodeAt(i+m))%mod
 }
 return matches
}`,
    [{ text: "banana", pattern: "ana" }, [1, 3]],
    [{ text: "hi", pattern: "ho" }, []],
  ),
];
