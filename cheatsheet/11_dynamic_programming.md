---
id: 11-dynamic-programming
order: 11
title: Dynamic Programming (Complete Taxonomy & Optimizations)
level: Advanced
category: Dynamic Programming
summary: From 1D/Grid & Knapsack to LCS/Edit Distance, O(N log N) LIS, Stock State Machine, Interval DP, Tree DP, Bitmask DP, Digit DP, SOS DP, and CHT/D&C optimization.
tags: [Dynamic Programming, Array, String, Bit Manipulation]
---

# Dynamic Programming (Complete Taxonomy & Optimizations)

> **5-Step DP Framework:**
> 1. Define **state** (what uniquely determines future optimal decisions?)
> 2. Write **transition** (choices at current state)
> 3. Identify **base cases**
> 4. Choose **evaluation order** (so dependencies are computed first)
> 5. **Optimize space** (keep only last row/state if possible) or time (binary search / monotonic queue / CHT).

## Complete DP Taxonomy

| Family | Typical State | Time | Classic Problems |
| --- | --- | --- | --- |
| Linear / 1D | `dp[i]` | `O(N)` | House Robber, Climbing Stairs, Decode Ways |
| Grid / Path | `dp[r][c]` | `O(MN)` | Unique Paths, Min Path Sum, Dungeon Game |
| 0/1 Knapsack | `dp[w]` (iterate `w` **backward**) | `O(NW)` | Partition Equal Subset Sum, Target Sum |
| Unbounded Knapsack | `dp[w]` (iterate `w` **forward**) | `O(NW)` | Coin Change I & II |
| Two-String DP | `dp[i][j]` | `O(NM)` | LCS, Edit Distance, Distinct Subsequences |
| LIS (Patience Sort) | `tails[len]` | `O(N log N)` | LIS, Russian Doll Envelopes |
| State Machine | `dp[i][state]` | `O(N)` | Stock Buy/Sell with Fee/Cooldown/K-txns |
| Interval DP | `dp[l][r]` (iterate by **length**) | `O(N^3)` | Burst Balloons, Matrix Chain, Palindrome Partition |
| Tree DP / Rerooting | `dp[v][take/skip]` | `O(N)` | House Robber III, Sum of Distances in Tree |
| **Bitmask DP** | `dp[mask][last]` | `O(N^2 · 2^N)` | TSP, Shortest Path Visiting All Nodes, Assign Tasks |
| **Digit DP** | `dp(pos, tight, started, extra)` | `O(len · states)` | Numbers with Unique Digits, Count with Digit Sum |
| **SOS DP** | `dp[mask]` over subsets | `O(N · 2^N)` | Sum Over Subsets, Bitwise AND/OR pairs |
| **CHT / D&C Opt** | Monotonic slope / opt point | `O(N log N)` or `O(KN log N)` | Partition Array minimizing quadratic cost |

