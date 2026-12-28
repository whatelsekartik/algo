import { define } from "./model.ts";
const structure = (
  mode: Parameters<typeof define>[1],
  prereq: string,
  format: string,
) => define("Structures", mode, prereq, format);
export const structures = [
  structure(
    "tree",
    "#tree",
    "Use unique insert keys, then a search and a delete. Use null to skip an operation.",
  )(
    "avl",
    "AVL tree",
    "O(n log n) build",
    "O(n)",
    "Keep a search tree shallow by rotating local imbalances.",
    "Store subtree heights. Balance is left height minus right height. At ±2, rotate toward the shorter side. A child leaning away from the heavy side needs a preliminary rotation. Every rotation preserves in-order key order.",
    "Recompute the demoted node height first. A deletion can require repairs at several ancestors.",
    "Insert [30,10,20] to trigger a left-right repair. Then delete the new root.",
    "Walk down by key|Attach or splice a node|Refresh height and rotate|Traverse in order",
    `function solve({insert,search,remove}) {
  if(insert.length>16) throw Error("At most 16 keys.")
  const root={node:null}, h=t=>t?t.height:0, balance=t=>h(t.l)-h(t.r)
  function refresh(t){t.height=1+Math.max(h(t.l),h(t.r))}
  function show(type,message,focus,line) {
    const nodes=[], edges=[], labels=[], current=[], depths=[]
    const actual=t=>t?1+Math.max(actual(t.l),actual(t.r)):0
    function walk(t,p,d) {
      if(!t)return
      const i=nodes.length
      nodes.push(t.key);labels.push("b "+(actual(t.l)-actual(t.r)));depths.push(d)
      if(t===focus)current.push(i)
      if(p>=0)edges.push([p,i])
      walk(t.l,i,d+1);walk(t.r,i,d+1)
    }
    walk(root.node,-1,0)
    trace(type,message,{nodes,edges,labels,current,vars:{depths,height:depths.length?1+Math.max(...depths):0}},line)
  }
  function rotate(p,k,side) {
    const other=side==="l"?"r":"l", t=p[k], child=t[side]
    show("balance","Balance "+balance(t)+" at "+t.key+" · promote "+child.key,t,3)
    t[side]=child[other];child[other]=t;p[k]=child
    refresh(t);refresh(child)
    show("rotate",side==="l"?"Rotate right":"Rotate left",child,3)
  }
  function change(p,k,x,del) {
    const t=p[k]
    if(!t){
      if(!del){p[k]={key:x,l:null,r:null,height:1};show("insert","Attach "+x,p[k],2)}
      return
    }
    show("visit","Compare "+x+" with "+t.key,t,1)
    if(x!==t.key)change(t,x<t.key?"l":"r",x,del)
    else if(del){
      if(!t.l||!t.r){p[k]=t.l||t.r;show("delete","Splice out "+x,p[k],2);return}
      let next=t.r
      while(next.l)next=next.l
      t.key=next.key;change(t,"r",next.key,true)
    }
    refresh(t)
    if(Math.abs(balance(t))>1) {
      const side=balance(t)>0?"l":"r"
      if(balance(t)*balance(t[side])<0)rotate(t,side,side==="l"?"r":"l")
      rotate(p,k,side)
    }
  }
  for(const x of insert)change(root,"node",x,false)
  let t=root.node
  if(search!=null){
    while(t&&t.key!==search){show("search","Seek "+search,t,1);t=search<t.key?t.l:t.r}
    show("search",t?"Found "+search:"Key missing",t,1)
  }
  if(remove!=null)change(root,"node",remove,true)
  const order=[]
  function visit(t){if(t){visit(t.l);order.push(t.key);show("visit","In order · "+order,t,4);visit(t.r)}}
  visit(root.node)
  return order
}`,
    [
      { insert: [30, 10, 20, 40, 50, 60], search: 20, remove: 30 },
      [10, 20, 40, 50, 60],
    ],
    [{ insert: [3, 2, 1], search: 4, remove: 2 }, [1, 3]],
  ),
  structure(
    "tree",
    "#lesson/array",
    "Use min=true for a min heap. Change a heap index and extract a number of roots.",
  )(
    "heap",
    "Binary heap · priority changes",
    "O(n + k log n)",
    "O(n) with output",
    "Expose the highest-priority item without fully sorting the queue.",
    "In a complete tree the children of index i are 2i+1 and 2i+2. Heapify from the last parent up. After replacing a key, move up if it outranks its parent, otherwise sift down. Extraction moves the final leaf to the root.",
    "The array is level order. The second smallest item need not occupy index one.",
    "Toggle min to false. Compare the removal order, including ties.",
    "Build bottom up|Swap with the preferred neighbor|Change priority and repair|Extract and sift down",
    `function solve({a,min,change,extract}){
  if(a.length>20)throw Error("Use up to 20 entries.")
  const out=[],better=(i,j)=>min?a[i]<a[j]:a[i]>a[j]
  function show(message,active,line){
    trace("heap",message,{values:a,nodes:a,edges:a.slice(1).map((_,i)=>[i>>1,i+1]),current:active,active,vars:{out}},line)
  }
  function swap(i,j){[a[i],a[j]]=[a[j],a[i]];show("Exchange "+i+" and "+j,[i,j],2)}
  function down(i){
    while(2*i+1<a.length){
      let j=2*i+1
      if(j+1<a.length&&better(j+1,j))j++
      show("Compare parent and preferred child",[i,j],2)
      if(!better(j,i))break
      swap(i,j);i=j
    }
  }
  show("Initial level order",[],1)
  for(let i=(a.length>>1)-1;i>=0;i--)down(i)
  if(change){
    let [i,v]=change
    if(!Number.isInteger(i)||i<0||i>=a.length)throw Error("Index outside the heap.")
    a[i]=v;show("Replace priority",[i],3)
    while(i&&better(i,(i-1)>>1)){swap(i,(i-1)>>1);i=(i-1)>>1}
    down(i)
  }
  while(a.length&&extract-->0){
    out.push(a[0]);const last=a.pop()
    if(a.length)a[0]=last
    show("Extract root",[],4);down(0)
  }
  show("Queue repaired",[],4)
  return out
}`,
    [
      { a: [7, 4, 9, 2, 8, 5], min: true, change: [3, 1], extract: 3 },
      [1, 2, 4],
    ],
    [{ a: [3, 2, 3], min: false, change: null, extract: 3 }, [3, 3, 2]],
  ),
  structure("tree", "#tree", "Use short lowercase words and a query.")(
    "trie",
    "Trie · prefix lookup",
    "O(L + q) expected",
    "O(L)",
    "Share the common prefixes of a dictionary.",
    "Each outgoing character maps to one next node. A terminal flag distinguishes a stored word from a prefix. L counts all inserted characters and q the query length.",
    "Reaching the end of a query only proves a prefix exists.",
    "Query ca before and after inserting ca itself.",
    "Begin at root|Insert missing transitions|Mark word boundaries|Walk the query",
    `function solve({words,query}){
 const next=[new Map()], nodes=["∅"], edges=[], ends=new Set()
 function show(u,message,line){
   trace("visit",message,{nodes,edges,visited:[...ends],current:[u]},line)
 }
 show(0,"Empty prefix",1)
 for(const word of words){
   let u=0
   for(const ch of word){
     if(!next[u].has(ch)){
       const v=next.length;next.push(new Map());nodes.push(ch)
       next[u].set(ch,v);edges.push([u,v])
     }
     u=next[u].get(ch);show(u,"Follow "+ch,2)
   }
   ends.add(u);show(u,"Mark "+word+" complete",3)
 }
 let u=0
 for(const ch of query){
   if(!next[u].has(ch)){show(u,"Missing "+ch,4);return "absent"}
   u=next[u].get(ch);show(u,"Read "+ch,4)
 }
 return ends.has(u)?"word":"prefix"
}`,
    [{ words: ["car", "cat", "cap", "tea"], query: "ca" }, "prefix"],
    [{ words: ["cat"], query: "cat" }, "word"],
    [{ words: ["at"], query: "it" }, "absent"],
  ),
  structure(
    "tree",
    "#lesson/prefix #segment",
    "Use a one-based update index, a signed delta and an inclusive prefix end.",
  )(
    "fenwick",
    "Fenwick tree",
    "O(n log n) build",
    "O(n)",
    "Maintain prefix sums by jumping across powers of two.",
    "Cell i covers the last lowbit(i) values up to i. Adding lowbit finds the next block containing a changed value. Subtracting it consumes a block exactly once in a prefix query.",
    "Index zero has lowbit zero. Never start a one-based update there.",
    "Change index 3. Predict why blocks 3, 4 and 8 change.",
    "Draw containing blocks|Propagate each input|Apply a delta|Remove the lowest set bit",
    `function solve({a,index,delta,end}){
 const n=a.length,bit=Array(n+1).fill(0),edges=[]
 if(n>16||!Number.isInteger(index)||index<1||index>n||!Number.isInteger(end)||end<0||end>n)throw Error("Use up to 16 entries and valid indices.")
 const low=i=>i&-i
 for(let i=1;i<=n;i++)if(i+low(i)<=n)edges.push([i+low(i)-1,i-1])
 trace("start","Labels are block sums",{nodes:a.map((_,i)=>i+1),edges,values:a},1)
 function add(i,x,line){
   for(;i<=n;i+=low(i)){
     bit[i]+=x
     trace("update","Add "+x+" to block ["+(i-low(i)+1)+","+i+"]",{labels:bit.slice(1),current:[i-1],vars:{i,lowbit:low(i)}},line)
   }
 }
 a.forEach((x,i)=>add(i+1,x,2))
 a[index-1]+=delta;add(index,delta,3)
 let sum=0
 for(let i=end;i;i-=low(i)){
   sum+=bit[i]
   trace("query","Consume disjoint block",{current:[i-1],values:a,vars:{sum,i}},4)
 }
 return sum
}`,
    [{ a: [3, 1, 4, 1, 5, 9, 2, 6], index: 3, delta: 2, end: 7 }, 27],
    [{ a: [1], index: 1, delta: -1, end: 1 }, 0],
  ),
  structure(
    "ring",
    "#lesson/queue",
    "Use capacity 3–10. A number enqueues and null dequeues.",
  )(
    "ring",
    "Circular queue",
    "O(m) operations",
    "O(capacity)",
    "Recycle vacated slots without shifting the remaining elements.",
    "The first item lives at head. Inserting at (head+size) mod capacity wraps to the first slot after the last. Size distinguishes a full ring from an empty ring.",
    "A modulo calculation alone cannot detect overflow.",
    "Fill all slots, remove the first and reuse its position.",
    "Allocate slots|Read front or write tail|Wrap modulo capacity|Read FIFO order",
    `function solve({capacity:n,ops}){
 if(!Number.isInteger(n)||n<3||n>10)throw Error("Capacity must be 3–10.")
 let head=0,size=0
 const values=Array(n).fill(null)
 trace("start","Empty ring",{values},1)
 for(const x of ops){
   let i=head,action
   if(x===null){
     if(size){values[i]=null;head=(head+1)%n;size--;action="Dequeue"}
     else action="Empty · skip"
   }else if(size<n){
     i=(head+size)%n;values[i]=x;size++;action="Enqueue "+x
   }else action="Full · skip"
   trace("operation",action,{values,active:[i],vars:{head,size,next:(head+size)%n}},i===0?3:2)
 }
 return Array.from({length:size},(_,i)=>values[(head+i)%n])
}`,
    [{ capacity: 5, ops: [1, 4, 2, 8, null, null, 9, 7, 6] }, [2, 8, 9, 7, 6]],
    [{ capacity: 3, ops: [null, 1, null] }, []],
  ),
  structure(
    "memory",
    "#languages",
    "Supply a value and increment. This is a conceptual C++ lifetime model.",
  )(
    "memory",
    "C++ · ownership and lifetime",
    "O(1)",
    "O(1)",
    "Follow a value through allocation, a borrowed reference and destruction.",
    "Model a unique_ptr<int> owner in main and a helper taking int&. Both names reach the same logical allocation. Returning destroys the reference binding. Resetting the owner destroys the integer. The diagram assigns symbolic IDs and makes no ABI or address claims.",
    "An alias does not extend the lifetime of its referent. Never dereference it after destruction.",
    "Change the increment. Which frame owns the object?",
    "Enter main|Allocate with make_unique|Pass by reference and mutate|Return and reset owner",
    `function solve({value,increment}){
 const stack=["main"],values=[]
 trace("call","Enter main",{stack,values},1)
 values.push(value);stack[0]="main · owner → H0"
 trace("allocate","auto owner = make_unique<int>("+value+")",{stack,values,labels:["H0"]},2)
 stack.push("bump · int& x → H0")
 trace("call","bump(*owner)",{stack,active:[0]},3)
 values[0]+=increment
 trace("write","x += "+increment,{values,vars:{x:values[0]}},3)
 stack.pop()
 const result=values[0]
 trace("return","Reference leaves scope",{stack,vars:{result}},4)
 trace("free","owner.reset() destroys H0",{stack:["main · owner → null"],values:[],active:[]},4)
 return result
}`,
    [{ value: 7, increment: 3 }, 10],
    [{ value: 0, increment: -1 }, -1],
  ),
];
structures.push(
  structure("buckets", "#hash", "List integer keys. Use at most 18 entries.")(
    "chaining",
    "Hash table · separate chaining",
    "O(n²) worst",
    "O(n)",
    "Keep every colliding key in a short bucket list.",
    "Normalize negative remainders, then compare keys within just one chain. Duplicates leave the set unchanged. Average constant lookup needs well-distributed keys and controlled load.",
    "A collision alone does not prove equality. Deleting a key removes only that link.",
    "Choose multiples of five to trigger the worst case.",
    "Allocate five chains|Normalize remainder|Check equality|Insert a new key",
    `function solve(keys){
 const buckets=Array.from({length:5},()=>[])
 let size=0
 trace("start","Five empty chains",{values:buckets.map(()=>null)},1)
 for(const x of keys){
   const i=(x%5+5)%5
   trace("hash",x+" maps to bucket "+i,{active:[i],vars:{x,i}},2)
   if(buckets[i].includes(x)){trace("skip","Key already stored",{},3);continue}
   buckets[i].push(x);size++
   trace("insert","Append to chain",{values:buckets.map(row=>row.join(" → ")||"∅"),vars:{size}},4)
 }
 return size
}`,
    [[2, 7, -3, 4, 9, 2], 5],
    [[], 0],
  ),
  structure(
    "links",
    "#linkedlist",
    "Supply integer values and a zero-based removal position.",
  )(
    "doubly",
    "Doubly linked list",
    "O(n)",
    "O(n)",
    "Walk forward to a node, splice it out and follow links in reverse.",
    "Store both neighbors of each node. Once the target is located, reconnect the predecessor and successor in constant time. A separate tail handles reverse iteration.",
    "Removing the tail changes the reverse starting point. Removing the head must clear the new first node’s previous pointer.",
    "Delete the first element, then the final element.",
    "Link both directions|Advance to the requested node|Reconnect neighbors|Walk backward",
    `function solve({a,index}){
 const next=a.map((_,i)=>i+1<a.length?i+1:-1),prev=a.map((_,i)=>i-1)
 let head=a.length?0:-1,tail=a.length-1
 trace("start","Node IDs are input indices",{values:a,vars:{next,prev}},1)
 let i=head
 for(let j=0;j<index&&i>=0;j++){
   trace("visit","Follow next",{active:[i]},2);i=next[i]
 }
 if(i>=0){
   const l=prev[i],r=next[i]
   if(l>=0)next[l]=r;else head=r
   if(r>=0)prev[r]=l;else tail=l
   next[i]=prev[i]=-1
   trace("splice","Bypass node "+i,{active:[],fixed:[i],vars:{next,prev,head,tail}},3)
 }
 const out=[]
 for(let j=tail;j>=0;j=prev[j]){
   out.push(a[j]);trace("visit","Follow previous",{active:[j],vars:{next,prev,out}},4)
 }
 return out
}`,
    [{ a: [3, 8, 2, 5], index: 1 }, [5, 2, 3]],
    [{ a: [7], index: 0 }, []],
  ),
  structure(
    "links",
    "#lesson/queue",
    "Use [side,value] to insert or [side] to remove. Sides are L and R.",
  )(
    "deque",
    "Deque · both ends",
    "O(m²) worst with array shifts",
    "O(m)",
    "Insert and remove at either end of a sequence.",
    "Model logical front and back with a JavaScript array. The front operation may shift every slot. A circular buffer implements both ends without that shift.",
    "A deque is an interface. Its guarantees depend on the backing storage.",
    "Build a palindrome by adding matching values at opposite ends.",
    "Initialize both ends|Choose an endpoint|Push or remove|Read front to back",
    `function solve(ops){
 const a=[]
 trace("start","Empty deque",{values:a},1)
 for(const [side,x] of ops){
   const left=side==="L"
   if(x===undefined){if(left)a.shift();else a.pop()}
   else if(left)a.unshift(x);else a.push(x)
   trace("edit",(x===undefined?"Remove at ":"Add at ")+side,{values:a,active:a.length?[left?0:a.length-1]:[],vars:{size:a.length}},3)
 }
 return a
}`,
    [
      [["R", 2], ["L", 1], ["R", 3], ["L"]],
      [2, 3],
    ],
    [[["L"]], []],
  ),
  structure(
    "ring",
    "#linkedlist",
    "Values form a cycle. Count step nodes, then unlink the last.",
  )(
    "circular",
    "Circular linked list · Josephus",
    "O(n · step)",
    "O(n)",
    "Eliminate every kth participant as a pointer circles a ring.",
    "Each original slot stores a link to the next live node. Keep the predecessor immediately behind the cursor. Skipping the cursor trades one pointer write for a deletion without moving the other nodes.",
    "After deleting a participant, resume counting at the successor.",
    "Find the survivor with seven participants and step three.",
    "Close the ring|Count live links|Bypass a node|Stop at a self-loop",
    `function solve({a,step}){
 if(a.length<3||a.length>10||!Number.isInteger(step)||step<1||step>12)throw Error("Use 3–10 entries and step 1–12.")
 const next=a.map((_,i)=>(i+1)%a.length)
 let prev=a.length-1
 trace("start","Last points to first",{values:a,vars:{next}},1)
 while(next[prev]!==prev){
   for(let j=1;j<step;j++){
     prev=next[prev]
     trace("count","Count "+j,{active:[prev],vars:{next}},2)
   }
   const victim=next[prev]
   next[prev]=next[victim];a[victim]=null
   trace("skip","Unlink slot "+victim,{values:a,active:[next[prev]],vars:{next,prev}},3)
 }
 return a[prev]
}`,
    [{ a: [1, 2, 3, 4, 5, 6, 7], step: 3 }, 4],
    [{ a: [2, 4, 6], step: 1 }, 6],
  ),
);
