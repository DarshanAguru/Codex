---
id: 13-advanced-data-structures
order: 13
title: Advanced Data Structures (SegTree, Lazy, BIT, Sparse Table, DSU, Trie, Mo's, HLD)
level: Advanced
category: Advanced Structures
summary: Complete templates for DSU, String & XOR Trie, Fenwick Tree (BIT), Segment Tree + Lazy Propagation, Sparse Table, Sqrt/Mo's Algorithm, and HLD/Centroid overview.
tags: [Segment Tree, Fenwick Tree, Binary Indexed Tree, Union Find, Trie]
---

# Advanced Data Structures

> **When to use (instant pattern trigger):**
> - **Dynamic connectivity / components / Kruskal:** **DSU (Union-Find)** (`O(α(N))`)
> - **Prefix matching / max XOR pair:** **Trie / Binary XOR Trie** (`O(L)` / `O(32)`)
> - **Point update + prefix/range sum:** **Fenwick Tree (BIT)** (`O(log N)`, tiny constant!)
> - **Range query + point/range update (non-invertible ops like min/max/gcd/assign):** **Segment Tree (+ Lazy Propagation)** (`O(log N)`)
> - **Static idempotent RMQ (`min`, `max`, `gcd`, `and`, `or`) — NO updates:** **Sparse Table** (`O(1)` query!)
> - **Offline range queries without easy merge (e.g., distinct count in `[l, r]`):** **Mo's Algorithm** (`O((N + Q)√N)`)
> - **Path queries/updates on a Tree:** **Heavy-Light Decomposition (HLD)** (`O(log^2 N)`)

## Complexity Matrix

| Data Structure | Build | Point Update | Range Update | Range Query | Space |
| --- | --- | --- | --- | --- | --- |
| Prefix Sum | `O(N)` | ❌ | ❌ | `O(1)` | `O(N)` |
| Sparse Table (idempotent) | `O(N log N)` | ❌ | ❌ | **`O(1)`** | `O(N log N)` |
| Fenwick Tree (BIT) | `O(N)` | `O(log N)` | `O(log N)`* | `O(log N)` | `O(N)` |
| Segment Tree (iterative) | `O(N)` | `O(log N)` | ❌ | `O(log N)` | `O(2N)` |
| **Segment Tree + Lazy** | `O(N)` | `O(log N)` | **`O(log N)`** | **`O(log N)`** | `O(4N)` |
| Merge Sort Tree | `O(N log N)` | ❌ | ❌ | `O(log^2 N)` | `O(N log N)` |
| Mo's Algorithm (offline) | `O(Q log Q)` | ❌ | ❌ | `O((N+Q)√N)` | `O(N)` |
| DSU (Rank + Compression) | `O(N)` | `O(α(N))` | — | `O(α(N))` | `O(N)` |

*\*Range add + range sum is possible with 2 Fenwick trees; for range min/max/assign use Lazy Segment Tree.*

---

## 1. DSU (Union-Find with Path Compression + Union by Size)

### Java

```java
class DSU {
    int[] parent, size;
    int components;

    DSU(int n) {
        parent = new int[n];
        size = new int[n];
        components = n;
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]]; // path halving (iterative!)
            x = parent[x];
        }
        return x;
    }
    boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra;
        size[ra] += size[rb];
        components--;
        return true;
    }
}
```

### Python

```python
class DSU:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.size = [1] * n
        self.components = n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        self.components -= 1
        return True
```

*(Rollback DSU for offline dynamic connectivity: skip path compression, keep union-by-size only, and push modified `(rb, ra, old_size)` onto a stack to undo in `O(1)`.)*

---

## 2. Segment Tree with Lazy Propagation (Range Add + Range Sum)

> **Golden Lazy Rule:** Store `lazy[node]` representing an **unpushed** operation already applied to `tree[node]` (or pending for its children). Always `push(node)` before recursing into children.

### Java

```java
class LazySegTree {
    int n;
    long[] tree, lazy;

    LazySegTree(long[] arr) {
        n = arr.length;
        tree = new long[4 * n];
        lazy = new long[4 * n];
        build(1, 0, n - 1, arr);
    }

    private void build(int node, int l, int r, long[] arr) {
        if (l == r) { tree[node] = arr[l]; return; }
        int m = (l + r) >>> 1;
        build(node * 2, l, m, arr);
        build(node * 2 + 1, m + 1, r, arr);
        tree[node] = tree[node * 2] + tree[node * 2 + 1];
    }

    private void apply(int node, int l, int r, long addVal) {
        tree[node] += addVal * (r - l + 1);
        lazy[node] += addVal;
    }

    private void push(int node, int l, int r) {
        if (lazy[node] != 0 && l < r) {
            int m = (l + r) >>> 1;
            apply(node * 2, l, m, lazy[node]);
            apply(node * 2 + 1, m + 1, r, lazy[node]);
            lazy[node] = 0;
        }
    }

    void rangeAdd(int ql, int qr, long val) { rangeAdd(1, 0, n - 1, ql, qr, val); }
    private void rangeAdd(int node, int l, int r, int ql, int qr, long val) {
        if (ql > r || qr < l) return;
        if (ql <= l && r <= qr) { apply(node, l, r, val); return; }
        push(node, l, r);
        int m = (l + r) >>> 1;
        rangeAdd(node * 2, l, m, ql, qr, val);
        rangeAdd(node * 2 + 1, m + 1, r, ql, qr, val);
        tree[node] = tree[node * 2] + tree[node * 2 + 1];
    }

    long rangeSum(int ql, int qr) { return rangeSum(1, 0, n - 1, ql, qr); }
    private long rangeSum(int node, int l, int r, int ql, int qr) {
        if (ql > r || qr < l) return 0;
        if (ql <= l && r <= qr) return tree[node];
        push(node, l, r);
        int m = (l + r) >>> 1;
        return rangeSum(node * 2, l, m, ql, qr) + rangeSum(node * 2 + 1, m + 1, r, ql, qr);
    }
}
```

### Python (Iterative Segment Tree — ultra-fast & concise for point update + range query)

```python
class IterativeSegTree:
    """0-indexed point update, half-open [l, r) range query. O(2N) memory!"""
    def __init__(self, arr: list[int]):
        self.n = len(arr)
        self.tree = [0] * (2 * self.n)
        for i, v in enumerate(arr):
            self.tree[self.n + i] = v
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = self.tree[i << 1] + self.tree[i << 1 | 1]

    def update(self, idx: int, val: int):
        i = self.n + idx
        self.tree[i] = val
        while i > 1:
            i >>= 1
            self.tree[i] = self.tree[i << 1] + self.tree[i << 1 | 1]

    def query(self, l: int, r: int) -> int:  # inclusive l, exclusive r
        res = 0
        l += self.n
        r += self.n
        while l < r:
            if l & 1:
                res += self.tree[l]
                l += 1
            if r & 1:
                r -= 1
                res += self.tree[r]
            l >>= 1
            r >>= 1
        return res
```

### Lazy Range Assign + Range Min/Max Adaptation
Replace `apply` with:
- `tree[node] = val;` (for min/max) or `val * (r - l + 1)` (for sum)
- Track `boolean[] hasLazy` (don't check `lazy[node] != 0` because assigning `0` is a valid update!)

---

## 3. Fenwick Tree / Binary Indexed Tree (BIT)

1-indexed! Uses `i & -i` (lowest set bit). Half the memory & ~3x faster than SegTree for prefix/range sums.

```python
class FenwickTree:
    def __init__(self, n: int):
        self.n = n
        self.bit = [0] * (n + 1)

    def add(self, i: int, delta: int):  # 1-indexed
        while i <= self.n:
            self.bit[i] += delta
            i += i & -i

    def prefix_sum(self, i: int) -> int:
        s = 0
        while i > 0:
            s += self.bit[i]
            i -= i & -i
        return s

    def range_sum(self, l: int, r: int) -> int:  # inclusive [l, r], 1-indexed
        return self.prefix_sum(r) - self.prefix_sum(l - 1)

    def kth(self, k: int) -> int:  # smallest index with prefix_sum >= k (binary lifting on BIT!)
        idx = 0
        step = 1 << (self.n.bit_length() - 1)
        while step > 0:
            nxt = idx + step
            if nxt <= self.n and self.bit[nxt] < k:
                k -= self.bit[nxt]
                idx = nxt
            step >>= 1
        return idx + 1
```

---

## 4. Sparse Table (`O(1)` Static RMQ / GCD)

Works ONLY for **idempotent** operations (`op(x, x) == x`: `min`, `max`, `gcd`, `AND`, `OR`). Cannot handle updates.

```java
class SparseTable {
    int[][] st;
    int[] log;

    SparseTable(int[] a) {
        int n = a.length;
        log = new int[n + 1];
        for (int i = 2; i <= n; i++) log[i] = log[i / 2] + 1;
        int K = log[n] + 1;
        st = new int[K][n];
        System.arraycopy(a, 0, st[0], 0, n);
        for (int k = 1; k < K; k++) {
            for (int i = 0; i + (1 << k) <= n; i++) {
                st[k][i] = Math.min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);
            }
        }
    }
    int queryMin(int l, int r) { // inclusive
        int k = log[r - l + 1];
        return Math.min(st[k][l], st[k][r - (1 << k) + 1]);
    }
}
```

---

## 5. Binary XOR Trie (Max XOR Pair in `O(32)` per number)

```python
class XorTrie:
    def __init__(self, max_bits: int = 30):
        self.root = [None, None]
        self.B = max_bits

    def insert(self, num: int):
        node = self.root
        for b in range(self.B, -1, -1):
            bit = (num >> b) & 1
            if node[bit] is None:
                node[bit] = [None, None]
            node = node[bit]

    def max_xor(self, num: int) -> int:
        node = self.root
        ans = 0
        for b in range(self.B, -1, -1):
            bit = (num >> b) & 1
            want = bit ^ 1
            if node[want] is not None:
                ans |= (1 << b)
                node = node[want]
            else:
                node = node[bit]
        return ans
```

---

## 6. Mo's Algorithm & Advanced Tree/SegTree Variants (Concepts to Know)

- **Mo's Algorithm (Offline Range Queries):** Divide `[0, N-1]` into blocks of size `B = √N`. Sort queries by `(l // B, r if (l // B) % 2 == 0 else -r)` (snake order halves pointer movement!). Maintain `add(idx)` / `remove(idx)` in `O(1)`. Total: **`O((N + Q) √N)`**.
- **Merge Sort Tree:** Each SegTree node stores a sorted list of its subarray. Query "count elements `< k` in `[l, r]`" via binary search in `O(log^2 N)`.
- **Dynamic (Implicit) Segment Tree:** Allocate left/right children on demand when coordinates reach `10^9` (avoids coordinate compression).
- **Persistent Segment Tree:** Path-copy only the `O(log N)` nodes along an update path → query any historical version (e.g., **k-th smallest element in subarray `[l, r]`** in `O(log N)`!).
- **Segment Tree Beats:** Supports range `chmin(a[i], x)` by tracking `max1`, `max2`, and `cntMax`. Push only when `max2 < x < max1`.
- **Heavy-Light Decomposition (HLD):** Decompose tree edges into *heavy* (largest child) and *light*. Any root-to-node path crosses `≤ log N` light edges → flatten heavy chains into a single Segment Tree for `O(log^2 N)` path queries/updates.
- **Centroid Decomposition:** Recursively pick centroid (removing it leaves components `≤ N/2`). Builds a centroid tree of height `O(log N)` for path-length/count queries.
