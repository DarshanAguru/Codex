---
id: 08-heaps-and-order-stats
order: 8
title: Heaps, Priority Queues & Order Statistics
level: Intermediate
category: Intermediate Structures
summary: Top-K, K-way merge, Two-Heaps median stream, lazy deletion heap pattern, and greedy scheduling with cooldown.
tags: [Heap, Priority Queue, Greedy]
---

# Heaps, Priority Queues & Order Statistics

> **When to use:** "Top K", "K-th largest/smallest", "merge K sorted lists", "running median", "always pick min/max available item dynamically".

## Pattern Cheat Table

| Pattern | Time | Heap Setup |
| --- | --- | --- |
| Top-K largest | `O(N log K)` | **Min-heap** of size `K` (evict smallest!) |
| Top-K smallest | `O(N log K)` | **Max-heap** of size `K` (evict largest!) |
| Merge K Sorted Lists | `O(N log K)` | Min-heap storing `(val, listIdx, elemIdx)` |
| Streaming Median | `O(log N)` insert, `O(1)` query | Max-heap (`lo`) + Min-heap (`hi`), `len(lo) ∈ [len(hi), len(hi)+1]` |
| Sliding Window Median | `O(N log N)` | Two heaps + **Lazy Deletion** hash map |
| Greedy + Heap (IPO / Refuel) | `O(N log N)` | Sort by requirement, push unlocked rewards into max-heap |

## Core Templates

### Java

```java
// 1. Two-Heaps Median Finder
class MedianFinder {
    private final PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder()); // max-heap
    private final PriorityQueue<Integer> hi = new PriorityQueue<>();                           // min-heap

    public void addNum(int num) {
        lo.offer(num);
        hi.offer(lo.poll());
        if (hi.size() > lo.size()) {
            lo.offer(hi.poll());
        }
    }
    public double findMedian() {
        if (lo.size() > hi.size()) return lo.peek();
        return (lo.peek() + hi.peek()) / 2.0;
    }
}

// 2. Min-Heap of size K for Top-K Largest
static int kthLargest(int[] nums, int k) {
    PriorityQueue<Integer> minHeap = new PriorityQueue<>();
    for (int x : nums) {
        minHeap.offer(x);
        if (minHeap.size() > k) minHeap.poll();
    }
    return minHeap.peek();
}

// 3. Minimum Refueling Stops (Greedy + Max-Heap)
static int minRefuelStops(int target, int startFuel, int[][] stations) {
    PriorityQueue<Integer> maxFuel = new PriorityQueue<>(Collections.reverseOrder());
    int fuel = startFuel, i = 0, stops = 0;
    while (fuel < target) {
        while (i < stations.length && stations[i][0] <= fuel) {
            maxFuel.offer(stations[i++][1]);
        }
        if (maxFuel.isEmpty()) return -1;
        fuel += maxFuel.poll();
        stops++;
    }
    return stops;
}
```

### Python

```python
import heapq
from collections import defaultdict

# Note: Python `heapq` is MIN-HEAP ONLY. Negate values for max-heap.

# 1. Merge K Sorted Lists
def merge_k_lists(lists: list[list[int]]) -> list[int]:
    heap = []
    for li, arr in enumerate(lists):
        if arr:
            heapq.heappush(heap, (arr[0], li, 0))
    out = []
    while heap:
        val, li, idx = heapq.heappop(heap)
        out.append(val)
        if idx + 1 < len(lists[li]):
            heapq.heappush(heap, (lists[li][idx + 1], li, idx + 1))
    return out

# 2. Lazy Deletion Pattern (ideal for sliding window / cancelable tasks)
class LazyMinHeap:
    def __init__(self):
        self.heap = []
        self.deleted = defaultdict(int)

    def push(self, x: int):
        heapq.heappush(self.heap, x)

    def remove(self, x: int):
        self.deleted[x] += 1  # O(1) mark deleted; prune only when exposed at top

    def _prune(self):
        while self.heap and self.deleted[self.heap[0]] > 0:
            top = heapq.heappop(self.heap)
            self.deleted[top] -= 1

    def peek(self) -> int:
        self._prune()
        return self.heap[0]

    def pop(self) -> int:
        self._prune()
        return heapq.heappop(self.heap)
```

## Common Traps
- **Python tuple comparison crash:** `heapq.heappush(h, (priority, node))` crashes if two priorities tie and `node` isn't comparable. Always insert a monotonic tie-breaker: `(priority, counter, node)`.
- **Java `PriorityQueue.remove(obj)` is `O(N)`!** Use Lazy Deletion instead when removing arbitrary items.
