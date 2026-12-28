import { family } from "./define.ts";

// Each snippet is part of the learner's editable solve() function in QuickJS.
const stack = family(7, "buffer", "a:text");
const mono = family(8, "buffer", "a:nums");
const hash = family(9, "buffer", "a:text");
const xor = family(17, "buffer", "a:nums");
const fifo = family(30, "buffer", "a:nums k:k");
const nextGreater = (days: boolean) =>
  `const stack = [], result = a.map(() => ` +
  (days ? "0" : "null") +
  `)
for(let i=0;i<a.length;i++){
  while(stack.length && a[stack.at(-1)] < a[i]){
    const j = stack.pop()
    result[j] = ` +
  (days ? "i - j" : "a[i]") +
  `
    trace("pop", "Resolve the earlier index " + j, {stack,active:[i,j],aux:result,vars:{i,j}},2)
  }
  stack.push(i)
  trace("push","Keep this index until something larger arrives",{stack,active:[i],aux:result,vars:{i}},2)
}
return result`;
const reduceRuns = `const stack = []
for (const [i,c] of [...a].entries()){
  if(stack.at(-1)?.[0] === c) stack.at(-1)[1]++
  else stack.push([c,1])
  const erase = stack.at(-1)[1] === k
  if(erase) stack.pop()
  trace(erase?"pop":"push",erase?"Remove the full run":"Keep the unfinished run",{active:[i],stack:stack.map(([c,n])=>c.repeat(n)),vars:{k}},2)
}
return stack.map(([c,n])=>c.repeat(n)).join("")`;
const tally = `const freq = new Map()
for(let i=0;i<a.length;i++){
  freq.set(a[i], (freq.get(a[i])||0) + 1)
  trace("count","Increase the count of " + a[i],{active:[i],aux:Array.from(freq,([key,n])=>key+" × "+n)},2)
}
`;

