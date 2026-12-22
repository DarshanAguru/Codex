---
id: 10-backtracking-and-mitm
order: 10
title: Backtracking, Pruning & Meet-in-the-Middle
level: Intermediate
category: Core Patterns
summary: Subsets/Combinations/Permutations templates, duplicate pruning, N-Queens/Sudoku bitmask pruning, and Meet-in-the-Middle for N ≤ 40.
tags: [Backtracking, Recursion, Bit Manipulation]
---

# Backtracking, Pruning & Meet-in-the-Middle

> **When to use:** "Generate all...", "find any valid configuration", constraint satisfaction (`N ≤ 20`). When `N ≈ 30–40`, split in half with **Meet-in-the-Middle** (`O(2^(N/2))`).

## The 3-Step Backtracking Template
1. **Choose** candidate (mutate state in place)
2. **Explore** recursively (`start` index prevents order duplicates; `used[]` prevents reusing same index)
3. **Unchoose** (undo state mutation exactly)

| Problem Type | Duplicate Input Pruning | Next Recursive Index |
| --- | --- | --- |
| Subsets | Sort + `if (i > start && a[i] == a[i-1]) continue;` | `i + 1` |
| Combinations (no reuse) | Sort + `if (i > start && a[i] == a[i-1]) continue;` | `i + 1` |
| Combinations (unlimited reuse) | Sort + `if (i > start && a[i] == a[i-1]) continue;` | `i` |
| Permutations | Sort + `if (i > 0 && a[i] == a[i-1] && !used[i-1]) continue;` | loop from `0` with `used[]` |

## Core Templates

### Java

```java
// 1. Subsets II (handles duplicates cleanly)
static List<List<Integer>> subsetsWithDup(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    backtrack(nums, 0, new ArrayList<>(), res);
    return res;
}
static void backtrack(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path)); // COPY path!
    for (int i = start; i < nums.length; i++) {
        if (i > start && nums[i] == nums[i - 1]) continue;
        path.add(nums[i]);
        backtrack(nums, i + 1, path, res);
        path.remove(path.size() - 1);
    }
}

// 2. Permutations II (unique permutations)
static void permuteUnique(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
    if (path.size() == nums.length) {
        res.add(new ArrayList<>(path));
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
        used[i] = true;
        path.add(nums[i]);
        permuteUnique(nums, used, path, res);
        path.remove(path.size() - 1);
        used[i] = false;
    }
}

// 3. N-Queens with O(1) conflict check via boolean/bitmask diagonals
// diag1 = row - col + n, diag2 = row + col
```

### Python

```python
import bisect

# Meet-in-the-Middle: count/check subset sums close to target for N <= 40
# Splits array into two halves of N/2 <= 20 -> 2^20 ~= 10^6 each!
def closest_subset_sum(nums: list[int], goal: int) -> int:
    def gen_sums(arr: list[int]) -> list[int]:
        sums = [0]
        for x in arr:
            sums += [s + x for s in sums]
        return sums

    mid = len(nums) // 2
    left = gen_sums(nums[:mid])
    right = sorted(gen_sums(nums[mid:]))

    best = float("inf")
    for s in left:
        need = goal - s
        idx = bisect.bisect_left(right, need)
        if idx < len(right):
            best = min(best, abs(s + right[idx] - goal))
        if idx > 0:
            best = min(best, abs(s + right[idx - 1] - goal))
    return best
```

## Pruning Checklist
- **Sort first** so you can `break` early when `sum + nums[i] > target`.
- **Copy mutable path** when adding to `res` (`new ArrayList<>(path)` / `path[:]`).
- **Bitmask conflict sets** in N-Queens / Sudoku cut constant factor by ~10x over HashSets.
- **Word Search II:** Build a **Trie** of words and prune dead branches immediately (`if next not in node`).
