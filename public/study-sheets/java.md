## Java
### Read and sum integers
~~~java
import java.util.Scanner;
class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        long sum = 0;
        while (in.hasNextInt()) sum += in.nextInt();
        System.out.println(sum);
    }
}
~~~

Save as Main.java and run javac Main.java followed by java Main. The loop stops at end of input or the first non-integer token.

### Avoid overflow during multiplication
~~~java
int n = 100_000;
long pairs = (long) n * (n - 1) / 2;
~~~

Cast an operand before multiplying. Assigning an already overflowed int result to a long cannot recover the original value.

## Collections
### Sort and search
~~~java
int[] a = {9, 2, 6};
java.util.Arrays.sort(a);
int pos = java.util.Arrays.binarySearch(a, 5);
int insertion = pos < 0 ? -pos - 1 : pos;
~~~

A miss encodes the insertion point. A hit may be any occurrence among duplicates.

### Count words
~~~java
var counts = new java.util.HashMap<String, Integer>();
for (String word : "go go stop".split(" ")) {
    counts.merge(word, 1, Integer::sum);
}
int missing = counts.getOrDefault("wait", 0);
~~~

Local variable type inference with var requires Java 10 or later.

### Queue or stack
~~~java
var q = new java.util.ArrayDeque<Integer>();
q.addLast(4);
q.addLast(9);
int first = q.removeFirst();
int last = q.removeLast();
~~~

Remove from the front for FIFO, from the back for LIFO. Use pollFirst to receive null when empty.

## Text
### Compare and build
~~~java
StringBuilder out = new StringBuilder();
out.append("lab").append(4);
boolean match = "lab4".equals(out.toString());
~~~

Use equals for string content. The equality operator on references checks identity.