const basics = [
  stack(
    "brackets",
    "Balanced delimiters",
    "Return true when (), [] and {} are correctly nested. Ignore other characters.",
    "Store the expected closing character so a mismatch is visible immediately.",
    "O(n)",
    `const stack = [], mate = {"(":")","[":"]","{":"}"}
for(let i=0;i<a.length;i++){
  const c = a[i]
  if(mate[c]){
    stack.push(mate[c])
    trace("push","Expect " + mate[c],{stack,active:[i]},2)
  } else if(")]}".includes(c)){
    const ok = stack.pop() === c
    trace("pop",ok?"Pair closed":"Wrong closing symbol",{stack,active:[i],vars:{ok}},2)
    if(!ok) return false
  }
}
return !stack.length`,
    [
      ["x{[(y)]}", true],
      ["[(])", false],
      ["(", false],
      ["", true],
    ],
  ),
  stack(
    "reverse-text",
    "Reverse a message",
    "Reverse every character, including spaces.",
    "The last character pushed is the first character returned.",
    "O(n)",
    `const stack = [...a], aux = []
trace("push","Load characters in reading order",{stack},2)
while(stack.length){
  aux.push(stack.pop())
  trace("pop","Append the top character",{stack,aux,active:[stack.length]},2)
}
return aux.join("")`,
    [
      ["go 3", "3 og"],
      ["", ""],
      ["Z", "Z"],
    ],
  ),
  stack(
    "binary-digits",
    "Decimal to binary",
    "Convert a signed integer to binary, keeping a leading minus for negative values.",
    "Division by two reveals bits from least to most significant. Pop them in reverse.",
    "O(log(|n|+2))",
    `let rest = Math.abs(n)
const stack = [], aux = []
do{
  stack.push(rest%2)
  rest = Math.floor(rest/2)
  trace("push","Save the low bit and halve",{stack,vars:{rest}},2)
}while(rest)
while(stack.length){
  aux.push(stack.pop())
  trace("pop","Read a digit from the top",{stack,aux},2)
}
return (n<0?"-":"")+aux.join("")`,
    [
      [13, "1101"],
      [0, "0"],
      [-6, "-110"],
    ],
    "n:num",
    "O(log(|n|+2))",
  ),
  stack(
    "next-greater",
    "Next larger reading",
    "Return each reading’s first strictly greater value to the right, or null.",
    "Hold unresolved indices in a stack whose values never increase toward the top.",
    "O(n)",
    nextGreater(false),
    [
      [
        [4, 1, 4, 6],
        [6, 4, 6, null],
      ],
      [
        [3, 3],
        [null, null],
      ],
      [[], []],
    ],
    "a:nums",
  ),
  stack(
    "stack-sort",
    "Sort with a spare stack",
    "Sort the stack from smallest at the bottom to largest at the top. Last entry is on top.",
    "Transfer larger items back to the input until the next item fits.",
    "O(n²)",
    `const stack = []
while(a.length){
  const item = a.pop()
  while(stack.length && stack.at(-1)>item){
    a.push(stack.pop())
    trace("pop","Move a larger value back temporarily",{values:a,stack,vars:{item}},2)
  }
  stack.push(item)
  trace("push","Place the item on the sorted stack",{values:a,stack,vars:{item}},2)
}
return stack`,
    [
      [
        [7, -2, 4],
        [-2, 4, 7],
      ],
      [[], []],
      [
        [2, 2],
        [2, 2],
      ],
    ],
    "a:nums",
  ),
  stack(
    "path-clean",
    "Simplify a root path",
    "Resolve slash-separated path components from root. Ignore empty components and dots. Two dots move up if possible.",
    "A directory name adds one level. Its parent is one pop away.",
    "O(n)",
    `const stack = []
for(const part of a.split("/")){
  if(!part || part===".") continue
  if(part==="..") stack.pop()
  else stack.push(part)
  trace(part===".."?"pop":"push","Resolve "+part,{stack,vars:{part}},2)
}
return "/"+stack.join("/")`,
    [
      ["/apps/./tmp/../js//", "/apps/js"],
      ["../../", "/"],
      ["a/.../", "/a/..."],
    ],
  ),
  mono(
    "next-warmer",
    "Days to a warmer forecast",
    "Return the waiting time for a higher temperature on each day. Use 0 if none comes.",
    "Resolve smaller pending readings when today is strictly warmer. The difference of indices is the wait.",
    "O(n)",
    nextGreater(true),
    [
      [
        [20, 16, 17, 24],
        [3, 1, 1, 0],
      ],
      [
        [30, 30],
        [0, 0],
      ],
      [[], []],
    ],
  ),
  mono(
    "discard-smaller",
    "Remove overshadowed nodes",
    "The array lists node values from head to tail. Drop nodes with any larger value later in the list.",
    "A larger node disqualifies a whole suffix of candidates at once.",
    "O(n)",
    `const stack = []
for(let i=0;i<a.length;i++){
  while(stack.length && stack.at(-1)<a[i]){
    const dropped = stack.pop()
    trace("pop","Discard a smaller predecessor",{active:[i],stack,vars:{dropped}},2)
  }
  stack.push(a[i])
  trace("push","Keep as a candidate",{active:[i],stack},2)
}
return stack`,
    [
      [
        [4, 2, 9, 3, 5],
        [9, 5],
      ],
      [
        [7, 7],
        [7, 7],
      ],
      [[], []],
    ],
  ),
  mono(
    "cancel-pairs",
    "Cancel neighboring pairs",
    "Repeatedly erase adjacent equal pairs left to right. Return the surviving text.",
    "Removing the last pair exposes the previous character for another possible cancellation.",
    "O(n)",
    "const k = 2\n" + reduceRuns,
    [
      ["abbaca", "ca"],
      ["", ""],
      ["zzzz", ""],
    ],
    "a:text",
  ),
  mono(
    "cancel-runs",
    "Erase groups of k",
    "Erase each run as soon as it reaches k identical characters. Return the surviving text.",
    "Store each run with its count. After a removal the previous run can grow again.",
    "O(n)",
    reduceRuns,
    [
      ["aabbba", 3, ""],
      ["xxxy", 2, "xy"],
      ["ab", 1, ""],
      ["", 2, ""],
    ],
    "a:text k:k",
  ),
  mono(
    "drop-digits",
    "Smallest number after deletions",
    "Remove up to k digits from a decimal digit string, exactly k when possible. Strip leading zeros and return 0 for no digits.",
    "A smaller digit in an earlier position beats any later improvement. Spend remaining deletions at the end.",
    "O(n)",
    `if(/[^0-9]/.test(a)) throw Error("Use decimal digits only")
const stack = []
for(let i=0;i<a.length;i++){
  while(k && stack.length && stack.at(-1)>a[i]){
    stack.pop()
    k--
    trace("pop","Replace a larger digit",{stack,active:[i],vars:{k}},2)
  }
  stack.push(a[i])
  trace("push","Keep this digit for now",{stack,active:[i],vars:{k}},2)
}
while(k && stack.length){
  stack.pop()
  k--
  trace("pop","Trim the suffix",{stack,vars:{k}},2)
}
return stack.join("").replace(/^0+/,"")||"0"`,
    [
      ["58126", 2, "126"],
      ["100", 1, "0"],
      ["123", 1, "12"],
      ["", 2, "0"],
    ],
    "a:text k:count",
  ),
  hash(
    "unique-char",
    "First unpaired character",
    "Return the first index whose character occurs once, or −1.",
    "After counting, scan in original order to break ties.",
    "O(n)",
    tally +
      `for(let i=0;i<a.length;i++){
  trace("check","Look for a count of one",{active:[i],vars:{count:freq.get(a[i])}},2)
  if(freq.get(a[i])===1) return i
}
return -1`,
    [
      ["raraa", -1],
      ["level", 2],
      ["", -1],
      ["v", 0],
    ],
  ),
  hash(
    "max-unique",
    "Largest unpaired value",
    "Return the largest number appearing once, or null when every value repeats.",
    "Only singleton keys compete. Start without a best key to handle negative inputs.",
    "O(n)",
    tally +
      `let best = null
for(const [x,n] of freq){
  if(n===1 && (best===null || best<x)) best = x
  trace("check","Consider singleton keys",{active:[],vars:{x,n,best}},2)
}
return best`,
    [
      [[5, 4, 5, -3], 4],
      [[-3], -3],
      [[1, 1], null],
      [[], null],
    ],
    "a:nums",
  ),
  hash(
    "balloon-count",
    "Letter kits",
    "How many complete copies of the lowercase word balloon can you assemble from the supplied letters?",
    "Letters l and o are consumed twice per kit. The scarcest supply determines the count.",
    "O(n)",
    tally +
      `let kits = a.length
for(const c of "balon"){
  const need = "lo".includes(c)?2:1
  kits = Math.min(kits,Math.floor((freq.get(c)||0)/need))
  trace("limit","Test supply of "+c,{active:[],vars:{c,need,kits}},2)
}
return kits`,
    [
      ["balloonballoon", 2],
      ["balon", 0],
      ["", 0],
    ],
  ),
  hash(
    "palindrome-length",
    "Mirror from a multiset",
    "Return the longest palindrome length you can form by rearranging any subset of the characters.",
    "Use all possible pairs and at most one unpaired center.",
    "O(n)",
    tally +
      `let pairs = 0
for(const [c,n] of freq){
  pairs += Math.floor(n/2)
  trace("pair","Count mirrored copies of "+c,{active:[],vars:{pairs}},2)
}
return pairs*2 + Number(pairs*2<a.length)`,
    [
      ["civicx", 5],
      ["aa", 2],
      ["", 0],
      ["xyz", 1],
    ],
  ),
  hash(
    "note-letters",
    "Assemble the note",
    "Can the note be written using each character in a at most once? Case and spaces count.",
    "Subtract one available copy per requested character. Stop at the first shortage.",
    "O(n + m)",
    tally +
      `for(const c of note){
  const left = (freq.get(c)||0)-1
  freq.set(c,left)
  trace("use","Spend a copy of "+c,{active:[],aux:Array.from(freq,([k,n])=>k+" × "+n),vars:{remaining:left}},2)
  if(left<0) return false
}
return true`,
    [
      ["cocoa", "coco", true],
      ["yes", "eyes", false],
      ["", "", true],
    ],
    "a:text note:text",
  ),
  fifo(
    "queue-max",
    "Window maxima",
    "For each consecutive group of k values, return the maximum. Return [] if no full group fits.",
    "The deque holds live indices, largest value first. A newer, larger value makes smaller tail entries obsolete.",
    "O(n)",
    `const q = [], out = []
let front = 0
for(let i=0;i<a.length;i++){
  if(front<q.length && q[front]<=i-k){
    const expired = q[front++]
    trace("dequeue","Remove the expired front",{active:[expired],queue:q.slice(front),vars:{expired}},2)
  }
  while(q.length>front && a[q.at(-1)]<=a[i]){
    const removed = q.pop()
    trace("pop","Discard a dominated candidate",{active:[i,removed],queue:q.slice(front),vars:{removed}},2)
  }
  q.push(i)
  if(i>=k-1) out.push(a[q[front]])
  trace("enqueue","Keep decreasing candidates by index",{active:[i,q[front]],queue:q.slice(front),aux:out,vars:{i,k,max:a[q[front]]}},2)
}
return out`,
    [
      [[2, 7, 1, 8, 3], 3, [7, 8, 8]],
      [[2, 2], 1, [2, 2]],
      [[], 4, []],
    ],
  ),
  fifo(
    "fifo",
    "Dispatch queue",
    "Serve up to k jobs from the front of a. Return the remaining jobs in order.",
    "Advance a separate front index instead of moving each remaining element.",
    "O(n)",
    `let front = 0
trace("enqueue","Load jobs in arrival order",{queue:a},2)
while(front<k && front<a.length){
  const served = a[front++]
  trace("dequeue","Serve job "+served,{queue:a.slice(front),active:[front-1],vars:{front,served}},2)
}
return a.slice(front)`,
    [
      [[7, 3, 8], 2, [8]],
      [[1], 3, []],
      [[], 1, []],
      [[3, 4], 0, [3, 4]],
    ],
    "a:nums k:count",
  ),
];
const bits = [
  xor(
    "odd-key",
    "Find the singleton",
    "Exactly one value appears once and the others appear twice. Return the single value, or null for an empty array.",
    "Equal bit patterns cancel in pairs, even for negative integers.",
    "O(n)",
    `let odd = 0
for(let i=0;i<a.length;i++){
  odd ^= a[i]
  trace("xor","Cancel matching bits",{active:[i],aux:[odd],vars:{odd,bits:(odd>>>0).toString(2)}},2)
}
return a.length?odd:null`,
    [
      [[9, 4, 9, 2, 2], 4],
      [[-3], -3],
      [[], null],
    ],
    undefined,
    "O(1)",
  ),
  xor(
    "odd-pair",
    "Find two singletons",
    "Two distinct numbers appear once and all others appear twice. Return the singletons in ascending order, or [] for empty input.",
    "The lowest set bit of the total XOR separates the singletons. Matched copies stay together.",
    "O(n)",
    `if(!a.length) return []
let diff = 0
for(let i=0;i<a.length;i++){
  diff ^= a[i]
  trace("xor","Cancel the pairs",{active:[i],vars:{diff}},2)
}
if(!diff) throw Error("Supply two distinct singletons")
const bit = diff & -diff, bins = [0,0]
for(let i=0;i<a.length;i++){
  const lane = a[i]&bit ? 1 : 0
  bins[lane] ^= a[i]
  trace("partition","XOR into group "+lane,{active:[i],aux:bins,vars:{bit,lane}},2)
}
return bins.sort((x,y)=>x-y)`,
    [
      [
        [8, 3, 5, 8],
        [3, 5],
      ],
      [
        [-2, 5, 5, 0],
        [-2, 0],
      ],
      [[], []],
    ],
    undefined,
    "O(1)",
  ),
  xor(
    "complement",
    "Flip significant bits",
    "For n ≥ 0, flip every bit through the leading one. Treat zero as a single bit.",
    "Grow a mask of ones to exactly cover the input width. XOR toggles only these bits.",
    "O(log(n+2))",
    `if(n<0) throw Error("Use a nonnegative integer")
let mask = 0
do{
  mask = (mask<<1)|1
  trace("extend","Include one more bit",{values:[...n.toString(2)],aux:[...mask.toString(2)],vars:{n,mask}},2)
}while(mask<n)
return n^mask`,
    [
      [10, 5],
      [0, 1],
      [7, 0],
    ],
    "n:num",
    "O(1)",
  ),
  family(17, "canvas", "a:grid", "board")(
    "mirror-bits",
    "Mirror and invert a bitmap",
    "For each row of a binary image, reverse the row and toggle all its pixels. Return the new image.",
    "Swapping a pair and toggling each bit can happen together. Read both bits before writing.",
    "O(rows × cols)",
    `for(let r=0;r<a.length;r++){
  const row = a[r]
  if(row.some(x=>x!==0 && x!==1)) throw Error("Use only zero and one")
  for(let l=0,h=row.length-1;l<=h;l++,h--){
    const old = row[l]
    row[l] = row[h]^1
    row[h] = old^1
    trace("flip","Reflect and invert the outer pair",{board:a,active:[r*row.length+l,r*row.length+h],vars:{row:r,l,h}},2)
  }
}
return a`,
    [
      [
        [
          [1, 1, 0],
          [0, 0, 1],
        ],
        [
          [1, 0, 0],
          [0, 1, 1],
        ],
      ],
      [[[1]], [[0]]],
      [[[1, 0]], [[1, 0]]],
    ],
    "a:grid",
    "O(1)",
  ),
];