## Core Loop Order Rules (Knapsack!)
- **0/1 Knapsack (each item at most once):** Inner loop **`w` from `W` down to `wt`** (so you read previous row).
- **Unbounded Knapsack — Combinations (order doesn't matter, e.g., Coin Change II):** Outer loop **`coins`**, inner loop **`w` from `coin` up to `W`**.
- **Unbounded Knapsack — Permutations (order matters, e.g., Combination Sum IV):** Outer loop **`w` from `1` to `W`**, inner loop **`nums`**.

## Core & Advanced Templates

### Java

```java
// 1. O(N log N) Longest Increasing Subsequence (strictly increasing)
static int lengthOfLIS(int[] nums) {
    int[] tails = new int[nums.length];
    int size = 0;
    for (int x : nums) {
        int lo = 0, hi = size;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (tails[mid] < x) lo = mid + 1; // use <= for non-decreasing
            else hi = mid;
        }
        tails[lo] = x;
        if (lo == size) size++;
    }
    return size;
}

// 2. Interval DP: Burst Balloons (think which balloon bursts LAST in (l, r)!)
static int maxCoins(int[] nums) {
    int n = nums.length;
    int[] a = new int[n + 2];
    a[0] = a[n + 1] = 1;
    System.arraycopy(nums, 0, a, 1, n);
    int[][] dp = new int[n + 2][n + 2];
    for (int len = 2; len < n + 2; len++) {
        for (int l = 0; l + len < n + 2; l++) {
            int r = l + len;
            for (int k = l + 1; k < r; k++) { // k bursts last
                dp[l][r] = Math.max(dp[l][r],
                    dp[l][k] + a[l] * a[k] * a[r] + dp[k][r]);
            }
        }
    }
    return dp[0][n + 1];
}

// 3. Bitmask DP: Travelling Salesman Problem (TSP) - O(N^2 * 2^N)
static int tsp(int[][] dist) {
    int n = dist.length, FULL = 1 << n, INF = 1_000_000_000;
    int[][] dp = new int[FULL][n];
    for (int[] row : dp) Arrays.fill(row, INF);
    dp[1][0] = 0;
    for (int mask = 1; mask < FULL; mask++) {
        for (int u = 0; u < n; u++) {
            if ((mask & (1 << u)) == 0 || dp[mask][u] == INF) continue;
            for (int v = 0; v < n; v++) {
                if ((mask & (1 << v)) != 0) continue;
                int nmask = mask | (1 << v);
                dp[nmask][v] = Math.min(dp[nmask][v], dp[mask][u] + dist[u][v]);
            }
        }
    }
    int ans = INF;
    for (int u = 1; u < n; u++) {
        ans = Math.min(ans, dp[FULL - 1][u] + dist[u][0]);
    }
    return ans;
}

// 4. SOS DP (Sum Over Subsets): F[mask] = sum of A[sub] for all sub ⊆ mask
// Time: O(B * 2^B) where B = number of bits
static long[] sosDp(long[] a, int B) {
    long[] f = Arrays.copyOf(a, 1 << B);
    for (int i = 0; i < B; i++) {
        for (int mask = 0; mask < (1 << B); mask++) {
            if ((mask & (1 << i)) != 0) {
                f[mask] += f[mask ^ (1 << i)];
            }
        }
    }
    return f;
}
```

### Python

```python
from functools import lru_cache

# 1. Digit DP Template: count integers in [0, N] satisfying digit property
def count_digit_dp(n: int) -> int:
    digits = list(map(int, str(n)))
    L = len(digits)

    @lru_cache(None)
    def dfs(pos: int, tight: bool, started: bool, extra: int) -> int:
        if pos == L:
            return 1 if started else 0  # check final validity of `extra`
        limit = digits[pos] if tight else 9
        total = 0
        for d in range(0, limit + 1):
            ntight = tight and (d == limit)
            if not started and d == 0:
                total += dfs(pos + 1, ntight, False, extra)  # leading zero
            else:
                total += dfs(pos + 1, ntight, True, extra)   # update extra state
        return total

    return dfs(0, True, False, 0)
# For range [L, R]: compute solve(R) - solve(L - 1)

# 2. Divide & Conquer DP Optimization (concept):
# When dp[k][i] = min_{j < i} (dp[k-1][j] + cost(j+1, i))
# AND opt[k][i] <= opt[k][i+1] (Quadrangle Inequality holds):
# Recursively solve mid, find opt in [optL, min(mid-1, optR)], recurse left/right -> O(K * N log N)
```

## Convex Hull Trick (CHT) Intuition
When transition has the form `dp[i] = min_j (m_j * x_i + b_j)`:
- Maintain the lower envelope of lines `(m_j, b_j)` using a deque (if slopes `m_j` and queries `x_i` are monotonic → **`O(N)`** total) or a **Li Chao Tree** (arbitrary slopes & queries → **`O(N log X)`**).
