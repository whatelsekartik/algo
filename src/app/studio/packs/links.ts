import { family } from "./define.ts";
const next = `const next = a.map((_, i) => i+1 < a.length ? i+1 : -1)`;
const race = family(
  2,
  "chain",
  "a:nums entry:num",
  "links",
  next +
    `
if(entry < -1 || entry >= a.length) throw Error("Use -1 for no loop or an existing index.")
if(a.length) next[a.length-1]=entry
let slow=a.length?0:-1,fast=slow
trace("link","Connect the tail",{vars:{slow,fast,next}},2)`,
);
const part = family(2, "chain", "a:nums", "links", next);
const edit = family(
  6,
  "chain",
  "a:nums",
  "links",
  next +
    `
function reverse(start,end){
  let prev=next[end], node=start
  while(node<=end && node>=0) {
    const after=next[node]
    next[node]=prev
    trace("rewire","Preserve the successor before turning this link",{active:[node],vars:{prev,node,after,next}},2)
    prev=node
    node=after
  }
  return prev
}
function collect(head){
  const out=[]
  for(let i=head;i>=0;i=next[i]) out.push(a[i])
  trace("walk","Follow the new head",{active:[],vars:{head,next},aux:out},2)
  return out
}`,
);
const chase = `while(fast!==-1 && next[fast]!==-1){
  slow=next[slow]
  fast=next[next[fast]]
  trace("hop","One hop against two",{active:[slow,fast].filter(i=>i>=0),vars:{slow,fast,next}},2)
  if(slow===fast) {`;