// Array-backed heap. Comparators return a negative number when x wins.
const heap = `function heap(compare){
  const data = []
  function up(i){
    while(i){
      const p = (i-1)>>1
      if(compare(data[i],data[p])>=0) break
      ;[data[i],data[p]] = [data[p],data[i]]
      i = p
    }
    return i
  }
  function push(x){
    data.push(x)
    up(data.length-1)
  }
  function pop(i=0){
    if(i<0 || i>=data.length) return
    const old = data[i], last = data.pop()
    if(i<data.length){
      data[i] = last
      i = up(i)
      while(2*i+1<data.length){
        let j = 2*i+1
        if(j+1<data.length && compare(data[j+1],data[j])<0) j++
        if(compare(data[i],data[j])<=0) break
        ;[data[i],data[j]] = [data[j],data[i]]
        i = j
      }
    }
    return old
  }
  return {data,push,pop}
}`;
const twins = family(14, "buffer", "a:nums", "sequence", heap);
const top = family(18, "buffer", "a:nums k:k", "sequence", heap);
const misc = family(28, "buffer", "a:nums k:k", "sequence", heap);
const blend = family(19, "buffer", "a:lists", "sequence", heap);
const medians = (sliding: boolean) =>
  `const lo = heap((x,y)=>y-x), hi = heap((x,y)=>x-y), result = []
for(let i=0;i<a.length;i++){
  if(!lo.data.length || a[i]<=lo.data[0]) lo.push(a[i])
  else hi.push(a[i])
  trace("push","Split at the lower maximum",{active:[i],stack:lo.data,queue:hi.data,vars:{i}},2)
` +
  (sliding
    ? `  if(i>=k){
    const old = a[i-k], h = old<=lo.data[0]? lo : hi
    h.pop(h.data.indexOf(old))
    trace("expire","Discard the outgoing reading",{active:[i-k],stack:lo.data,queue:hi.data,vars:{old}},2)
  }
`
    : "") +
  `  while(lo.data.length>hi.data.length+1) hi.push(lo.pop())
  while(hi.data.length>lo.data.length) lo.push(hi.pop())
  const median = lo.data.length>hi.data.length? lo.data[0] : (lo.data[0]+hi.data[0])/2
  ` +
  (sliding ? "if(i+1>=k) " : "") +
  `result.push(median)
  trace("balance","Lower max heap keeps the extra value",{active:[i],stack:lo.data,queue:hi.data,aux:result,vars:{median}},2)
}
return result`;
const pairSums = `if(!a.length || !b.length) return []
const h = heap(([s,i,j],[t,l,m])=>t-s || i-l || j-m)
const last = b.length-1, result = []
for(let i=0;i<a.length;i++) h.push([a[i]+b[last],i,last])
while(h.data.length && result.length<k){
  const [sum,i,j] = h.pop()
  result.push(OUTPUT)
  if(j) h.push([a[i]+b[j-1],i,j-1])
  trace("extract","Advance only the winning row",{active:[i],queue:h.data.map(t=>t[0]),aux:result.map(String),vars:{i,column:j,sum,rightValue:b[j]}},2)
}
return result`;
const twoHeaps = [
  twins(
    "prefix-median",
    "Running medians",
    "Report the median after each new number. Average the two central values for even counts.",
    "The stack row shows the lower max heap and the queue row the upper min heap. Their roots expose the middle.",
    "O(n log(n+1))",
    medians(false),
    [
      [
        [9, 1, 6, 2],
        [9, 5, 6, 4],
      ],
      [
        [3, 3],
        [3, 3],
      ],
      [[], []],
    ],
  ),
  twins(
    "moving-median",
    "Moving medians",
    "Report the median of every full k-wide window. Average the middle two for even k.",
    "Delete one expired copy, then balance the lower max heap and upper min heap. Finding a copy by scan costs O(k) each time.",
    "O(nk)",
    medians(true),
    [
      [[4, 8, 1, 2], 2, [6, 4.5, 1.5]],
      [[1, 1, 3], 1, [1, 1, 3]],
      [[1], 2, []],
      [[], 1, []],
    ],
    "a:nums k:k",
    "O(k) + output",
  ),
  twins(
    "capital",
    "Fund project launches",
    "Each pair is [minimum capital, profit]. Starting with cash, finish up to k distinct projects and maximize final capital. Capital requirements are thresholds.",
    "Transfer affordable projects from the cheapest threshold heap into the profit heap. Earning more now preserves every later choice.",
    "O(n log(n+1))",
    `const waiting = heap((x,y)=>x[0]-y[0]), ready = heap((x,y)=>y[1]-x[1])
for(const project of a) waiting.push(project)
for(let turn=0;turn<k;turn++){
  while(waiting.data.length && waiting.data[0][0]<=cash){
    ready.push(waiting.pop())
    trace("unlock","Add an affordable project",{stack:waiting.data.map(String),queue:ready.data.map(String),vars:{cash}},2)
  }
  if(!ready.data.length || ready.data[0][1]<=0) break
  cash += ready.pop()[1]
  trace("invest","Collect the largest available profit",{queue:ready.data.map(String),vars:{cash,turn}},2)
}
return cash`,
    [
      [
        [
          [0, 2],
          [1, 5],
          [0, 1],
        ],
        0,
        2,
        7,
      ],
      [[[1, 2]], 0, 2, 0],
      [[[0, -2]], 3, 1, 3],
      [[], 4, 5, 4],
    ],
    "a:pairs cash:num k:count",
  ),
  twins(
    "max-sums",
    "Top pair sums",
    "Take one value from each sorted array. Return up to k largest sums in descending order, counting all index pairs.",
    "For n left values, each fixed left element yields a sorted row of sums. Keep each row’s largest remaining pair in a single heap.",
    "O((n+k) log(n+1))",
    pairSums.replace("OUTPUT", "sum"),
    [
      [[2, 5], [1, 4], 3, [9, 6, 6]],
      [[1], [1], 3, [2]],
      [[], [1], 1, []],
    ],
    "a:sorted b:sorted k:k",
    "O(n+k)",
  ),
];
const boundedHeap = (largest: boolean) =>
  `const h = heap((x,y)=>` +
  (largest ? "x-y" : "y-x") +
  `)
for(let i=0;i<a.length;i++){
  h.push(a[i])
  trace("push","Admit this candidate",{active:[i],queue:h.data,vars:{k}},2)
  if(h.data.length>k){
    const dropped = h.pop()
    trace("pop","Discard the worst candidate",{queue:h.data,vars:{k,dropped}},2)
  }
}
`;
const kth = boundedHeap(false) + `return h.data.length<k?null:h.data[0]`;
const spacing = (mode: "tasks" | "adjacent" | "distance") =>
  (mode === "adjacent" ? "const k = 2\n" : "") +
  tally +
  `const ready = heap(([x,n],[y,m])=>m-n || x.charCodeAt(0)-y.charCodeAt(0))
for(const pair of freq) ready.push(pair)
const waiting = [], output = []
let head = 0, t = 0
while(ready.data.length || head<waiting.length){
  while(head<waiting.length && waiting[head][0]<=t) ready.push(waiting[head++][1])
  if(!ready.data.length){
    ` +
  (mode === "tasks"
    ? `const resume = waiting[head][0]
    trace("idle","No job is ready. Skip to its release",{queue:[],vars:{idle:resume-t,resume}},2)
    t = resume
    continue`
    : `trace("blocked","No character is legal here",{vars:{t,k}},2)
    return null`) +
  `
  }
  const [c,n] = ready.pop()
  output.push(c)
  if(n>1) waiting.push([t+k` +
  (mode === "tasks" ? "+1" : "") +
  `,[c,n-1]])
  trace("place","Choose the most frequent ready character",{active:[],queue:ready.data.map(String),stack:waiting.slice(head).map(([at,[c]])=>c+" @"+at),aux:output,vars:{t,c,k}},2)
  t++
}
return ` +
  (mode === "tasks" ? "t" : "output.join('')");
