import { define } from "./model.ts";

const sequence = define(
  "Structures",
  "sequence",
  "#lesson/array",
  "Append up to 24 integers. Capacity starts at one.",
);
const probe = define(
  "Structures",
  "buckets",
  "#lesson/count",
  "Use capacity 2–16 and up to 24 integer keys. Return the query slot, or −1. Repeated keys share a slot.",
);
const disjoint = define(
  "Structures",
  "tree",
  "#studio/components",
  "Use 1–12 vertices numbered from zero and up to 24 union pairs. Return the final number of components.",
);
const arithmetic = define(
  "Strings",
  "text",
  "#studio/naive",
  "Use ASCII text, with a half-open substring [l, r). Return its base-31 polynomial hash modulo 1009.",
);
export const foundations = [
  sequence(
    "dynamic",
    "Dynamic array growth",
    "O(1) amortized per append, O(n) at resize",
    "O(n)",
    "Keep spare slots so most appends need only one write.",
    "Double capacity whenever the next item would overflow. The old buffers hold 1, 2, 4, … elements. Summing that series gives fewer than 2n copies across n appends. This is a model of a doubling vector. Libraries may choose different growth policies.",
    "Length counts live entries. A spare slot cannot be read as an initialized element.",
    "Compare the fourth and fifth appends. When could an old pointer become invalid?",
    "Reserve a slot|Allocate twice as much space|Copy each live entry|Publish the new buffer|Append one element",
    `function solve(input) {
  if(input.length>24||!input.every(Number.isInteger))throw Error("Use up to 24 integers")
  let data=[null], size=0, copies=0
  trace("allocate","Begin with one empty slot",{values:data,vars:{size,capacity:1}},1)
  for(const v of input){
    if(size===data.length){
      const next=Array(2*size).fill(null)
      trace("allocate","The buffer is full. Reserve a larger one below.",{aux:next,active:[]},2)
      for(let j=0;j<size;j++){
        next[j]=data[j]; copies++
        trace("copy","Preserve entry "+j,{active:[j],aux:next,vars:{size,copies,capacity:data.length}},3)
      }
      data=next
      trace("release","Switch buffers. The old slots are no longer live.",{values:data,active:[],aux:[],vars:{size,copies,capacity:data.length}},4)
    }
    data[size++]=v
    trace("append","Write "+v+" into the first free slot",{values:data,active:[size-1],vars:{size,copies,capacity:data.length}},5)
  }
  return data.slice(0,size)
}`,
    [
      [4, 7, 2, 9, 1],
      [4, 7, 2, 9, 1],
    ],
    [[], []],
    [
      [-1, 0],
      [-1, 0],
    ],
  ),
  probe(
    "probing",
    "Open addressing · linear probing",
    "O(m) worst per operation with m slots",
    "O(m)",
    "Store keys directly in a table. Walk forward on collisions, wrapping at the end.",
    "Hash to the home slot. Search follows the same probe sequence as insertion. A never-used slot proves absence because insertion would have stopped there. A full table needs a probe bound. Consecutive occupied slots form clusters that slow down lookups.",
    "Deleting a key by clearing the slot can hide later keys. This insert-only implementation would need tombstones or cluster repair to support deletion.",
    "Place three keys with home slot 4 in a five-slot table. Where does the third land?",
    "Hash to a home slot|Examine the next slot|Place a new key|Search along the same chain",
    `function solve({capacity,keys,query}){
  if(capacity<2||capacity>16||keys.length>24||!keys.every(Number.isInteger))throw Error("Use 2–16 slots and up to 24 keys.")
  const slots=Array(capacity).fill(null)
  function locate(key,insert){
    const home=((key%capacity)+capacity)%capacity
    trace("hash","Home slot of "+key+" is "+home,{values:slots,active:[home],vars:{key,home}},insert?1:4)
    for(let offset=0;offset<capacity;offset++){
      const i=(home+offset)%capacity
      const hit=slots[i]===key, free=slots[i]===null
      trace("compare",hit?"Found the key":free?"Unused slot":"Collision. Advance one slot.",{active:[i],vars:{key,home,i,offset}},2)
      if(hit)return i
      if(free){
        if(!insert)return -1
        slots[i]=key
        trace("insert","Claim slot "+i,{values:slots},3)
        return i
      }
    }
    if(insert)throw Error("Table full. Increase capacity.")
    return -1
  }
  for(const k of keys)locate(k,true)
  return locate(query,false)
}`,
    [{ capacity: 5, keys: [4, 9, -1], query: -1 }, 1],
    [{ capacity: 2, keys: [1, 3], query: 5 }, -1],
    [{ capacity: 3, keys: [0, 0], query: 0 }, 0],
  ),
  disjoint(
    "dsu",
    "Union–find · path compression",
    "O(n + q α(n)) amortized for q unions",
    "O(n)",
    "Represent each set by a rooted tree. Its root is the set representative.",
    "Follow parent pointers to find a root. Rewire visited nodes to point directly to it. Linking the smaller tree beneath the larger one limits height even before compression. Connectivity depends only on the representative, so compression preserves the partition.",
    "Link roots, never arbitrary members. Moving a non-root can split an existing set.",
    "Join two pairs and then the pair roots. Query a leaf again and watch its parent change.",
    "Create singleton sets|Find both roots|Compress the path|Link the smaller root",
    `function solve({n,pairs}){
  if(n<1||n>12||pairs.length>24)throw Error("Use 1–12 vertices and up to 24 unions.")
  const nodes=Array.from({length:n},(_,i)=>i),parent=nodes.slice(),size=nodes.map(()=>1)
  let count=n
  function draw(type,message,current,line){
    const edges=nodes.filter(v=>v!==parent[v]).map(v=>[parent[v],v])
    trace(type,message,{nodes,edges,current,labels:nodes.map(i=>parent[i]===i?"×"+size[i]:""),vars:{parent,count}},line)
  }
  function find(v){
    draw("visit","Check the parent of "+v,[v],2)
    if(parent[v]!==v){
      const root=find(parent[v])
      if(root!==parent[v]){
        parent[v]=root
        draw("compress","Link "+v+" directly to "+root,[v,root],3)
      }
    }
    return parent[v]
  }
  draw("start","Each vertex represents one set",[],1)
  for(const p of pairs){
    if(!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isInteger(v)||v<0||v>=n))throw Error("Invalid union pair")
    let a=find(p[0]), b=find(p[1])
    if(a===b){ draw("skip","Already connected",[a],4);continue }
    if(size[a]<size[b])[a,b]=[b,a]
    parent[b]=a;size[a]+=size[b];count--
    draw("union","Attach root "+b+" beneath "+a,[a,b],4)
  }
  return count
}`,
    [
      {
        n: 5,
        pairs: [
          [0, 1],
          [2, 3],
          [0, 2],
          [3, 1],
        ],
      },
      2,
    ],
    [{ n: 1, pairs: [] }, 1],
    [
      {
        n: 3,
        pairs: [
          [0, 2],
          [1, 2],
        ],
      },
      1,
    ],
  ),
  arithmetic(
    "string-hash",
    "Substring hashing",
    "O(n) preprocessing, O(1) query",
    "O(n)",
    "Turn a substring into a small integer without rereading its characters.",
    "Each character appends one base-31 digit to a prefix value. The contribution before l is multiplied by 31 for every extra character up to r. Subtract that shifted prefix from H[r], then normalize the remainder. Hash equality is only a candidate match.",
    "Use the length r−l as the exponent. Check characters directly before declaring equality.",
    "Find two copies of the same word in a sentence and compare their substring values.",
    "Set H[0] = 0 and P[0] = 1|Extend the prefix and power tables|Subtract the shifted prefix",
    `function solve({text,l,r}){
  if(!/^[ -~]*$/.test(text)||l<0||l>r||r>text.length)throw Error("Use ASCII and 0 ≤ l ≤ r ≤ length.")
  const h=[0],p=[1],m=1009
  trace("start","The empty prefix has value zero",{values:[...text],aux:h,vars:{powers:p}},1)
  for(let i=0;i<text.length;i++){
    h.push((31*h[i]+text.charCodeAt(i))%m)
    p.push(31*p[i]%m)
    trace("write","Append "+text[i]+" to the prefix",{active:[i],aux:h,vars:{i,power:p[i+1],prefix:h[i+1]}},2)
  }
  const result=((h[r]-h[l]*p[r-l])%m+m)%m
  trace("query","Remove the characters before index "+l,{active:Array.from({length:r-l},(_,i)=>i+l),vars:{left:h[l],right:h[r],power:p[r-l],result}},3)
  return result
}`,
    [{ text: "abcabc", l: 3, r: 6 }, 499],
    [{ text: "", l: 0, r: 0 }, 0],
    [{ text: "zab", l: 1, r: 3 }, 78],
  ),
];
