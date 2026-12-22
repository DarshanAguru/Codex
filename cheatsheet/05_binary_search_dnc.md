---
id: 05-binary-search-dnc
order: 5
title: Binary Search & Divide and Conquer
level: Core
category: Core Patterns
summary: Bug-free lower/upper bound templates, rotated arrays, binary search on answer, ternary search, merge-sort inversions, and Quickselect.
tags: [Binary Search, Divide and Conquer, Sorting]
---

# Binary Search & Divide and Conquer

> **When to use:** Sorted input, *monotonic predicate* (`FFFFTTTT` or `TTTTFFFF`), "minimize the maximum / maximize the minimum", kth element without full sort, counting inversions.

## The Two Golden Termination Rules

1. **Finding FIRST `true` (`FFFFTTTT`)** with `while (lo < hi)`:
   - `mid = lo + (hi - lo) / 2` *(rounds down)*
   - If `ok(mid)` is `true` → `hi = mid` (keep candidate)
   - Else → `lo = mid + 1`
   - Answer is `lo` (verify `ok(lo)` if solution may not exist).
2. **Finding LAST `true` (`TTTTFFFF`)** with `while (lo < hi)`:
   - `mid = lo + (hi - lo + 1) / 2` *(MUST round UP to avoid infinite loop!)*
   - If `ok(mid)` is `true` → `lo = mid` (keep candidate)
   - Else → `hi = mid - 1`
   - Answer is `lo`.

## Core Templates

### Java

```java
// 1. lower_bound: first index with a[i] >= target (returns n if none)
static int lowerBound(int[] a, int target) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

// 2. upper_bound: first index with a[i] > target
static int upperBound(int[] a, int target) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

// 3. Binary Search on Answer (maximize minimum / minimize maximum)
static long bsMinFeasible(long lo, long hi) {
    while (lo < hi) {
        long mid = lo + (hi - lo) / 2;
        if (isFeasible(mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

// 4. Search in Rotated Sorted Array (distinct elements)
static int searchRotated(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[lo] <= a[mid]) { // left half sorted
            if (a[lo] <= target && target < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {               // right half sorted
            if (a[mid] < target && target <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}

// 5. Count Inversions via Merge Sort: O(N log N)
static long countInversions(int[] a, int l, int r, int[] tmp) {
    if (l >= r) return 0;
    int m = l + (r - l) / 2;
    long inv = countInversions(a, l, m, tmp) + countInversions(a, m + 1, r, tmp);
    int i = l, j = m + 1, k = l;
    while (i <= m && j <= r) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else {
            tmp[k++] = a[j++];
            inv += (m - i + 1); // all remaining in left half > a[j]
        }
    }
    while (i <= m) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    System.arraycopy(tmp, l, a, l, r - l + 1);
    return inv;
}
```

### Python

```python
import bisect
import random

# Standard library lower_bound / upper_bound
# lo = bisect.bisect_left(arr, target)   # first >= target
# hi = bisect.bisect_right(arr, target)  # first > target
# Note: in Python 3.10+, pass key=lambda x: ... directly!

# Search in Rotated Array WITH duplicates (worst case O(N))
def search_rotated_dups(nums: list[int], target: int) -> bool:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return True
        if nums[lo] == nums[mid] == nums[hi]:
            lo += 1
            hi -= 1
        elif nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return False

# Quickselect (k-th smallest, 0-indexed): O(N) expected
def quickselect(nums: list[int], k: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        p = random.randint(lo, hi)
        nums[p], nums[hi] = nums[hi], nums[p]
        pivot = nums[hi]
        store = lo
        for i in range(lo, hi):
            if nums[i] < pivot:
                nums[store], nums[i] = nums[i], nums[store]
                store += 1
        nums[store], nums[hi] = nums[hi], nums[store]
        if store == k:
            return nums[store]
        if store < k:
            lo = store + 1
        else:
            hi = store - 1
    return -1
```

## Real-Valued Binary Search & Ternary Search
- **Real-valued BS:** Instead of `while (hi - lo > 1e-9)` (can loop infinitely due to precision), run a fixed **`for (int it = 0; it < 100; it++)`** → narrows range by `2^100 ≈ 10^30`!
- **Ternary Search (unimodal function `f`):** Split `[lo, hi]` into `m1 = lo + (hi-lo)/3`, `m2 = hi - (hi-lo)/3`; discard the worse third. Run ~100 iterations for floats.
