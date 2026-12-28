import { define } from "./model.ts";
const geometry = define(
  "Geometry",
  "geometry",
  "#lesson/array",
  "Enter integer coordinate pairs in the range −1000 to 1000.",
);
const plane = `function solve(points){
 if(points.length>20||points.some(p=>p.length!==2||p.some(x=>!Number.isInteger(x)||Math.abs(x)>1000)))throw Error("Use up to 20 coordinate pairs.")
 const nodes=points.map((_,i)=>i)
 trace("start","Labels are input indices",{points,nodes},1)
 function turn(i,j,k){
   const [x,y]=points[i],[a,b]=points[j],[c,d]=points[k]
   const det=(a-x)*(d-y)-(b-y)*(c-x)
   trace("turn",det>0?"Left turn":det<0?"Right turn":"Collinear",{current:[i,j,k],vars:{i,j,k,det}},2)
   return Math.sign(det)
 }
`;
const math = define(
  "Number theory",
  "sequence",
  "#lesson/sum",
  "Enter small integer inputs. Arithmetic uses JavaScript numbers except where BigInt appears.",
);
const greedy = define(
  "Greedy",
  "sequence",
  "#intervals",
  "Supply a list of pairs as in the examples.",
);
const strings = define(
  "Strings",
  "text",
  "#lesson/linear",
  "Use a short ASCII string.",
);
export const advanced = [
  geometry(
    "orientation",
    "Orientation",
    "O(1)",
    "O(1)",
    "Classify the turn from the first directed segment to a third point.",
    "The determinant of the two displacement vectors is signed double area. A positive sign means counterclockwise in Cartesian coordinates. Zero means that the vectors are collinear.",
    "Screen y increases downward. Project Cartesian points with y inverted.",
    "Reverse the first two points. What happens to the sign?",
    "Plot three points|Compute the signed cross product",
    plane +
      `
 if(points.length!==3)throw Error("Supply three points.")
 return turn(0,1,2)
}`,
    [
      [
        [0, 0],
        [3, 1],
        [2, 4],
      ],
      1,
    ],
    [
      [
        [1, 1],
        [2, 2],
        [3, 3],
      ],
      0,
    ],
  ),
  geometry(
    "intersection",
    "Segment intersection",
    "O(1)",
    "O(1)",
    "Test whether two closed segments share a point.",
    "An intersection requires overlapping projections on both axes and opposite or zero orientations on each supporting line. The projection test handles separated collinear segments.",
    "An endpoint touch counts as intersection.",
    "Make both segments collinear, first touching and then separated.",
    "Plot endpoints|Check orientations|Check projected intervals",
    plane +
      `
 if(points.length!==4)throw Error("Supply four endpoints.")
 const edges=[[0,1],[2,3]]
 trace("segments","AB and CD",{edges},1)
 const cross=turn(0,1,2)*turn(0,1,3)<=0&&turn(2,3,0)*turn(2,3,1)<=0
 const overlap=[0,1].every(d=>{
   const [a,b,c,e]=points.map(p=>p[d])
   return Math.max(Math.min(a,b),Math.min(c,e))<=Math.min(Math.max(a,b),Math.max(c,e))
 })
 trace("check","Check both projections",{vars:{overlap,cross}},3)
 return cross&&overlap
}`,
    [
      [
        [0, 0],
        [4, 4],
        [0, 4],
        [4, 0],
      ],
      true,
    ],
    [
      [
        [0, 0],
        [1, 1],
        [2, 2],
        [3, 3],
      ],
      false,
    ],
  ),
  geometry(
    "hull",
    "Convex hull · monotone chain",
    "O(n log n)",
    "O(n)",
    "Wrap a point cloud with its smallest convex polygon.",
    "Sort by x then y. Each half retains left turns only. A removed middle point lies on or inside the replacement envelope and cannot be an extreme point of that chain. Each index enters and leaves a chain at most once.",
    "This version omits intermediate collinear points and repeated coordinates.",
    "Move an interior point outside the hull. Which boundary edges disappear?",
    "Sort and deduplicate|Check the most recent turn|Pop or extend|Join the two chains",
    plane +
      `
 const order=[...new Map(nodes.map(i=>[points[i].join(),i])).values()]
 order.sort((i,j)=>points[i][0]-points[j][0]||points[i][1]-points[j][1])
 if(order.length<2)return order
 const links=a=>a.slice(1).map((v,i)=>[a[i],v])
 function chain(a){
   const stack=[]
   for(const u of a){
     while(stack.length>=2&&turn(stack.at(-2),stack.at(-1),u)<=0){
       stack.pop();trace("pop","Remove an interior point",{edges:links(stack),stack},3)
     }
     stack.push(u);trace("push","Extend boundary",{current:[u],edges:links(stack),stack},3)
   }
   return stack.slice(0,-1)
 }
 const hull=chain(order).concat(chain(order.reverse()))
 trace("finish","Close the polygon",{edges:links([...hull,hull[0]]),visited:hull,stack:[],current:[]},4)
 return hull
}`,
    [
      [
        [0, 0],
        [3, 0],
        [1, 1],
        [3, 3],
        [0, 3],
      ],
      [0, 1, 3, 4],
    ],
    [
      [
        [0, 0],
        [1, 1],
        [2, 2],
      ],
      [0, 2],
    ],
  ),
  geometry(
    "closest",
    "Closest pair · sweep line",
    "O(n²) worst",
    "O(n)",
    "Find the smallest squared distance between two points.",
    "Sweep left to right. Once the squared horizontal gap alone exceeds the best squared distance, every earlier point is also too far. This version scans all remaining candidates without a balanced y index.",
    "Compare squared gaps to squared distances. Repeated points yield zero.",
    "Arrange every point vertically to expose the worst case.",
    "Sort point indices|Stop at the x boundary|Keep the shortest segment",
    plane +
      `
 if(points.length<2)throw Error("Use at least two points.")
 const order=nodes.slice().sort((i,j)=>points[i][0]-points[j][0])
 let best=Infinity,edges=[]
 for(let k=1;k<order.length;k++){
   const i=order[k]
   for(let h=k-1;h>=0;h--){
     const j=order[h],dx=points[i][0]-points[j][0]
     if(dx*dx>best)break
     const dy=points[i][1]-points[j][1],d=dx*dx+dy*dy
     if(d<best){best=d;edges=[[i,j]]}
     trace("compare","Sweep at x = "+points[i][0],{current:[i,j],edges,vars:{dx,dy,d,best}},3)
   }
 }
 return best
}`,
    [
      [
        [0, 0],
        [2, 5],
        [3, 4],
        [7, 1],
      ],
      2,
    ],
    [
      [
        [0, 0],
        [0, 0],
      ],
      0,
    ],
  ),
  math(
    "gcd",
    "Euclidean algorithm",
    "O(log min(a,b)) for positive inputs",
    "O(1)",
    "Find the largest common divisor by shrinking the larger operand.",
    "Common divisors of a and b divide a−qb for every integer q. Taking q as the quotient leaves a remainder below b and preserves exactly the same common divisors.",
    "Stop before taking a remainder with zero divisor.",
    "Try consecutive Fibonacci numbers and count the divisions.",
    "Take absolute values|Replace (a,b) by (b,a mod b)|Return the last nonzero value",
    `function solve([a,b]){
 a=Math.abs(a);b=Math.abs(b)
 trace("start","Start with magnitudes",{values:[a,b]},1)
 while(b){
   const r=a%b
   trace("divide",a+" mod "+b+" = "+r,{values:[a,b,r],labels:["a","b","r"],active:[2]},2)
   ;[a,b]=[b,r]
 }
 return a
}`,
    [[252, 105], 21],
    [[-14, 0], 14],
  ),
  math(
    "power",
    "Fast exponentiation",
    "O(log e) multiplications",
    "O(1) registers",
    "Evaluate an integer power exactly by squaring.",
    "Maintain result × base^remaining. When the low bit is one, absorb one base into the result. Square the base and halve the remaining exponent. BigInt multiplication cost grows with the digits.",
    "A JavaScript Number loses integer precision for large powers. Return decimal text here.",
    "Compare exponents 15 and 16. Count set bits.",
    "Start with 1|Absorb an odd factor|Square and halve",
    `function solve([base,e]){
 if(!Number.isSafeInteger(base)||!Number.isInteger(e)||e<0||e>16)throw Error("Integer base and exponent 0–16.")
 let x=BigInt(base),r=1n
 trace("start","Read bits from the right",{values:e.toString(2).split("")},1)
 while(e){
   if(e%2)r*=x
   trace("bit","Low bit "+e%2,{vars:{e,x:String(x),product:String(r)}},2)
   e=Math.floor(e/2);if(e)x*=x
 }
 return String(r)
}`,
    [[3, 13], "1594323"],
    [[2, 0], "1"],
    [[999999, 4], "999996000005999996000001"],
  ),
  math(
    "factors",
    "Prime factorization",
    "O(√n)",
    "O(log n) output",
    "Peel off the smallest divisor until the remainder is prime.",
    "Every composite number has a factor at most its square root. Dividing out each smaller factor completely ensures each recorded divisor is prime.",
    "The remainder can be a prime larger than the final trial divisor.",
    "Factor a square, then a prime.",
    "Start with n|Remove each small factor fully|Append any leftover prime",
    `function solve(n){
 if(!Number.isInteger(n)||n<1||n>1000000)throw Error("Use n from 1 to 1000000.")
 const values=[]
 trace("start","Trial division",{vars:{n}},1)
 for(let d=2;d*d<=n;d++)while(n%d===0){
   n/=d;values.push(d)
   trace("divide","Remove "+d,{values,vars:{d,n}},2)
 }
 if(n>1)values.push(n)
 trace("return","Prime factors",{values},3)
 return values
}`,
    [360, [2, 2, 2, 3, 3, 5]],
    [13, [13]],
    [1, []],
  ),
  math(
    "choose",
    "Combinatorics · Pascal row",
    "O(nk)",
    "O(k)",
    "Count k-element subsets of n objects.",
    "Classify subsets by whether they contain the new object. Adding C(i−1,j) and C(i−1,j−1) counts both disjoint cases. A descending scan preserves the old row.",
    "Ascending updates would reuse an item.",
    "Compare k with n−k and explain the symmetry.",
    "Seed C(0,0)|Update right to left|Read column k",
    `function solve([n,k]){
 if(!Number.isInteger(n)||!Number.isInteger(k)||k<0||k>n||n>30)throw Error("Require 0 ≤ k ≤ n ≤ 30.")
 const values=Array(k+1).fill(0);values[0]=1
 trace("start","Empty subset",{values},1)
 for(let i=1;i<=n;i++)for(let j=Math.min(i,k);j>0;j--){
   values[j]+=values[j-1]
   trace("add","Count subsets of size "+j,{values,active:[j,j-1],vars:{i,j}},2)
 }
 return values[k]
}`,
    [[6, 3], 20],
    [[5, 0], 1],
  ),
  greedy(
    "fractional",
    "Fractional knapsack",
    "O(n log n)",
    "O(n)",
    "Maximize value by taking divisible portions of items.",
    "Sort by value per unit weight. Exchanging a lower-density portion with the same weight at higher density improves any solution that skips a richer available item.",
    "This exchange fails for indivisible items. Compare with the 0/1 table.",
    "Change capacity from 50 to 30. Which item becomes fractional?",
    "Sort [weight,value] by density|Take the largest fitting fraction|Stop at zero capacity",
    `function solve({items,capacity}){
 if(items.some(([w,v])=>w<=0||v<0)||capacity<0)throw Error("Positive weights and nonnegative values and capacity.")
 items.sort(([a,b],[c,d])=>d/c-b/a)
 const values=items.map(([w,v])=>v/w)
 trace("start","Densities in descending order",{values},1)
 let total=0
 for(let i=0;i<items.length&&capacity;i++){
   const [w,v]=items[i],part=Math.min(1,capacity/w)
   total+=part*v;capacity-=part*w
   trace("take","Take "+part+" of item "+i,{active:[i],vars:{total,capacity}},2)
 }
 return total
}`,
    [
      {
        items: [
          [10, 60],
          [20, 100],
          [30, 120],
        ],
        capacity: 50,
      },
      240,
    ],
    [{ items: [[4, 20]], capacity: 1 }, 5],
  ),
  greedy(
    "jobs",
    "Job sequencing",
    "O(n²)",
    "O(n)",
    "Earn the most profit from one-slot jobs with deadlines.",
    "Consider profits in descending order. Put a job in the latest free slot before its deadline. This leaves earlier slots free for tighter deadlines. Feasible sets of unit jobs satisfy the exchange property.",
    "The method assumes one unit of work per job and nonnegative profit.",
    "Add a low-value job due immediately. Which slot remains available?",
    "Sort [deadline,profit] by profit|Look backward for a free slot|Accept or skip",
    `function solve(jobs){
 const values=jobs.map(()=>null)
 jobs.sort((a,b)=>b[1]-a[1])
 let profit=0
 trace("start","Each cell is a time slot",{values},1)
 for(const [deadline,p] of jobs){
   let j=Math.min(deadline,values.length)-1
   while(j>=0&&values[j]!=null)j--
   if(j>=0){values[j]=p;profit+=p}
   trace("place",j>=0?"Reserve slot":"No slot before deadline",{values,active:j>=0?[j]:[],vars:{profit,deadline,p}},3)
 }
 return profit
}`,
    [
      [
        [2, 100],
        [1, 19],
        [2, 27],
        [1, 25],
        [3, 15],
      ],
      142,
    ],
    [
      [
        [1, 2],
        [1, 9],
      ],
      9,
    ],
  ),
  greedy(
    "huffman",
    "Huffman coding · merge cost",
    "O(n² log n)",
    "O(n)",
    "Build a prefix-code tree with minimum weighted depth.",
    "The two lowest frequencies can be exchanged into sibling leaves at maximum depth without increasing cost. Contract their parent and solve the smaller problem. Each merge adds the sum of its child frequencies to the total encoded bit count.",
    "This teaching version re-sorts the frontier each round. A priority queue improves the running time.",
    "Give all symbols the same frequency. Compare several tie orders.",
    "Start with leaf frequencies|Remove two minimum trees|Attach a combined parent",
    `function solve(nodes){
 if(nodes.some(x=>x<=0))throw Error("Use positive frequencies.")
 const q=nodes.map((_,i)=>i),edges=[]
 let bits=0
 trace("start","One leaf per symbol",{nodes,edges},1)
 while(q.length>1){
   q.sort((i,j)=>nodes[i]-nodes[j])
   const a=q.shift(),b=q.shift(),i=nodes.length
   trace("pick","Merge the two smallest",{current:[a,b],queue:q.map(j=>nodes[j])},2)
   nodes.push(nodes[a]+nodes[b]);bits+=nodes[i]
   edges.push([i,a],[i,b]);q.push(i)
   trace("combine","New weight "+nodes[i],{nodes,edges,current:[i],queue:q.map(j=>nodes[j]),vars:{bits}},3)
 }
 return bits
}`,
    [[5, 9, 12, 13, 16, 45], 224],
    [[1, 1], 2],
  ),
  strings(
    "z",
    "Z algorithm",
    "O(n)",
    "O(n)",
    "Measure how much of the prefix reappears at each position.",
    "Maintain the rightmost known matching interval [l,r). Inside it, reuse a prefix match clipped to r. Extra successful comparisons extend r, so the total extension work is linear.",
    "This implementation defines Z[0] as zero.",
    "Use a string of identical characters to see reuse.",
    "Start with an empty box|Reuse an earlier Z value|Extend and update the box",
    `function solve(s){
 const values=s.split(""),z=values.map(()=>0)
 trace("start","Zero prefix lengths",{values,aux:z},1)
 for(let i=1,l=0,r=0;i<s.length;i++){
   if(i<r)z[i]=Math.min(r-i,z[i-l])
   trace("reuse","Known length "+z[i],{aux:z,active:[i],vars:{i,l,r}},2)
   while(i+z[i]<s.length&&s[z[i]]===s[i+z[i]])z[i]++
   if(i+z[i]>r){l=i;r=i+z[i]}
   trace("extend","Match length "+z[i],{aux:z,vars:{i,l,r}},3)
 }
 return z
}`,
    ["ababa", [0, 0, 3, 0, 1]],
    ["aaaa", [0, 3, 2, 1]],
  ),
  strings(
    "suffix",
    "Suffix array · direct construction",
    "O(n² log n)",
    "O(n²)",
    "Index a text by sorting the starting positions of its suffixes.",
    "Lexicographic order groups all suffixes beginning with a query prefix together. Binary search can locate that contiguous range. This direct construction copies suffixes and comparison-sorts them.",
    "Repeated prefixes make comparisons expensive. Large inputs call for a more efficient construction.",
    "Find the adjacent suffixes beginning with ana.",
    "Enumerate suffixes|Order by text|Return start indices",
    `function solve(s){
 const values=s.split(""),rows=[]
 trace("start","Enumerate starting indices",{values},1)
 for(let i=0;i<s.length;i++){
   rows.push([s.slice(i),i])
   trace("suffix",s.slice(i),{active:[i],aux:rows.map(x=>x[0])},1)
 }
 rows.sort(([a],[b])=>a<b?-1:a>b?1:0)
 const order=rows.map(x=>x[1])
 trace("order","Read sorted suffix starts",{active:[],aux:rows.map(x=>x[0]),vars:{order}},2)
 return order
}`,
    ["banana", [5, 3, 1, 0, 4, 2]],
    ["aaa", [2, 1, 0]],
  ),
  strings(
    "manacher",
    "Manacher · longest palindrome",
    "O(n)",
    "O(n)",
    "Find the longest mirrored substring using previously computed radii.",
    "Insert sentinels between letters to unify even and odd centers. Inside the rightmost palindrome, mirror a known radius and clip it at the right edge. Further expansion advances that edge.",
    "The separator here is null so it cannot collide with an input character.",
    "Compare abba with aba. Where do their centers lie?",
    "Interleave separators|Mirror within the frontier|Expand equally on both sides|Return the widest substring",
    `function solve(s){
 const a=[null]
 for(const ch of s)a.push(ch,null)
 const p=a.map(()=>0)
 let c=0,r=0,best=0
 trace("start","Dots separate characters",{values:a},1)
 for(let i=0;i<a.length;i++){
   if(i<r)p[i]=Math.min(r-i,p[2*c-i])
   trace("mirror","Initial radius "+p[i],{active:[i],aux:p,vars:{i,c,r}},2)
   while(i-p[i]>0&&i+p[i]+1<a.length&&a[i-p[i]-1]===a[i+p[i]+1])p[i]++
   if(i+p[i]>r){c=i;r=i+p[i]}
   if(p[i]>p[best])best=i
   trace("expand","Radius "+p[i],{active:[i-p[i],i+p[i]],aux:p,vars:{i,c,r,best}},3)
 }
 return a.slice(best-p[best],best+p[best]+1).join("")
}`,
    ["abbac", "abba"],
    ["banana", "anana"],
    ["", ""],
  ),
];
advanced.push(
  math(
    "inverse",
    "Modular inverse · small residues",
    "O(m)",
    "O(1)",
    "Find the residue x satisfying ax ≡ 1 modulo m.",
    "A solution exists precisely when a and m are coprime. Enumerating the m possible residues once is sufficient for this small classroom model. The examples use ordinary integer arithmetic.",
    "Division modulo a composite number can be undefined. Check whether a unit exists before dividing.",
    "Compare the multiplication tables for 3 and 4 modulo 8.",
    "Normalize the residue|Try successive multipliers|Stop at one or exhaust the residues",
    `function solve([a,m]){
 if(!Number.isInteger(m)||m<2||m>40||!Number.isInteger(a)||Math.abs(a)>1000)throw Error("Use a small integer and modulus 2–40.")
 a=(a%m+m)%m
 const values=[]
 trace("start","Residue "+a,{vars:{a,m}},1)
 for(let i=0;i<m;i++){
   const r=i*a%m;values.push(r)
   trace("multiply",i+" × "+a+" mod "+m+" = "+r,{values,active:[i],vars:{i,r}},2)
   if(r===1)return i
 }
 return null
}`,
    [[3, 8], 3],
    [[4, 8], null],
  ),
  math(
    "bits",
    "Bitwise operations · set bits",
    "O(popcount) word operations",
    "O(1)",
    "Count the selected positions in a small bitmask.",
    "Subtracting one flips the lowest set bit and every bit below it. AND with the original clears exactly that bit. Each iteration removes a single selected position.",
    "JavaScript bitwise operators use 32-bit words. The lab limits input to 16 bits.",
    "Compare 15 with 16. Which mask takes more steps?",
    "Start with a mask|Isolate its lowest bit|Clear the bit and increment",
    `function solve(n){
 if(!Number.isInteger(n)||n<0||n>65535)throw Error("Use 0–65535.")
 const bits=x=>x.toString(2).padStart(16,"0").split("")
 let count=0
 trace("start","16-bit mask",{values:bits(n)},1)
 while(n){
   const low=n&-n
   trace("isolate","Set bit worth "+low,{active:[15-Math.log2(low)],vars:{n,low}},2)
   n=n&(n-1);count++
   trace("clear","Clear one bit",{values:bits(n),active:[],vars:{n,count}},3)
 }
 return count
}`,
    [13, 3],
    [0, 0],
    [65535, 16],
  ),
);
