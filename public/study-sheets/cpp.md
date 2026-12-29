## C++17
### Read a sequence
~~~cpp
#include <iostream>
#include <vector>
int main() {
    int n;
    if (!(std::cin >> n) || n < 0) return 1;
    std::vector<int> a(n);
    long long sum = 0;
    for (int& x : a) {
        if (!(std::cin >> x)) return 1;
        sum += x;
    }
    std::cout << sum << '\n';
}
~~~

A reference in the loop writes directly into the vector. A plain int would update a copy.

### Compile locally
~~~sh
g++ -std=c++17 -Wall -Wextra main.cpp -o demo
./demo
~~~

Try input 3 5 8 -2. The output should be 11.

## Algorithms
### Sort and search
~~~cpp
#include <algorithm>
#include <vector>
std::vector<int> v{9, 4, 4, 7};
std::sort(v.begin(), v.end());
auto it = std::lower_bound(v.begin(), v.end(), 5);
auto index = it - v.begin(); // 2
~~~

The iterator points at the first element at least 5. Check it against v.end() before dereferencing.

### Prefix sums
~~~cpp
std::vector<long long> p(v.size() + 1);
for (std::size_t i = 0; i < v.size(); ++i)
    p[i + 1] = p[i] + v[i];
auto firstTwo = p[2] - p[0];
~~~

For a half-open interval [l, r), subtract p[l] from p[r]. An empty interval gives zero.

## Containers
### Frequencies
~~~cpp
#include <unordered_map>
std::unordered_map<int, int> count;
for (int x : v) ++count[x];
bool seen = count.find(8) != count.end();
~~~

Indexing inserts a missing key. Use find for a read-only check.

### Minimum priority queue
~~~cpp
#include <queue>
#include <functional>
std::priority_queue<int, std::vector<int>, std::greater<int>> q;
q.push(7);
q.push(3);
int smallest = q.top();
q.pop();
~~~

Read top before popping. Both require a nonempty queue.
