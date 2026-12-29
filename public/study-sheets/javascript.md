## Collections
### Transform a list
~~~js
const marks = [6, 9, 4, 8]
const passed = marks.filter(n => n >= 5)
const percent = passed.map(n => n * 10)
const sum = passed.reduce((a, b) => a + b, 0)
~~~

The initial accumulator keeps the sum defined even when no scores pass.

### Sort numbers without mutating input
~~~js
const values = [10, 2, 2, -1]
const sorted = [...values].sort((a, b) => a - b)
// [-1, 2, 2, 10]
~~~

Default sorting compares strings. A numeric comparator fixes the order of 2 and 10.

### Count and deduplicate
~~~js
const ids = ["a", "b", "a"]
const freq = new Map()
for (const id of ids) {
  freq.set(id, (freq.get(id) ?? 0) + 1)
}
const unique = [...new Set(ids)]
~~~

Map keys can be objects. Two separate objects with the same fields are different keys.

## Data
### Preserve zero values
~~~js
const entry = { attempts: 0 }
const tries = entry?.attempts ?? 3
const next = { ...entry, attempts: tries + 1 }
~~~

Nullish coalescing falls back only for null and undefined. The spread creates a shallow copy.

### Parse JSON
~~~js
const data = JSON.parse('{"scores":[6,9]}')
if (!Array.isArray(data.scores)) throw Error("Expected a list")
const text = JSON.stringify(data, null, 2)
~~~

Parsing verifies syntax. Check the shape separately.

## Async
### Fetch JSON
~~~js
async function load(url) {
  const res = await fetch(url)
  if (!res.ok) throw Error(String(res.status))
  return res.json()
}
~~~

An HTTP 404 still resolves the fetch promise. Check the status before reading data.

### Wait for independent work
~~~js
const results = await Promise.all([load("/a"), load("/b")])
~~~

In a module the results follow input order. Use Promise.allSettled when one failure should leave other results available.