const frequencyPriority = `Take the highest remaining frequency among available characters. Break ties by smaller ASCII code. A release queue prevents premature reuse.`;
const rankings = [
  top(
    "top-values",
    "Largest k readings",
    "Return the largest k values in descending order. If fewer exist, return all. Count repeated entries.",
    "A min heap keeps the weakest survivor at the root, ready for eviction.",
    "O(n log(k+1))",
    boundedHeap(true) +
      `const answer = []
while(h.data.length){
  answer.push(h.pop())
  trace("extract","Read survivors from smallest to largest",{queue:h.data,aux:answer},2)
}
return answer.reverse()`,
    [
      [[2, 7, 7, 1], 2, [7, 7]],
      [[-5, 4], 3, [4, -5]],
      [[], 1, []],
    ],
    undefined,
    "O(k)",
  ),
  top(
    "kth-smallest",
    "Value at rank k",
    "Find the kth smallest value counting repeats. Return null if the array is too short.",
    "The largest of the k smallest readings is the required rank.",
    "O(n log(k+1))",
    kth,
    [
      [[8, 3, 4, 7], 3, 7],
      [[6, 6], 2, 6],
      [[], 1, null],
    ],
    undefined,
    "O(k)",
  ),
  top(
    "near-origin",
    "Nearest points",
    "Take up to k coordinate pairs nearest to the origin. Return their original indices nearest first, breaking ties by earlier index.",
    "Compare squared distances to avoid roots. Store the farthest retained point on top.",
    "O(n log(k+1))",
    `const dist = i=>a[i][0]**2+a[i][1]**2
const h = heap((i,j)=>dist(j)-dist(i) || j-i)
for(let i=0;i<a.length;i++){
  h.push(i)
  if(h.data.length>k) h.pop()
  trace("rank","Keep the closest point indices",{active:[i],queue:h.data,vars:{i,distanceSquared:dist(i)}},2)
}
const out = []
while(h.data.length) out.push(h.pop())
return out.reverse()`,
    [
      [
        [
          [0, 3],
          [2, 0],
          [-2, 0],
        ],
        2,
        [1, 2],
      ],
      [[[0, 0]], 4, [0]],
      [[], 2, []],
    ],
    "a:pairs k:k",
    "O(k)",
  ),
  top(
    "join-ropes",
    "Cheapest rope joins",
    "Joining two ropes costs their combined length. Return the minimum total cost to leave at most one rope.",
    "Shortest lengths can sit deepest in a minimum-cost merge tree. Join the two shortest first and put their sum back.",
    "O(n log(n+1))",
    `const h = heap((x,y)=>x-y)
for(const length of a) h.push(length)
let total = 0
while(h.data.length>=2){
  const x = h.pop(), y = h.pop()
  total += x+y
  h.push(x+y)
  trace("join","Join the two shortest ropes",{queue:h.data,vars:{x,y,total}},2)
}
return total`,
    [
      [[5, 2, 3, 9], 34],
      [[3], 0],
      [[], 0],
    ],
    "a:pos",
  ),
  top(
    "top-counts",
    "Most frequent keys",
    "Return up to k distinct numbers, most frequent first. Prefer smaller numbers when tied.",
    "Count each key once, then prioritize the larger count and use the key to break ties.",
    "O(n log(n+1))",
    tally +
      `const h = heap((x,y)=>freq.get(y)-freq.get(x) || x-y), out = []
for(const x of freq.keys()) h.push(x)
while(h.data.length && out.length<k){
  out.push(h.pop())
  trace("extract","Take the most frequent remaining key",{queue:h.data,active:[],vars:{out}},2)
}
return out`,
    [
      [[4, 4, 5, 5, 1], 2, [4, 5]],
      [[1, 1], 4, [1]],
      [[], 1, []],
    ],
  ),
  top(
    "frequency-sort",
    "Sort characters by frequency",
    "Group equal characters in decreasing order of count. Break ties by increasing ASCII code.",
    "Put each character into the heap only once and recover its full run on extraction.",
    "O(n log(n+1))",
    tally +
      `const h = heap((x,y)=>freq.get(y)-freq.get(x) || x.charCodeAt(0)-y.charCodeAt(0)), groups = []
for(const x of freq.keys()) h.push(x)
while(h.data.length){
  const c = h.pop()
  groups.push(c.repeat(freq.get(c)))
  trace("extract","Append all copies of "+c,{queue:h.data,active:[],stack:groups},2)
}
return groups.join("")`,
    [
      ["treetop", "eettopr"],
      ["bA", "Ab"],
      ["", ""],
    ],
    "a:text",
  ),
  top(
    "stream-rank",
    "Streaming kth largest",
    "After each arrival, report the kth largest value including repetitions, or null until k values have arrived.",
    "The smallest survivor among the k greatest values gives the running rank.",
    "O(n log(k+1))",
    `const h = heap((x,y)=>x-y), out = []
for(let i=0;i<a.length;i++){
  h.push(a[i])
  if(h.data.length>k) h.pop()
  out.push(h.data.length===k?h.data[0]:null)
  trace("rank","Read the smallest retained value once the heap is full",{queue:h.data,active:[i],aux:out,vars:{k}},2)
}
return out`,
    [
      [[3, 1, 5, 2], 2, [null, 1, 3, 3]],
      [[4, 4], 1, [4, 4]],
      [[], 2, []],
    ],
    undefined,
    "O(k) + output",
  ),
  top(
    "nearest-values",
    "Closest values to target",
    "Return up to k values in order of increasing distance from t. At equal distance choose the smaller value first.",
    "Prioritize small absolute differences. The secondary comparison gives a stable tie rule.",
    "O(n log(n+1))",
    `const h = heap((x,y)=>Math.abs(x-t)-Math.abs(y-t) || x-y), out = []
for(const x of a) h.push(x)
while(h.data.length && out.length<k){
  const x = h.pop()
  out.push(x)
  trace("extract","Take the nearest available number",{queue:h.data,aux:out,vars:{x,t,distance:Math.abs(x-t)}},2)
}
return out`,
    [
      [[4, 7, 2, 6], 3, 5, [4, 6, 7]],
      [[1], 4, 9, [1]],
      [[], 1, 0, []],
    ],
    "a:nums k:k t:num",
  ),
  top(
    "max-singletons",
    "Maximize singletons",
    "Delete exactly k entries, or all entries if fewer. Maximize the count of keys appearing exactly once.",
    "Each repeated key costs its extra copies to convert to a singleton. Pay the cheapest costs first and delete singletons only after exhausting duplicates.",
    "O(n log(n+1))",
    tally +
      `let single = 0
const costs = heap((x,y)=>x-y)
for(const n of freq.values()){
  if(n===1) single++
  else costs.push(n-1)
}
while(costs.data.length){
  const cost = costs.pop()
  if(k<cost) return single
  k -= cost
  single++
  trace("convert","Remove excess copies of a key",{queue:costs.data,active:[],vars:{cost,single,k}},2)
}
return Math.max(0,single-k)`,
    [
      [[1, 1, 2, 3, 3, 3], 2, 2],
      [[5, 6], 1, 1],
      [[7, 7, 7], 2, 1],
      [[], 2, 0],
    ],
    "a:nums k:count",
  ),
  top(
    "rank-sum",
    "Sum between ranks",
    "Sum elements whose one-based sorted ranks lie strictly between lo and hi. Ignore missing ranks and count duplicates.",
    "Popping from a min heap visits ranks in order. Include only the open interval.",
    "O(n log(n+1))",
    `const h = heap((x,y)=>x-y)
for(const x of a) h.push(x)
let sum = 0
for(let rank=1;rank<hi && h.data.length;rank++){
  const value = h.pop()
  if(rank>lo) sum += value
  trace("extract",rank>lo?"Add this rank":"Skip a low rank",{queue:h.data,vars:{rank,value,sum}},2)
}
return sum`,
    [
      [[7, 1, 6, 3], 1, 4, 9],
      [[2, 2], 1, 3, 2],
      [[], 1, 2, 0],
    ],
    "a:nums lo:k hi:k",
  ),
  top(
    "separate-neighbors",
    "Avoid identical neighbors",
    "Rebuild the string so no neighboring letters match, using the priority rule below. Return null if impossible.",
    frequencyPriority,
    "O(n log(n+1))",
    spacing("adjacent"),
    [
      ["abaac", "abaca"],
      ["aaa", null],
      ["", ""],
    ],
    "a:text",
  ),
  top(
    "space-letters",
    "Space identical characters",
    "Rebuild the string with equal letters at least k positions apart, using the priority rule below. Return null if impossible.",
    frequencyPriority,
    "O(n log(n+1))",
    spacing("distance"),
    [
      ["cbabac", 3, "abcabc"],
      ["aab", 3, null],
      ["", 2, ""],
      ["aa", 1, "aa"],
    ],
    "a:text k:k",
  ),
  top(
    "task-cooling",
    "Task cooldown",
    "Each character names a unit job. Equal jobs need k intervening slots. Return the shortest total time including idle slots.",
    frequencyPriority,
    "O(n log(n+1))",
    spacing("tasks"),
    [
      ["aaabb", 2, 7],
      ["aa", 0, 2],
      ["", 3, 0],
      ["abcd", 2, 4],
    ],
    "a:text k:count",
  ),
  family(18, "buffer", "a:nums k:k")(
    "frequent-stack",
    "Pop the frequent stack",
    "Push every input in order. Pop up to k most frequent items, breaking ties by latest surviving push. Return the pop sequence.",
    "A stack for each frequency records when keys reached that frequency. Popping the top group reveals the next eligible key.",
    "O(n + k)",
    `const count = new Map(), levels = [[]], out = []
for(let i=0;i<a.length;i++){
  const n = (count.get(a[i])||0)+1
  count.set(a[i],n)
  if(!levels[n]) levels.push([])
  levels[n].push(a[i])
  trace("push","Record when this frequency was reached",{active:[i],stack:levels.at(-1),aux:levels.slice(1).map(String),vars:{n}},2)
}
while(levels.length>1 && out.length<k){
  const x = levels.at(-1).pop()
  count.set(x,count.get(x)-1)
  out.push(x)
  if(!levels.at(-1).length) levels.pop()
  trace("pop","Take the newest key from the top group",{active:[],stack:levels.at(-1),aux:levels.slice(1).map(String),vars:{x,out}},2)
}
return out`,
    [
      [[4, 5, 4, 5, 1, 4], 4, [4, 5, 4, 1]],
      [[8], 3, [8]],
      [[], 1, []],
    ],
  ),
  family(18, "buffer", "a:nums")(
    "min-heap",
    "Build a min heap",
    "Insert the input in order into an empty binary min heap and return the internal array. Swap only for a strict improvement.",
    "Bubble each inserted entry up until its parent is at least as small. The root then holds the minimum.",
    "O(n log(n+1))",
    `const heap = []
for(let i=0;i<a.length;i++){
  heap.push(a[i])
  let child = i
  trace("push","Add the new leaf",{active:[i],queue:heap,vars:{insert:a[i],child}},2)
  while(child){
    const parent = (child-1)>>1
    trace("compare","Check the new branch",{queue:heap,vars:{parent,child}},2)
    if(heap[parent]<=heap[child]) break
    const small = heap[child]
    heap[child] = heap[parent]
    heap[parent] = small
    trace("swap","Move the smaller value toward the root",{queue:heap,vars:{parent,child,small}},2)
    child = parent
  }
}
return heap`,
    [
      [
        [7, 4, 2, 5],
        [2, 5, 4, 7],
      ],
      [
        [1, 1],
        [1, 1],
      ],
      [[], []],
    ],
    "a:nums",
  ),
  misc(
    "rank-by-pop",
    "Extract rank k",
    "Read values in ascending order from a min heap. Return the kth value or null if missing.",
    "Each removal exposes the next rank. Compare this full heap to the bounded max heap method in Top K.",
    "O(n log(n+1))",
    `const h = heap((x,y)=>x-y)
for(const x of a) h.push(x)
for(let i=1;h.data.length;i++){
  const x = h.pop()
  trace("pop","Extract rank "+i,{queue:h.data,vars:{rank:i,x}},2)
  if(i===k) return x
}
return null`,
    [
      [[9, -2, 3], 2, 3],
      [[3, 3], 2, 3],
      [[], 1, null],
    ],
  ),
];
const mergeRows = `const h = heap(([x,i],[y,j])=>x-y || i-j), out = []
for(let i=0;i<a.length;i++){
  if(a[i].length) h.push([a[i][0],i,0])
}
while(h.data.length){
  const [x,i,j] = h.pop()
  out.push(x)
  if(j+1<a[i].length) h.push([a[i][j+1],i,j+1])
  trace("take","Advance row "+i,{active:[i],queue:h.data.map(t=>t[0]),aux:out,vars:{i,column:j,x}},2)
}
`;
const rankMerged = mergeRows + "return out[k-1]??null";
const mergeCost = "O(N log(rows+1) + rows)";
const merging = [
  blend(
    "merge-rows",
    "Merge sorted streams",
    "Return one ascending array containing all N entries from the sorted input streams. Preserve all duplicate occurrences.",
    "Each row offers its smallest remaining entry. Refill only the row whose head won.",
    mergeCost,
    mergeRows + "return out",
    [
      [
        [[2, 3], [1, 3], [], [4]],
        [1, 2, 3, 3, 4],
      ],
      [[], []],
      [[[-3]], [-3]],
    ],
    undefined,
    "O(N + rows)",
  ),
  blend(
    "rank-rows",
    "Rank across sorted streams",
    "Return the kth number in the combined sorted order of N elements, counting duplicates. Return null when that rank is missing.",
    "Pop the smallest stream head repeatedly, recording the full order to inspect the requested position.",
    mergeCost,
    rankMerged,
    [
      [
        [
          [1, 2],
          [1, 4],
        ],
        2,
        1,
      ],
      [[[], [5]], 2, null],
      [[], 1, null],
    ],
    "a:lists k:k",
    "O(N + rows)",
  ),
  blend(
    "rank-matrix",
    "Rank in a sorted matrix",
    "A rectangular matrix has sorted rows and N entries. Return its kth smallest entry counting repeats, or null if absent.",
    "Rows supply separate sorted streams. The smallest available head gives the next global rank.",
    mergeCost,
    `if(a.some(row=>row.length!==a[0].length)) throw Error("Use rows of equal length")
` + rankMerged,
    [
      [
        [
          [1, 4],
          [2, 7],
        ],
        3,
        4,
      ],
      [[[3]], 1, 3],
      [[[1], [1]], 3, null],
    ],
    "a:lists k:k",
    "O(N + rows)",
  ),
  blend(
    "cover-streams",
    "Tightest covering interval",
    "Return the shortest closed interval containing at least one value from every row. Prefer the smaller left end on ties. Return [] if no rows or any row is empty.",
    "The smallest head must advance for the width to shrink. Every replacement is at least its predecessor, so the running maximum never falls.",
    mergeCost,
    `if(!a.length || a.some(row=>!row.length)) return []
const h = heap(([x,i],[y,j])=>x-y || i-j)
let hi = a[0][0], best = []
for(let i=0;i<a.length;i++){
  h.push([a[i][0],i,0])
  hi = Math.max(hi,a[i][0])
}
while(true){
  const [lo,i,j] = h.data[0]
  if(!best.length || hi-lo<best[1]-best[0]) best = [lo,hi]
  trace("cover","Check width before advancing row "+i,{active:[i],queue:h.data.map(t=>t[0]),aux:best,vars:{minimum:lo,maximum:hi}},2)
  if(j+1>=a[i].length) return best
  h.pop()
  hi = Math.max(hi,a[i][j+1])
  h.push([a[i][j+1],i,j+1])
}`,
    [
      [
        [
          [1, 4, 8],
          [3, 9],
          [6, 8],
        ],
        [8, 9],
      ],
      [[[], [2]], []],
      [
        [
          [1, 2],
          [2, 3],
        ],
        [2, 2],
      ],
      [[], []],
    ],
    undefined,
    "O(rows)",
  ),
  blend(
    "max-pairs",
    "Largest cross-array pairs",
    "From two sorted arrays return up to k pairs of values with the greatest sums. Break ties by earlier left index, then later right index. Count all index pairs.",
    "Start each of n left indices with the largest right value. Only the winning row can need a new candidate.",
    "O((n+k) log(n+1))",
    pairSums.replace("OUTPUT", "[a[i],b[j]]"),
    [
      [
        [1, 3],
        [2, 4],
        3,
        [
          [3, 4],
          [1, 4],
          [3, 2],
        ],
      ],
      [[2], [2], 3, [[2, 2]]],
      [[], [3], 1, []],
    ],
    "a:sorted b:sorted k:k",
    "O(n+k)",
  ),
];

export const buffers = [
  ...basics,
  ...twoHeaps,
  ...bits,
  ...rankings,
  ...merging,
];
