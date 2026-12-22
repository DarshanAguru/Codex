---
id: 03-arrays-prefix-hashing
order: 3
title: Arrays, Prefix Sums, Difference Arrays & Hashing
level: Foundations
category: Foundations
summary: 1D/2D prefix sums, difference arrays, Kadane's algorithm, Boyer-Moore voting, Dutch National Flag, and subarray hashing patterns.
tags: [Array, Prefix Sum, Hash Table, Matrix]
---

# Arrays, Prefix Sums, Difference Arrays & Hashing

> **When to use:** Static range sum queries, multiple offline range additions, subarray sum/XOR equal to `K`, majority element, in-place `O(1)` space partitioning.

## Pattern Complexity Overview

| Pattern | Time | Space | Key Invariant |
| --- | --- | --- | --- |
| 1D Prefix Sum | `O(N)` build, `O(1)` query | `O(N)` | `pref[i+1] = pref[i] + a[i]` |
| 2D Prefix Sum | `O(NM)` build, `O(1)` query | `O(NM)` | Inclusion-exclusion rectangle |
| Difference Array | `O(1)` range add, `O(N)` finalize | `O(N)` | `diff[l] += v; diff[r+1] -= v` |
| Kadane's Algorithm | `O(N)` | `O(1)` | Extend best ending at `i-1` or restart at `a[i]` |
| Boyer-Moore Majority | `O(N)` (2 passes to verify) | `O(1)` | Pairing distinct elements preserves > `N/k` majority |
| Dutch National Flag | `O(N)` single pass | `O(1)` | `[0..lo-1]=0, [lo..mid-1]=1, [hi+1..n-1]=2` |
| Prefix Sum + HashMap | `O(N)` | `O(N)` | `pref[j] - pref[i] == k` → lookup `pref[j] - k` |

## Core Templates

### Java

```java
// 1. Subarray Sum Equals K (handles negative numbers!)
static int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    freq.put(0, 1); // empty prefix
    int pref = 0, count = 0;
    for (int x : nums) {
        pref += x;
        count += freq.getOrDefault(pref - k, 0);
        freq.put(pref, freq.getOrDefault(pref, 0) + 1);
    }
    return count;
}

// 2. 2D Prefix Sum (1-indexed padding eliminates boundary checks)
static int[][] buildPrefix2D(int[][] g) {
    int m = g.length, n = g[0].length;
    int[][] p = new int[m + 1][n + 1];
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            p[i + 1][j + 1] = g[i][j] + p[i][j + 1] + p[i + 1][j] - p[i][j];
        }
    }
    return p;
}
static int query2D(int[][] p, int r1, int c1, int r2, int c2) { // inclusive 0-indexed
    return p[r2 + 1][c2 + 1] - p[r1][c2 + 1] - p[r2 + 1][c1] + p[r1][c1];
}

// 3. Difference Array: add `val` to [l, r] inclusive in O(1)
static int[] applyRangeAdds(int n, int[][] ops) {
    int[] diff = new int[n + 1];
    for (int[] op : ops) {
        int l = op[0], r = op[1], val = op[2];
        diff[l] += val;
        if (r + 1 < n) diff[r + 1] -= val;
    }
    int[] res = new int[n];
    int cur = 0;
    for (int i = 0; i < n; i++) {
        cur += diff[i];
        res[i] = cur;
    }
    return res;
}

// 4. Kadane's Algorithm (works for all-negative arrays!)
static int maxSubArray(int[] nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        cur = Math.max(nums[i], cur + nums[i]);
        best = Math.max(best, cur);
    }
    return best;
}

// 5. Dutch National Flag (3-way partition)
static void sortColors(int[] nums) {
    int lo = 0, mid = 0, hi = nums.length - 1;
    while (mid <= hi) {
        if (nums[mid] == 0) {
            int t = nums[lo]; nums[lo++] = nums[mid]; nums[mid++] = t;
        } else if (nums[mid] == 1) {
            mid++;
        } else {
            int t = nums[mid]; nums[mid] = nums[hi]; nums[hi--] = t; // do NOT increment mid
        }
    }
}
```

### Python

```python
from collections import defaultdict

# 1. Subarray Sum Equals K (or replace `+` with `^` for Subarray XOR Equals K)
def subarray_sum(nums: list[int], k: int) -> int:
    freq = defaultdict(int)
    freq[0] = 1
    pref = ans = 0
    for x in nums:
        pref += x
        ans += freq[pref - k]
        freq[pref] += 1
    return ans

# 2. Subarrays divisible by K (always normalize remainder)
def subarrays_div_by_k(nums: list[int], k: int) -> int:
    freq = defaultdict(int)
    freq[0] = 1
    pref = ans = 0
    for x in nums:
        pref = (pref + x) % k
        ans += freq[pref]
        freq[pref] += 1
    return ans

# 3. Circular Kadane: max(normal_max, total_sum - normal_min)
# Trap: if all numbers are negative, total_sum == normal_min -> return normal_max!
def max_subarray_circular(nums: list[int]) -> int:
    cur_max = best_max = nums[0]
    cur_min = best_min = nums[0]
    total = nums[0]
    for x in nums[1:]:
        total += x
        cur_max = max(x, cur_max + x)
        best_max = max(best_max, cur_max)
        cur_min = min(x, cur_min + x)
        best_min = min(best_min, cur_min)
    return best_max if best_max < 0 else max(best_max, total - best_min)

# 4. Boyer-Moore Majority Element (> n // 2)
def majority_element(nums: list[int]) -> int:
    cand, count = None, 0
    for x in nums:
        if count == 0:
            cand = x
        count += 1 if x == cand else -1
    return cand  # Verify in a 2nd pass if majority isn't guaranteed!
```

## Classic Variations to Recall
- **Longest subarray with equal 0s and 1s:** Map `0 → -1`, find longest subarray with sum `0` (store *first* occurrence index in map!).
- **Missing / duplicate in `1..N`:** Cyclic sort (`swap nums[i]` to index `nums[i]-1`) OR negate sign at index `abs(x)-1`.
- **2D Range Add (offline):** `d[r1][c1] += v`, `d[r2+1][c1] -= v`, `d[r1][c2+1] -= v`, `d[r2+1][c2+1] += v`, then take 2D prefix sum.
- **Matrix Rotation 90° clockwise:** Transpose (`swap(g[i][j], g[j][i])`) + reverse each row.
