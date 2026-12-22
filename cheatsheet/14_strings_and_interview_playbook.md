---
id: 14-strings-and-interview-playbook
order: 14
title: Advanced Strings & FAANG Interview Playbook
level: Advanced
category: Strings & Playbook
summary: KMP (LPS), Z-Algorithm, Manacher's O(N) palindrome, Rolling Hash, Aho-Corasick/Suffix Array concepts, pattern decision matrix, edge cases, and Java/Python STL quick-ref.
tags: [String, Rolling Hash, Dynamic Programming]
---

# Advanced Strings & FAANG Interview Playbook

> **String Matching Selector:**
> - Single pattern search (`O(N + M)`): **KMP** or **Z-Algorithm**
> - Repeated substring / fast equality compare (`O(1)`): **Double Rolling Hash (Rabin-Karp)**
> - Longest palindromic substring (`O(N)`): **Manacher's Algorithm**
> - Multiple patterns simultaneously: **Aho-Corasick** (Trie + KMP failure links)
> - Distinct substrings / longest repeated substring: **Suffix Array + Kasai LCP**

---

## 1. KMP (Prefix Function / LPS Array) — `O(N + M)`

`lps[i]` = length of the **longest proper prefix** of `s[0..i]` that is also a suffix.

### Java

```java
static int[] buildLps(String p) {
    int m = p.length();
    int[] lps = new int[m];
    int len = 0;
    for (int i = 1; i < m; i++) {
        while (len > 0 && p.charAt(i) != p.charAt(len)) {
            len = lps[len - 1];
        }
        if (p.charAt(i) == p.charAt(len)) {
            lps[i] = ++len;
        }
    }
    return lps;
}

static List<Integer> kmpSearch(String text, String pat) {
    List<Integer> matches = new ArrayList<>();
    int[] lps = buildLps(pat);
    int j = 0;
    for (int i = 0; i < text.length(); i++) {
        while (j > 0 && text.charAt(i) != pat.charAt(j)) j = lps[j - 1];
        if (text.charAt(i) == pat.charAt(j)) j++;
        if (j == pat.length()) {
            matches.add(i - j + 1);
            j = lps[j - 1]; // allow overlapping matches
        }
    }
    return matches;
}
```

### Python (Z-Algorithm & Manacher's)

```python
# Z-Algorithm: z[i] = length of longest substring starting at i matching prefix of s
def z_function(s: str) -> list[int]:
    n = len(s)
    z = [0] * n
    l = r = 0
    for i in range(1, n):
        if i <= r:
            z[i] = min(r - i + 1, z[i - l])
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] - 1 > r:
            l, r = i, i + z[i] - 1
    return z

# Manacher's Algorithm: longest palindromic substring in O(N)!
def longest_palindrome(s: str) -> str:
    # Transform "abba" -> "^#a#b#b#a#$" (eliminates odd/even split)
    t = "^#" + "#".join(s) + "#$"
    n = len(t)
    p = [0] * n
    center = right = 0
    for i in range(1, n - 1):
        if i < right:
            p[i] = min(right - i, p[2 * center - i])
        while t[i + 1 + p[i]] == t[i - 1 - p[i]]:
            p[i] += 1
        if i + p[i] > right:
            center, right = i, i + p[i]
    max_len, c_idx = max((v, i) for i, v in enumerate(p))
    start = (c_idx - max_len) // 2
    return s[start : start + max_len]
```

## 2. Rolling Hash (Double Hashing to Avoid Collisions)
Pick two large bases & mods, e.g., `(B1=131, M1=10^9+7)` and `(B2=137, M2=10^9+9)`.
- `hash(l..r) = (pref[r+1] - pref[l] * powB[r - l + 1] % M + M) % M`
- **Aho-Corasick:** Build Trie of all patterns + BFS to assign `fail` links (longest proper suffix present in Trie) → scan text once in `O(len(text) + matches)`.

---

## 3. Master Pattern Decision Matrix ("See X → Try Y")

| Signal in Problem Statement | First Pattern to Try |
| --- | --- |
| Sorted array, pair/triplet sum | Two Pointers |
| Contiguous subarray/substring, positive nums, monotonic | Sliding Window |
| Contiguous subarray with **negatives**, sum/XOR = `K` | Prefix Sum + HashMap |
| Shortest subarray sum `≥ K` with **negatives** | Monotonic Deque on Prefix Sum |
| "Minimize the max" / "Maximize the min" | Binary Search on Answer |
| Next/prev greater/smaller element, area under bars | Monotonic Stack |
| Top-K, K-way merge, running median | Heap / Two Heaps |
| Dynamic connectivity, groups, redundant edge | DSU (Union-Find) |
| Task ordering / prerequisites | Kahn's Topological Sort |
| Range query + updates (`N ≤ 10^5`) | Fenwick Tree (BIT) or Lazy SegTree |
| Static RMQ (`min`/`max`/`gcd`), many queries | Sparse Table (`O(1)`) |
| Subtree queries on tree | Euler Tour + BIT/SegTree |
| Path queries / `k`-th ancestor on tree | Binary Lifting (or HLD) |
| Choices with optimal substructure / count ways | Dynamic Programming |
| Subset/state problem with `N ≤ 20` | Bitmask DP |
| Count numbers in `[L, R]` with digit constraint | Digit DP |
| `N ≤ 40` subset sum / split problem | Meet-in-the-Middle |
| Critical edge / vertex / cycle component | Tarjan's Bridges / SCC |

---

## 4. 45-Minute FAANG Interview Pacing

| Time | Phase | Focus |
| --- | --- | --- |
| `0–5 min` | Clarify | Constraints (`N`, range, negatives, duplicates, empty input, overflow), examples |
| `5–15 min` | Design | Brute force → bottleneck → optimal approach, state Time & Space complexity **before** coding |
| `15–32 min` | Code | Modular helpers, descriptive names, clean edge-case guards, talk through invariants |
| `32–40 min` | Dry Run | Trace a normal case + 2 edge cases (empty/single, duplicates, max/min bounds) |
| `40–45 min` | Discuss | Follow-ups, trade-offs, scalability (streaming/parallel/memory limits) |

## 5. Java vs Python Quick STL Reference

| Concept | Java | Python |
| --- | --- | --- |
| Stack / Queue / Deque | `ArrayDeque<T>` | `list` (stack), `collections.deque` |
| Min-Heap / Max-Heap | `PriorityQueue<>()` / `Collections.reverseOrder()` | `heapq` (negate for max) |
| Sorted Map / Set | `TreeMap` / `TreeSet` (`floorKey`, `ceilingKey`) | `bisect` on sorted list / `sortedcontainers` |
| HashMap default | `map.merge(k, 1, Integer::sum)` | `Counter` / `defaultdict(int)` |
| Binary search | `Arrays.binarySearch` | `bisect_left` / `bisect_right` |
| Bit count | `Integer.bitCount(x)` | `x.bit_count()` |
| Memoization | `Integer[][] memo` | `@lru_cache(None)` / `@cache` |
| String concat in loop | `StringBuilder` | `"".join(parts)` |

## 6. Final Edge-Case Checklist
- [ ] Empty input / `n == 0` / `n == 1` / null root
- [ ] All elements identical / all negative / zeros included
- [ ] Integer overflow (`long` in Java, `(lo + hi) >>> 1` for mid, `MOD` at each step)
- [ ] Disconnected graph / self-loops / multi-edges / cycles
- [ ] Duplicate values in sorting / binary search / backtracking
- [ ] Off-by-one: inclusive `[l, r]` vs half-open `[l, r)`
- [ ] 1-indexed vs 0-indexed (BIT is 1-indexed!)
