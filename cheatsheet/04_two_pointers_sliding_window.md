---
id: 04-two-pointers-sliding-window
order: 4
title: Two Pointers & Sliding Window
level: Core
category: Core Patterns
summary: Opposite-end pointers, Floyd's cycle detection, fixed/variable sliding window, and the exact(K) = atMost(K) - atMost(K-1) trick.
tags: [Two Pointers, Sliding Window, String, Array]
---

# Two Pointers & Sliding Window

> **When to use:** Contiguous subarray/substring problems with a **monotonic** window condition (typically non-negative numbers, counts, frequencies, distinct chars), or sorted array pair/triplet problems.
>
> **Critical limitation:** Standard variable sliding window breaks when **negative numbers** are present (expanding doesn't monotonically grow sum). Switch to **Prefix Sum + HashMap** or **Monotonic Deque** instead.

## The 4 Window Archetypes

1. **Fixed Window (`size = k`):** Add `r`, remove `l = r - k`, evaluate once `r >= k - 1`.
2. **Variable Window — Maximize length:** Expand `r`, **shrink `l` while INVALID**, update `ans = max(ans, r - l + 1)`.
3. **Variable Window — Minimize length:** Expand `r`, **while VALID: update `ans = min(...)` then shrink `l`**.
4. **Count EXACTLY `K`:** Use `atMost(K) - atMost(K - 1)` where `atMost(K)` adds `(r - l + 1)` valid subarrays ending at `r`.

## Core Templates

### Java

```java
// 1. Variable Window: Longest subarray/substring matching condition
static int longestValid(int[] nums, int k) {
    int l = 0, sum = 0, best = 0;
    for (int r = 0; r < nums.length; r++) {
        sum += nums[r];
        while (sum > k) {           // shrink while INVALID
            sum -= nums[l++];
        }
        best = Math.max(best, r - l + 1);
    }
    return best;
}

// 2. Variable Window: Shortest subarray with sum >= target (positive nums)
static int minSubArrayLen(int target, int[] nums) {
    int l = 0, sum = 0, best = Integer.MAX_VALUE;
    for (int r = 0; r < nums.length; r++) {
        sum += nums[r];
        while (sum >= target) {     // record while VALID, then shrink
            best = Math.min(best, r - l + 1);
            sum -= nums[l++];
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}

// 3. Exact K Distinct Trick: exact(k) = atMost(k) - atMost(k - 1)
static int subarraysWithKDistinct(int[] nums, int k) {
    return atMost(nums, k) - atMost(nums, k - 1);
}
static int atMost(int[] nums, int k) {
    if (k < 0) return 0;
    Map<Integer, Integer> freq = new HashMap<>();
    int l = 0, count = 0;
    for (int r = 0; r < nums.length; r++) {
        freq.put(nums[r], freq.getOrDefault(nums[r], 0) + 1);
        while (freq.size() > k) {
            int left = nums[l++];
            int c = freq.get(left) - 1;
            if (c == 0) freq.remove(left);
            else freq.put(left, c);
        }
        count += (r - l + 1); // all subarrays ending at r starting in [l..r]
    }
    return count;
}

// 4. 3Sum with duplicate skipping (O(N^2))
static List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = nums.length - 1;
        while (l < r) {
            int s = nums[i] + nums[l] + nums[r];
            if (s == 0) {
                res.add(Arrays.asList(nums[i], nums[l], nums[r]));
                while (l < r && nums[l] == nums[l + 1]) l++;
                while (l < r && nums[r] == nums[r - 1]) r--;
                l++; r--;
            } else if (s < 0) l++;
            else r--;
        }
    }
    return res;
}
```

### Python

```python
from collections import Counter

# Minimum Window Substring: O(S + T)
def min_window(s: str, t: str) -> str:
    need = Counter(t)
    missing = len(t)
    l = start = 0
    best_len = float("inf")
    for r, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if r - l + 1 < best_len:
                best_len = r - l + 1
                start = l
            need[s[l]] += 1
            if need[s[l]] > 0:
                missing += 1
            l += 1
    return "" if best_len == float("inf") else s[start : start + best_len]

# Floyd's Cycle Detection (also works on Find the Duplicate Number!)
def detect_cycle_start(nums: list[int]) -> int:
    slow = fast = nums[0]
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow = nums[0]
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow
```

## Common Traps
- **Forgetting `if (k < 0) return 0`** in `atMost(k - 1)`.
- **Not removing zero-count keys** from frequency map when checking `freq.size() > k` (better: track `distinct` integer counter).
- **Trapping Rain Water:** Two pointers (`lMax < rMax ? process l : process r`) gives `O(1)` space; Monotonic Stack solves the 2D / streaming style.