const middle = `let slow=a.length?0:-1,fast=slow
while(fast>=0 && next[fast]>=0){
  slow=next[slow]
  fast=next[next[fast]]
  trace("hop","Advance twice as far with fast",{vars:{slow,fast,next},active:[slow]},2)
}`;
export const links = [
  race(
    "cycle",
    "Detect a list cycle",
    "The tail links to entry or ends at −1. Does a loop exist?",
    "Inside a loop the distance between runners changes by one each turn.",
    "O(n)",
    chase + "return true}} return false",
    [
      [[7, 4, 6], 1, true],
      [[], -1, false],
      [[1], -1, false],
      [[2], 0, true],
    ],
  ),
  race(
    "entry",
    "Find the loop entrance",
    "Link the tail to entry. Recover the first cyclic index via links, or −1 if entry is −1.",
    "After a collision, the distance from head to entry equals the remaining distance modulo the cycle length.",
    "O(n)",
    chase +
      `
    slow=0
    while(slow!==fast){
      slow=next[slow]; fast=next[fast]
      trace("align","Now both move one step",{active:[slow,fast],vars:{slow,fast,next}},2)
    }
    return slow
  }
}
return -1`,
    [
      [[1, 4, 8, 2], 2, 2],
      [[9], 0, 0],
      [[], -1, -1],
    ],
  ),
  family(2, "strip", "n:num")(
    "happy",
    "Digit square orbit",
    "For positive n, does replacing n with the sum of its squared decimal digits reach 1?",
    "Each state has exactly one successor. A repeated non-unit state cannot escape.",
    "O(log n) with bounded orbit",
    `if(n<1)throw Error("Use n ≥ 1.")
const hop=x=>[...String(x)].reduce((s,d)=>s+d*d,0)
let slow=n,fast=n
do{
  slow=hop(slow);fast=hop(hop(fast))
  trace("hop","Compare the two orbits",{values:[slow,fast],active:[0,1],vars:{slowValue:slow,fastValue:fast}},2)
}while(slow!==fast)
return slow===1`,
    [
      [19, true],
      [2, false],
      [1, true],
    ],
    undefined,
    "O(log n)",
  ),
  part(
    "middle",
    "Middle node",
    "Return the central index, preferring the second middle for even lengths. Empty returns −1.",
    "Two hops per iteration consume the list as the slower runner covers half of it.",
    "O(n)",
    middle + "\nreturn slow",
    [
      [[9, 7, 4, 3], 2],
      [[], -1],
      [[4], 0],
    ],
  ),
  part(
    "list-palindrome",
    "Mirror list",
    "Do values read the same in both directions?",
    "Store the first half and pop against the second half, excluding an odd center.",
    "O(n)",
    middle +
      `
const stack=a.slice(0,Math.floor(a.length/2))
for(let i=Math.ceil(a.length/2);i<a.length;i++){
  trace("compare","Check the reflected pair",{active:[i,stack.length-1],vars:{i,next},stack},2)
  if(stack.pop()!==a[i])return false
}
return true`,
    [
      [[3, 1, 3], true],
      [[], true],
      [[4, 7], false],
    ],
  ),
  part(
    "weave",
    "Interleave list ends",
    "Relink nodes in first, last, second, penultimate order. Return their values.",
    "Save the back half before overwriting any links needed later.",
    "O(n)",
    middle +
      `
const stack=a.map((_,i)=>i).slice(Math.ceil(a.length/2))
for(let i=0;stack.length;i++){
  const j=stack.pop()
  next[i]=j
  next[j]=i+1<Math.ceil(a.length/2)?i+1:-1
  if(a.length%2)next[slow]=-1
  trace("link","Splice one rear node after the front",{vars:{i,j,next},active:[i,j],stack},2)
}
const out=[]
for(let i=a.length?0:-1;i>=0;i=next[i])out.push(a[i])
return out`,
    [
      [
        [2, 4, 6, 8, 9],
        [2, 9, 4, 8, 6],
      ],
      [[], []],
      [
        [5, 6],
        [5, 6],
      ],
    ],
  ),
  part(
    "jump-cycle",
    "Circular jumps",
    "Use each signed value as a circular offset. Is there a cycle of at least two nodes with a single direction?",
    "Stop a runner at a sign change or self loop. Otherwise a collision proves a cycle.",
    "O(n²)",
    `const n=a.length
for(let i=0;i<n;i++)next[i]=((i+a[i])%n+n)%n
for(let i=0;i<n;i++){
  const hop=j=>j<0||j===next[j]||a[i]*a[j]<=0?-1:next[j]
  let slow=i,fast=i
  do{
    slow=hop(slow);fast=hop(hop(fast))
    trace("hop","Reject reversals and single-node loops",{vars:{slow,fast,next},active:[slow,fast].filter(x=>x>=0)},2)
    if(slow<0||fast<0)break
    if(slow===fast)return true
  }while(true)
}
return false`,
    [
      [[1, 1, 1], true],
      [[-1, 1], false],
      [[2], false],
      [[], false],
    ],
  ),
  edit(
    "reverse",
    "Reverse links",
    "Reverse the list by changing its pointers. Return the values from the new head.",
    "Save the successor before redirecting each link toward the previous node.",
    "O(n)",
    `return a.length?collect(reverse(0,a.length-1)):[]`,
    [
      [
        [8, 9, 7],
        [7, 9, 8],
      ],
      [[], []],
      [[4], [4]],
    ],
  ),
  edit(
    "sublist",
    "Reverse an interval",
    "Reverse the inclusive segment from l to r. Both indices must exist and l ≤ r.",
    "Reconnect the predecessor to the old tail. A segment starting at zero changes the head.",
    "O(n)",
    `if(l>r||r>=a.length)throw Error("Use 0 ≤ l ≤ r < length.")
const first=reverse(l,r)
if(l)next[l-1]=first
return collect(l?0:first)`,
    [
      [[1, 4, 6, 7], 1, 2, [1, 6, 4, 7]],
      [[4], 0, 0, [4]],
      [[4, 3], 0, 1, [3, 4]],
    ],
    "a:nums l:count r:count",
  ),
  ...[false, true].map((alt) =>
    edit(
      alt ? "alternate" : "blocks",
      alt ? "Alternate reversed blocks" : "Reverse fixed blocks",
      "Reverse " +
        (alt ? "every other" : "each") +
        " block of k nodes starting with block zero, including a short final block. Return values.",
      "Keep a tail pointer so each finished block can connect to the next head.",
      "O(n)",
      `let head=a.length?0:-1,tail=-1
for(let i=0;i<a.length;i+=k){
  const end=Math.min(i+k,a.length)-1
  const flip=${alt ? "i/k%2===0" : "true"}
  const first=flip?reverse(i,end):i
  if(tail<0)head=first
  else next[tail]=first
  tail=flip?i:end
  trace("join","Join completed blocks",{vars:{head,tail,next},active:[first,tail]},2)
}
return collect(head)`,
      [
        [[1, 2, 3, 4, 5], 2, alt ? [2, 1, 3, 4, 5] : [2, 1, 4, 3, 5]],
        [[], 2, []],
        [[1, 2], 3, [2, 1]],
      ],
      "a:nums k:k",
    ),
  ),
  edit(
    "rotate",
    "Rotate a list",
    "Move the last node to the front k times. Return the resulting values.",
    "Close the list into a ring. Cut it just before the new head, using k modulo length.",
    "O(n)",
    `if(!a.length)return []
next[a.length-1]=0
trace("link","Close the ring",{vars:{next},active:[0,a.length-1]},2)
const head=(a.length-k%a.length)%a.length
next[(head+a.length-1)%a.length]=-1
return collect(head)`,
    [
      [[4, 8, 9], 4, [9, 4, 8]],
      [[], 3, []],
      [[3], 0, [3]],
    ],
    "a:nums k:count",
  ),
];
