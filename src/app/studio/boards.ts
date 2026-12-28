import { define } from "./model.ts";
const board = define(
  "Backtracking",
  "board",
  "#recursion #queens",
  "Enter a JSON board. Sudoku accepts 4×4 or 9×9, using zero for an empty cell.",
);
export const boards = [
  board(
    "sudoku",
    "Sudoku solver",
    "O(nᵉ · n⁴) upper bound",
    "O(n²)",
    "Complete a square board by exploring legal candidates in each empty cell.",
    "At every recursive entry all assigned cells respect row, column and box constraints. Pick the cell with the fewest available digits. An empty domain proves that the current branch cannot lead to a solution. Here e is the count of blanks and each state also scans the board for candidates.",
    "Clearing a tentative digit on failure protects the parent state. Verify given clues before searching.",
    "Remove two clues and compare the call stack. Can you construct an inconsistent board?",
    "Validate clues|Choose a constrained blank|Place and recurse|Undo on failure",
    `function solve(board){
 const n=board.length,k=Math.sqrt(n),stack=[]
 if(![4,9].includes(n)||board.some(row=>row.length!==n||row.some(x=>!Number.isInteger(x)||x<0||x>n)))throw Error("Expected square grid of digits 0 to n.")
 function legal(r,c,v){
   for(let i=0;i<n;i++){
     const x=r-r%k+Math.floor(i/k),y=c-c%k+i%k
     if(board[r][i]===v||board[i][c]===v||board[x][y]===v)return false
   }
   return true
 }
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){
   const v=board[r][c]
   board[r][c]=0
   if(v&&!legal(r,c,v))throw Error("Conflicting givens.")
   board[r][c]=v
 }
 trace("start","Check rows, columns and boxes",{board},1)
 function visit(){
   let best=null
   for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!board[i][j]){
     const choices=[]
     for(let v=1;v<=n;v++)if(legal(i,j,v))choices.push(v)
     if(!best||choices.length<best.choices.length)best={i,j,choices}
   }
   if(!best)return true
   const {i,j,choices}=best,active=[i*n+j]
   trace("choose",choices.length?"Fewest legal options":"Dead end",{active,vars:{i,j,choices}},2)
   for(const v of choices){
     stack.push(i+","+j+"="+v);board[i][j]=v
     trace("place","Try "+v,{board,stack,active,vars:{i,j,choices}},3)
     if(visit())return true
     stack.pop();board[i][j]=0
     trace("undo","Restore blank",{board,stack,active,vars:{i,j,choices}},4)
   }
   return false
 }
 return visit()?board:null
}`,
    [
      [
        [1, 0, 0, 4],
        [0, 4, 1, 0],
        [2, 0, 4, 0],
        [0, 3, 0, 1],
      ],
      [
        [1, 2, 3, 4],
        [3, 4, 1, 2],
        [2, 1, 4, 3],
        [4, 3, 2, 1],
      ],
    ],
    [
      [
        [1, 2, 3, 0],
        [3, 4, 1, 2],
        [2, 1, 4, 3],
        [4, 3, 2, 1],
      ],
      [
        [1, 2, 3, 4],
        [3, 4, 1, 2],
        [2, 1, 4, 3],
        [4, 3, 2, 1],
      ],
    ],
  ),
  ...["Rat in a maze", "Word search"].map((name, w) =>
    board(
      w ? "word" : "maze",
      name,
      "O(rc·4ˡ)",
      "O(rc)",
      w
        ? "Spell a word by walking adjacent cells once each."
        : "Reach the bottom right from the origin without entering walls.",
      "Maintain a path of distinct cells. Each recursive call extends the path by one horizontal or vertical move. A failed branch restores the path. L is bounded by the board area or word length.",
      "A global visited set can suppress a valid word reached from a different prefix.",
      w
        ? "Try a word that would require revisiting a cell."
        : "Block both exits from the start using #.",
      "Set up the board|Check bounds and reuse|Choose a legal neighbor|Undo failed branches",
      `function solve({rows,word}){
 const board=rows.map(r=>[...r]),h=rows.length,b=board[0].length,stack=[]
 if(!h||!b||h>8||b>8||board.some(r=>r.length!==b))throw Error("Use a rectangle up to 8 × 8.")
 trace("start","Orthogonal moves only",{board},1)
 function walk(i,j){
   const cell=i*b+j
   if(i<0||i>=h||j<0||j>=b||stack.includes(cell))return false
   if(${w ? "board[i][j]!==word[stack.length]" : "board[i][j]==='#'"}){
     trace("reject","Cannot enter "+i+","+j,{active:[cell],fixed:stack},2)
     return false
   }
   stack.push(cell)
   trace("call","Enter "+i+","+j,{stack,active:[cell],fixed:stack},3)
   if(${w ? "stack.length===word.length" : "i===h-1&&j===b-1"})return true
   for(const [x,y] of [[0,1],[1,0],[0,-1],[-1,0]])
     if(walk(i+x,j+y))return true
   stack.pop()
   trace("undo","Backtrack",{stack,active:[],fixed:stack},4)
   return false
 }
 ${w ? "for(let i=0;i<h;i++)for(let j=0;j<b;j++)if(walk(i,j))return true;return false" : "return walk(0,0)"}
}`,
      [
        w
          ? { rows: ["CAT", "ERD", "OBX"], word: "CARE" }
          : { rows: ["..#", ".##", "..."] },
        true,
      ],
      [w ? { rows: ["AB"], word: "ABA" } : { rows: [".#", "#."] }, false],
    ),
  ),
];
