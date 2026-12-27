import { define } from "./model.ts";
const tree = define(
  "Structures",
  "tree",
  "#tree #segment",
  "Use the example format with zero-based indices and inclusive endpoints.",
);
const rooted = `function solve({parent,u,v}){
 const nodes=parent.map((_,i)=>i),n=nodes.length
 if(n>18||parent[0]!==-1||parent.some((p,i)=>i&&(!Number.isInteger(p)||p<0||p>=i)))throw Error("Use root −1 and parent indices smaller than each child.")
 const children=nodes.map(()=>[]),depth=[0],edges=[]
 for(let i=1;i<n;i++){
   children[parent[i]].push(i);edges.push([parent[i],i]);depth[i]=depth[parent[i]]+1
 }
 trace("start","Root at vertex zero",{nodes,edges,labels:depth},1)
`;
const g = { parent: [-1, 0, 0, 1, 1, 2, 2, 3, 3], u: 8, v: 4 },
  single = { parent: [-1], u: 0, v: 0 };
export const ranges = [
  tree(
    "lca",
    "Lowest common ancestor · binary lifting",
    "O(n log n) build, O(log n) query",
    "O(n log n)",
    "Find where two routes to the root first meet.",
    "Column j stores the ancestor 2ʲ steps above each node. Compose two half jumps to build a column. Equalize depths first, then take the largest paired jumps whose destinations still differ. The next parent is shared.",
    "A node is its own ancestor. Stop immediately if depth alignment makes the endpoints equal.",
    "Compare siblings, a node with its ancestor, and nodes in different root subtrees.",
    "Compute depths|Double ancestor jumps|Match depths|Lift both without merging",
    rooted +
      `
 const up=[parent.map(p=>Math.max(0,p))]
 for(let j=1;(1<<j)<=n;j++){
   const prev=up[j-1];up.push(prev.map(x=>prev[x]))
   trace("double","Ancestors "+(1<<j)+" edges above each vertex",{labels:up[j],vars:{j}},2)
 }
 if(depth[u]<depth[v])[u,v]=[v,u]
 for(let j=up.length-1;j>=0;j--)if(depth[u]-depth[v]>=1<<j){
   u=up[j][u];trace("lift","Equalize depth",{current:[u,v],vars:{u,v,j}},3)
 }
 if(u!==v){
   for(let j=up.length-1;j>=0;j--)if(up[j][u]!==up[j][v]){
     u=up[j][u];v=up[j][v]
     trace("pair","Lift together",{current:[u,v],vars:{u,v,j}},4)
   }
   u=parent[u]
 }
 trace("return","Common ancestor "+u,{current:[u]},4)
 return u
}`,
    [g, 1],
    [single, 0],
    [{ ...g, v: 6 }, 0],
  ),
  tree(
    "heavy",
    "Heavy-light decomposition",
    "O(n)",
    "O(n)",
    "Lay out a tree so each heavy chain occupies consecutive positions.",
    "A vertex follows its largest child on the same chain. Every light edge leads to a subtree smaller than half its parent, limiting any upward route to logarithmically many chain switches. The array below is the flattened order.",
    "A chain head is a vertex ID, not its flat index. A range data structure would be needed for fast path updates.",
    "Change the parent of a leaf and find the chain that changes.",
    "Root the tree|Measure subtree sizes|Visit heavy children first|Start new chains for light edges",
    rooted +
      `
 const size=nodes.map(()=>1),heavy=nodes.map(()=>-1),head=nodes.map(()=>-1),values=[],selected=[]
 for(let i=n-1;i>=0;i--){
   for(const c of children[i]){
     size[i]+=size[c]
     if(heavy[i]===-1||size[c]>size[heavy[i]])heavy[i]=c
   }
   if(heavy[i]>=0)selected.push(heavy[i]-1)
   trace("measure","Largest child of "+i+" is "+heavy[i],{current:[i],labels:size,selected,vars:{heavy}},2)
 }
 function visit(i,h){
   values.push(i);head[i]=h
   trace("chain","Vertex "+i+" joins chain "+h,{values,labels:head,current:[i],vars:{h}},h===i?4:3)
   if(heavy[i]>=0)visit(heavy[i],h)
   for(const c of children[i])if(c!==heavy[i])visit(c,c)
 }
 visit(0,0)
 return values
}`,
    [g, [0, 1, 3, 7, 8, 4, 2, 5, 6]],
    [single, [0]],
  ),
  tree(
    "treedp",
    "Tree DP · independent set",
    "O(n)",
    "O(n)",
    "Choose as many vertices as possible with no adjacent pair.",
    "If the root is chosen each child must be skipped. If skipped, each child takes its own better state. The child subtrees share no vertices, so the counts add. Labels show take/skip.",
    "The best answer may exclude the root. Do not choose each subtree independently before fixing its parent.",
    "Try a star and compare choosing its center to all leaves.",
    "Build children|Process children first|Combine take and skip|Maximize at the root",
    rooted +
      `
 const take=nodes.map(()=>1),skip=nodes.map(()=>0),labels=nodes.map(()=>null)
 for(let i=n-1;i>=0;i--){
   for(const c of children[i]){
     take[i]+=skip[c]
     skip[i]+=Math.max(take[c],skip[c])
   }
   labels[i]=take[i]+"/"+skip[i]
   trace("combine","Take "+i+" or skip it",{current:[i],visited:children[i],labels,vars:{take:take[i],skip:skip[i]}},3)
 }
 return Math.max(take[0],skip[0])
}`,
    [g, 6],
    [single, 1],
  ),
  tree(
    "lazy",
    "Lazy propagation · range additions",
    "O(n + q log n)",
    "O(n)",
    "Update a range without descending to every leaf.",
    "A fully covered node increases its sum by delta times interval length. The pending tag records what its children still owe. Push before partial descent and recompute from children after combining. Labels are sum and pending delta.",
    "A pending tag applies to each element. Adding it only once to a block sum loses the length factor.",
    "Apply two overlapping updates and query just one endpoint.",
    "Build interval sums|Cover a node and defer|Push on partial overlap|Combine children",
    `function solve({a,updates,query}){
 const nodes=[],edges=[],sum=[],tag=[]
 if(!a.length||a.length>12)throw Error("Choose 1–12 entries.")
 function build(l,r){
   const i=nodes.length;nodes.push(l+"–"+r);tag.push(0);edges[i]=[]
   if(l===r)sum[i]=a[l]
   else{
     const m=(l+r)>>1,x=build(l,m),y=build(m+1,r)
     edges[i]=[x,y];sum[i]=sum[x]+sum[y]
   }
   return i
 }
 build(0,a.length-1)
 const labels=()=>sum.map((s,i)=>s+" / "+tag[i])
 trace("build","Sum / pending delta",{nodes,edges:edges.flatMap((row,i)=>row.map(j=>[i,j])),labels:labels()},1)
 function apply(i,n,d){sum[i]+=n*d;tag[i]+=d}
 function visit(i,l,r,x,y,d){
   if(y<l||r<x)return 0
   if(x<=l&&r<=y){
     if(d!==undefined)apply(i,r-l+1,d)
     trace("cover",d===undefined?"Read covered sum":"Defer child updates",{current:[i],labels:labels(),vars:{l,r,sum:sum[i]}},2)
     return sum[i]
   }
   const m=(l+r)>>1,[left,right]=edges[i]
   if(tag[i]){
     apply(left,m-l+1,tag[i]);apply(right,r-m,tag[i]);tag[i]=0
     trace("push","Transfer pending delta",{current:[left,right],labels:labels()},3)
   }
   const res=visit(left,l,m,x,y,d)+visit(right,m+1,r,x,y,d)
   sum[i]=sum[left]+sum[right]
   trace("combine","Combine intersecting pieces",{current:[i],labels:labels(),vars:{l,r,res}},4)
   return res
 }
 for(const op of updates)visit(0,0,a.length-1,...op)
 return visit(0,0,a.length-1,...query)
}`,
    [
      {
        a: [3, 1, 2, 4],
        updates: [
          [0, 3, 5],
          [1, 2, -2],
        ],
        query: [1, 3],
      },
      18,
    ],
    [{ a: [8], updates: [], query: [0, 0] }, 8],
  ),
  define(
    "Structures",
    "table",
    "#lesson/prefix",
    "Use a nonempty array and an inclusive interval.",
  )(
    "sparse",
    "Sparse table · range minimum",
    "O(n log n) build, O(1) query",
    "O(n log n)",
    "Answer static minimum queries using two overlapping power-of-two blocks.",
    "Row k combines adjacent blocks of length 2ᵏ⁻¹. For a query, choose the largest power of two no longer than the interval and anchor a block at each end. Their overlap is harmless for minimum.",
    "Overlapping sums would count entries twice. A point update can invalidate many blocks.",
    "Inspect which indices both blocks cover for a length-five query.",
    "Label block lengths|Seed unit ranges|Combine adjacent halves|Compare two covering blocks",
    `function solve({a,l,r}){
 const n=a.length,h=Math.floor(Math.log2(n))+1,d=[a]
 if(!n||n>20||l<0||r>=n||r<l)throw Error("Use 1–20 values and 0 ≤ l ≤ r < n.")
 trace("start","Rows are block lengths",{rows:Array.from({length:h},(_,i)=>1<<i),cols:a.map((_,i)=>i)},1)
 for(let i=0;i<n;i++)trace("seed","Original value",{},2,{at:[0,i],value:a[i],deps:[]})
 for(let k=1;k<h;k++){
   d[k]=[]
   for(let i=0;i+(1<<k)<=n;i++){
     const j=i+(1<<(k-1)),value=Math.min(d[k-1][i],d[k-1][j])
     d[k][i]=value
     trace("combine","Minimum from adjacent halves",{},3,{at:[k,i],value,deps:[[k-1,i],[k-1,j]]})
   }
 }
 const k=Math.floor(Math.log2(r-l+1)),j=r-(1<<k)+1
 trace("query","Two blocks cover the query",{active:[k*n+l,k*n+j],vars:{l,r,k,j}},4)
 return Math.min(d[k][l],d[k][j])
}`,
    [{ a: [7, 3, 9, 2, 4, 1, 8], l: 1, r: 4 }, 2],
    [{ a: [9], l: 0, r: 0 }, 9],
  ),
];
ranges.push(
  tree(
    "persistent",
    "Persistent segment tree",
    "O(n + log n)",
    "O(n + log n)",
    "Change a single value and keep the old range sums accessible.",
    "Copy only nodes along the root-to-leaf path of a point update. The new root shares each untouched child with the previous version. Highlighted nodes belong exclusively to the new version.",
    "Never mutate a shared child. Changing it would corrupt every version referencing that subtree.",
    "Update the leftmost leaf and count the number of new nodes.",
    "Build initial sums|Descend to the updated leaf|Copy ancestors on return|Read both version roots",
    `function solve({a,index,value}){
 if(a.length<1||a.length>8||!(index>=0&&index<a.length))throw Error("Use 1–8 values and a valid index.")
 const nodes=[],children=[],labels=[],edges=[],visited=[]
 function alloc(l,r,left,right,x){
   const i=nodes.length
   nodes.push(l+"-"+r);labels.push(x);children.push([left,right])
   if(l!==r)edges.push([i,left],[i,right])
   return i
 }
 function build(l,r){
   if(l===r)return alloc(l,r,null,null,a[l])
   const m=(l+r)>>1,x=build(l,m),y=build(m+1,r)
   return alloc(l,r,x,y,labels[x]+labels[y])
 }
 const old=build(0,a.length-1)
 trace("start","Version zero",{nodes,edges,labels},1)
 function update(i,l,r){
   trace("visit","Follow the affected range",{current:[i]},2)
   let [x,y]=children[i]
   const m=(l+r)>>1
   if(l<r){
     if(index<=m)x=update(x,l,m)
     else y=update(y,m+1,r)
   }
   const j=alloc(l,r,x,y,l===r?value:labels[x]+labels[y])
   visited.push(j)
   trace("copy","Create a new node and share untouched children",{nodes,edges,labels,visited,current:[j]},3)
   return j
 }
 const next=update(old,0,a.length-1)
 trace("finish","Old and new roots",{current:[old,next],vars:{old,next}},4)
 return [labels[old],labels[next]]
}`,
    [{ a: [2, 1, 3, 4], index: 1, value: 8 }, [10, 17]],
    [{ a: [3], index: 0, value: 0 }, [3, 0]],
  ),
  tree(
    "redblack",
    "Red-black tree · left-leaning insertion",
    "O(n log n) build",
    "O(n)",
    "Maintain equal black heights while inserting ordered keys.",
    "A red incoming link joins two binary nodes into a conceptual multi-key node. Rotate a lone right red link left, fix consecutive left reds by rotating right, then split a pair of red children. Blacken the root after every insertion.",
    "A red label denotes the link from the parent. Intermediate frames may show a temporary rule violation.",
    "Insert increasing keys and compare height with the ordinary BST.",
    "Attach a red leaf|Rotate left to remove right lean|Rotate right on a red chain|Flip colors and blacken root",
    `function solve(keys){
 const root={}
 const red=t=>!!t?.red
 function show(t,msg,line){
   const nodes=[],edges=[],labels=[],current=[],visited=[]
   function walk(a,p){
     if(!a)return
     const i=nodes.length;nodes.push(a.key);labels.push(a.red?"red":"black")
     if(a.red)visited.push(i)
     if(a===t)current.push(i)
     if(p!==null)edges.push([p,i])
     walk(a.l,i);walk(a.r,i)
   }
   walk(root.t,null)
   trace("balance",msg,{nodes,edges,labels,current,visited},line)
 }
 function rotate(p,k,d){
   const t=p[k],s=d==="r"?"l":"r",v=t[d]
   t[d]=v[s];v[s]=t;v.red=t.red;t.red=true;p[k]=v
   show(v,d==="r"?"Rotate left":"Rotate right",d==="r"?2:3)
 }
 function add(p,k,x){
   let t=p[k]
   if(!t){p[k]={key:x,red:true};show(p[k],"Attach red leaf",1);return}
   if(x===t.key)return
   add(t,x<t.key?"l":"r",x)
   if(red(t.r)&&!red(t.l)){rotate(p,k,"r");t=p[k]}
   if(red(t.l)&&red(t.l.l)){rotate(p,k,"l");t=p[k]}
   if(red(t.l)&&red(t.r)){
     t.red=!t.red;t.l.red=false;t.r.red=false
     show(t,"Split a temporary four-node",4)
   }
 }
 for(const x of keys){add(root,"t",x);root.t.red=false;show(root.t,"Root is black",4)}
 return root.t?.key??null
}`,
    [[1, 2, 3, 4, 5, 6, 7], 4],
    [[2, 1], 2],
  ),
  tree(
    "treap",
    "Treap · Cartesian tree",
    "O(n²) worst",
    "O(n)",
    "Combine search order on keys with min-heap order on priorities.",
    "The lowest priority is necessarily the root. Partition the remaining keys around it and build each side recursively. These examples supply priorities explicitly to make the shape reproducible.",
    "Expected logarithmic height relies on independent random priorities. Sorted priorities can make a chain.",
    "Keep the keys and reverse their priorities. Predict the root.",
    "Read [key,priority] pairs|Choose a minimum priority|Partition by key|Recurse left and right",
    `function solve(pairs){
 const nodes=[],labels=[],edges=[]
 if(new Set(pairs.map(p=>p[0])).size!==pairs.length)throw Error("Keys must be unique.")
 trace("start","Labels show priorities",{values:pairs.map(p=>p[0])},1)
 function build(a,p){
   if(!a.length)return
   const [key,priority]=a.reduce((x,y)=>x[1]<=y[1]?x:y)
   const i=nodes.length
   nodes.push(key);labels.push(priority)
   if(p>=0)edges.push([p,i])
   trace("root","Minimum priority in this range",{nodes,edges,labels,current:[i],vars:{key,priority}},2)
   const left=a.filter(x=>x[0]<key),right=a.filter(x=>x[0]>key)
   trace("split","Partition around "+key,{vars:{left:left.length,right:right.length}},3)
   build(left,i);build(right,i)
 }
 build(pairs,-1)
 return nodes
}`,
    [
      [
        [5, 2],
        [1, 3],
        [8, 4],
        [3, 1],
      ],
      [3, 1, 5, 8],
    ],
    [[[2, 1]], [2]],
  ),
  tree(
    "suffix-tree",
    "Suffix tree · compressed trie",
    "O(n²)",
    "O(n²) with copied labels",
    "Index every suffix by compressing character chains into one edge.",
    "Append a unique terminal symbol so no suffix ends inside another. Insert each suffix into a radix tree. When only part of an edge matches, split the edge and attach both remaining tails to the new internal node. Node labels name incoming edge text.",
    "This direct construction is quadratic. A linear-time suffix-tree construction requires a different algorithm.",
    "Compare banana with a word whose letters are all distinct.",
    "Add a unique terminator|Follow a matching edge|Split on a mismatch|Attach the suffix leaf",
    `function solve(text){
 if(!/^[a-z]{1,10}$/.test(text))throw Error("Use 1–10 lowercase letters.")
 const s=text+"$",nodes=["∅"],parents=[-1],children=[new Map()],labels=["root"]
 function show(i,msg,line){
   trace("suffix",msg,{nodes,edges:parents.slice(1).map((p,j)=>[p,j+1]),labels,current:[i]},line)
 }
 function add(p,word,label){
   const i=nodes.length
   children[p].set(word[0],i);nodes.push(word);parents.push(p);children.push(new Map());labels.push(label)
   return i
 }
 show(0,"Reserve $ as terminator",1)
 for(let i=0;i<s.length;i++){
   let u=0,t=s.slice(i)
   while(children[u].has(t[0])){
     const v=children[u].get(t[0]),edge=nodes[v]
     let j=0
     while(j<edge.length&&edge[j]===t[j])j++
     if(j===edge.length){u=v;show(v,"Consume "+edge,2)}
     else{
       u=add(u,edge.slice(0,j),"split")
       nodes[v]=edge.slice(j);parents[v]=u;children[u].set(nodes[v][0],v)
       show(u,"Split after "+j+" characters",3)
     }
     t=t.slice(j)
   }
   show(add(u,t,i),"Attach suffix "+i,4)
 }
 return children.filter(c=>!c.size).length
}`,
    ["banana", 7],
    ["aaa", 4],
  ),
);
