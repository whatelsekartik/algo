import { family } from "./define.ts";
const trie = family(
  23,
  "canvas",
  "words:words s:text",
  "tree",
  `const nodes=["∅"],edges=[],children=[new Map()],end=new Set()
trace("root","Start with an empty prefix",{nodes,edges},2)
for(const word of words){
  let node=0
  for(const c of word){
    if(!children[node].has(c)){
      const id=nodes.length
      children[node].set(c,id)
      children.push(new Map())
      nodes.push(c)
      edges.push([node,id])
    }
    node=children[node].get(c)
    trace("insert","Follow or create the next prefix",{nodes,edges,current:[node],vars:{word,c}},2)
  }
  end.add(node)
  trace("mark","Mark a complete word in green",{visited:[...end],current:[]},2)
}
function step(node,c,i){
  const next=children[node].get(c)
  trace("lookup",next===undefined?"This prefix is absent":"Read "+c,{current:[next??node],vars:{c,i}},2)
  return next
}`,
);
export const prefixes = [
  trie(
    "trie",
    "Exact dictionary lookup",
    "Build a prefix tree from words. Is s a complete word?",
    "Every prefix has a node, but only a marked endpoint proves membership.",
    "O(L + n)",
    `let node=0
for(let i=0;i<s.length;i++){
  node=step(node,s[i],i)
  if(node===undefined)return false
}
return end.has(node)`,
    [
      [["cart", "car"], "car", true],
      [["ab"], "a", false],
      [[], "", false],
    ],
    undefined,
    "O(L)",
  ),
  trie(
    "matches",
    "Dictionary spans",
    "Report every inclusive interval of s matching a dictionary word, ordered by start then end. Use at most 16 text characters.",
    "Start a fresh walk at every position. After one missing edge no longer word can match there.",
    "O(L+n²)",
    `if(s.length>16)throw Error("Use at most 16 characters.")
const out=[]
for(let i=0;i<s.length;i++){
  let node=0
  for(let j=i;j<s.length;j++){
    node=step(node,s[j],j)
    if(node===undefined)break
    if(end.has(node))out.push([i,j])
  }
}
return out`,
    [
      [
        ["a", "aa"],
        "aa",
        [
          [0, 0],
          [0, 1],
          [1, 1],
        ],
      ],
      [[], "abc", []],
      [["x"], "", []],
    ],
    undefined,
    "O(L + output)",
  ),
  trie(
    "wildcard",
    "One-character wildcards",
    "Does s match any whole word if each dot can stand for one character?",
    "A dot opens all outgoing edges, while an ordinary character restricts the next level to matching edges.",
    "O(L+n)",
    `let frontier=[0]
for(const c of s){
  frontier=frontier.flatMap(i=>c==="."?[...children[i].values()]:children[i].has(c)?[children[i].get(c)]:[])
  trace("branch","Advance one level",{current:frontier,queue:frontier,vars:{c}},2)
  if(!frontier.length)return false
}
return frontier.some(i=>end.has(i))`,
    [
      [["day", "dawn"], "d.y", true],
      [["a"], "..", false],
      [[], ".", false],
    ],
    undefined,
    "O(L)",
  ),
  trie(
    "extra",
    "Fewest uncovered letters",
    "Cover disjoint spans of s with dictionary words. Minimize the number of letters left over.",
    "dp[i] skips the next letter at cost one or follows a word to an already solved suffix.",
    "O(L+n²)",
    `const dp=Array(s.length+1).fill(0)
for(let i=s.length-1;i>=0;i--){
  dp[i]=1+dp[i+1]
  let node=0
  for(let j=i;j<s.length;j++){
    node=step(node,s[j],j)
    if(node===undefined)break
    if(end.has(node))dp[i]=Math.min(dp[i],dp[j+1])
  }
  trace("fill","Keep the cheaper suffix",{aux:dp.slice(i),vars:{i,cost:dp[i]}},2)
}
return dp[0]`,
    [
      [["go", "goal"], "xgoal", 1],
      [[], "ab", 2],
      [["a"], "", 0],
    ],
    undefined,
    "O(L+n)",
  ),
  trie(
    "suggest",
    "Autocomplete prefixes",
    "For every successive nonempty prefix of s, return the first three distinct matching words in ASCII order.",
    "Visit a terminal before its descendants because a prefix sorts before every extension.",
    "O(L·(n+1)) for fixed alphabet and bounded word length",
    `const out=[]
let node=0
for(let i=0;i<s.length;i++){
  if(node!==undefined)node=step(node,s[i],i)
  const found=[]
  function visit(j,p){
    if(found.length===3)return
    if(end.has(j))found.push(p)
    for(const c of [...children[j].keys()].sort())visit(children[j].get(c),p+c)
  }
  if(node!==undefined)visit(node,s.slice(0,i+1))
  trace("suggest","Read up to three terminal words",{aux:found,vars:{i}},2)
  out.push(found)
}
return out`,
    [
      [
        ["cat", "cab", "car", "can"],
        "cat",
        [["cab", "can", "car"], ["cab", "can", "car"], ["cat"]],
      ],
      [[], "x", [[]]],
      [["a"], "", []],
    ],
    undefined,
    "O(L+output)",
  ),
];
