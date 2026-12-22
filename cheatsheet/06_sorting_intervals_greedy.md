---
id: 06-sorting-intervals-greedy
order: 6
title: Sorting, Intervals & Greedy Proofs
level: Core
category: Core Patterns
summary: Sorting trade-offs, interval merge/intersection/sweep line, meeting rooms, and proving greedy choices via exchange arguments.
tags: [Sorting, Greedy, Array]
---

# Sorting, Intervals & Greedy Proofs

> **When to use:** Overlapping time ranges, scheduling, minimum arrows/platforms/rooms, "make locally optimal choice" problems where DP feels overkill.

## Sorting Algorithms Comparison

| Algorithm | Best | Average | Worst | Space | Stable? |
| --- | --- | --- | --- | --- | --- |
| TimSort (Java `Arrays.sort(obj)` / Python `sort`) | `O(N)` | `O(N log N)` | `O(N log N)` | `O(N)` | Yes |
| Merge Sort | `O(N log N)` | `O(N log N)` | `O(N log N)` | `O(N)` | Yes |
| Quick Sort (Dual-Pivot `int[]` in Java) | `O(N log N)` | `O(N log N)` | `O(N^2)` | `O(log N)` | No |
| Heap Sort | `O(N log N)` | `O(N log N)` | `O(N log N)` | `O(1)` | No |
| Counting / Radix Sort | `O(N + K)` | `O(N + K)` | `O(N + K)` | `O(N + K)` | Yes |

> **Java Trap:** `a - b` in comparator **overflows** for `Integer.MIN_VALUE` / `Integer.MAX_VALUE`! Always use `Integer.compare(a, b)`.

## Interval Sorting Rule

- **Merge Intervals / Insert Interval:** Sort by **start ascending** (`a[0]`).
- **Max Non-Overlapping / Min Arrows to Burst Balloons:** Sort by **end ascending** (`a[1]`).
- **Min Meeting Rooms / Max Concurrent Events:** **Sweep Line** — split into `(start, +1)` and `(end, -1)`. Tie-break **`-1` before `+1`** when touching intervals `[1,2]` and `[2,3]` do NOT overlap!
- **Cover `[0, T]` with fewest intervals:** Sort by `start`, greedily extend `farthest` among intervals starting `<= curEnd`.

## Core Templates

### Java

```java
// 1. Merge Intervals: O(N log N)
static int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> res = new ArrayList<>();
    for (int[] iv : intervals) {
        if (res.isEmpty() || res.get(res.size() - 1)[1] < iv[0]) {
            res.add(new int[]{iv[0], iv[1]});
        } else {
            res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], iv[1]);
        }
    }
    return res.toArray(new int[0][]);
}

// 2. Min Meeting Rooms via Sweep Line
static int minMeetingRooms(int[][] intervals) {
    List<int[]> events = new ArrayList<>();
    for (int[] iv : intervals) {
        events.add(new int[]{iv[0], 1});
        events.add(new int[]{iv[1], -1});
    }
    events.sort((a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
    int active = 0, best = 0;
    for (int[] e : events) {
        active += e[1];
        best = Math.max(best, active);
    }
    return best;
}

// 3. Jump Game II (min jumps — BFS-layer greedy): O(N)
static int jump(int[] nums) {
    int jumps = 0, curEnd = 0, farthest = 0;
    for (int i = 0; i < nums.length - 1; i++) {
        farthest = Math.max(farthest, i + nums[i]);
        if (i == curEnd) {
            jumps++;
            curEnd = farthest;
        }
    }
    return jumps;
}
```

### Python

```python
# Non-overlapping intervals (min removals): sort by END time
def erase_overlap_intervals(intervals: list[list[int]]) -> int:
    intervals.sort(key=lambda x: x[1])
    prev_end = float("-inf")
    removed = 0
    for s, e in intervals:
        if s >= prev_end:
            prev_end = e
        else:
            removed += 1
    return removed

# Gas Station: if sum(gas) >= sum(cost), unique valid start exists!
def can_complete_circuit(gas: list[int], cost: list[int]) -> int:
    if sum(gas) < sum(cost):
        return -1
    tank = start = 0
    for i, (g, c) in enumerate(zip(gas, cost)):
        tank += g - c
        if tank < 0:
            tank = 0
            start = i + 1
    return start
```

## Proving Greedy Quickly in Interviews
1. **Exchange argument:** Assume an optimal solution differs from greedy at the first decision. Swap to the greedy choice and show the solution is no worse.
2. **Stays-ahead argument:** Show after step `k`, greedy's metric (e.g., earliest finish time / farthest reach) is `>=` any other solution.
3. **Red flag:** If you can construct a 3-element counterexample (e.g., Coin Change `[1, 3, 4]` for `target = 6`), switch to **DP**!
