---
id: 07-linked-list-stack-queue
order: 7
title: Linked Lists, Stacks, Queues & Monotonic Patterns
level: Core
category: Core Patterns
summary: Dummy head & k-group reversal, O(1) LRU/LFU cache, Monotonic Stack (NGE/Histogram), Monotonic Deque (sliding window max), and Min Stack.
tags: [Linked List, Stack, Queue, Design]
---

# Linked Lists, Stacks, Queues & Monotonic Patterns

> **When to use:**
> - **Linked List:** Reordering, cycle detection, merge, LRU cache (`HashMap + Doubly Linked List`).
> - **Monotonic Stack:** *Next/Previous Greater/Smaller element*, Largest Rectangle in Histogram, Daily Temperatures, Stock Span, Sum of Subarray Minimums.
> - **Monotonic Deque:** *Sliding window max/min*, Shortest subarray with sum `≥ K` containing negative numbers.

## Monotonic Stack Quick Rule

| Need | Stack Order (bottom → top) | Pop condition for `cur` |
| --- | --- | --- |
| Next Greater Element (NGE) | Strictly Decreasing | `st.top < cur` → `cur` is NGE of `st.top` |
| Next Smaller Element (NSE) | Strictly Increasing | `st.top > cur` → `cur` is NSE of `st.top` |
| Previous Greater | Decreasing | `st.top <= cur` (pop, then remaining top is answer) |
| Previous Smaller | Increasing | `st.top >= cur` (pop, then remaining top is answer) |

> **Duplicate Trap (Sum of Subarray Minimums):** To avoid double-counting equal elements, make one side **strict** (`<`) and the other **non-strict** (`<=`).

## Core Templates

### Java

```java
// 1. Largest Rectangle in Histogram: O(N)
static int largestRectangleArea(int[] h) {
    Deque<Integer> st = new ArrayDeque<>();
    int maxArea = 0, n = h.length;
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : h[i]; // sentinel flushes stack
        while (!st.isEmpty() && h[st.peek()] > cur) {
            int height = h[st.pop()];
            int left = st.isEmpty() ? -1 : st.peek();
            maxArea = Math.max(maxArea, height * (i - left - 1));
        }
        st.push(i);
    }
    return maxArea;
}

// 2. Sliding Window Maximum (Monotonic Decreasing Deque): O(N)
static int[] maxSlidingWindow(int[] nums, int k) {
    Deque<Integer> dq = new ArrayDeque<>(); // stores indices
    int n = nums.length;
    int[] res = new int[n - k + 1];
    for (int i = 0; i < n; i++) {
        while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
        while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
        dq.offerLast(i);
        if (i >= k - 1) res[i - k + 1] = nums[dq.peekFirst()];
    }
    return res;
}

// 3. Reverse Linked List (Iterative): O(N) time, O(1) space
static ListNode reverse(ListNode head) {
    ListNode prev = null, cur = head;
    while (cur != null) {
        ListNode next = cur.next;
        cur.next = prev;
        prev = cur;
        cur = next;
    }
    return prev;
}

// 4. LRU Cache (HashMap + Doubly Linked List with sentinel head/tail)
class LRUCache {
    class Node {
        int k, v;
        Node prev, next;
        Node(int k, int v) { this.k = k; this.v = v; }
    }
    private final int cap;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);

    public LRUCache(int capacity) {
        this.cap = capacity;
        head.next = tail;
        tail.prev = head;
    }
    private void remove(Node n) {
        n.prev.next = n.next;
        n.next.prev = n.prev;
    }
    private void insertFront(Node n) {
        n.next = head.next;
        n.prev = head;
        head.next.prev = n;
        head.next = n;
    }
    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        remove(n);
        insertFront(n);
        return n.v;
    }
    public void put(int key, int val) {
        if (map.containsKey(key)) {
            Node n = map.get(key);
            n.v = val;
            remove(n);
            insertFront(n);
        } else {
            if (map.size() == cap) {
                Node lru = tail.prev;
                remove(lru);
                map.remove(lru.k);
            }
            Node n = new Node(key, val);
            map.put(key, n);
            insertFront(n);
        }
    }
}
```

### Python

```python
from collections import deque, OrderedDict

# 1. Next Greater Element (circular array trick: iterate 2 * n with i % n)
def next_greater_circular(nums: list[int]) -> list[int]:
    n = len(nums)
    ans = [-1] * n
    st = []  # indices
    for i in range(2 * n):
        cur = nums[i % n]
        while st and nums[st[-1]] < cur:
            ans[st.pop()] = cur
        if i < n:
            st.append(i)
    return ans

# 2. Shortest Subarray with Sum >= K (NEGATIVE numbers allowed!)
# Uses Monotonic Increasing Deque on prefix sums!
def shortest_subarray_at_least_k(nums: list[int], k: int) -> int:
    pref = [0]
    for x in nums:
        pref.append(pref[-1] + x)
    dq = deque()
    ans = float("inf")
    for i, p in enumerate(pref):
        while dq and p - pref[dq[0]] >= k:
            ans = min(ans, i - dq.popleft())
        while dq and pref[dq[-1]] >= p:
            dq.pop()
        dq.append(i)
    return -1 if ans == float("inf") else ans

# 3. Clean LRU Cache using OrderedDict (mention DLL in interviews!)
class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.od = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.od:
            return -1
        self.od.move_to_end(key)
        return self.od[key]

    def put(self, key: int, value: int) -> None:
        if key in self.od:
            self.od.move_to_end(key)
        self.od[key] = value
        if len(self.od) > self.cap:
            self.od.popitem(last=False)
```

## LFU Cache Design (`O(1)` All Ops)
Maintain:
- `keyToVal`, `keyToFreq`
- `freqToKeys`: `Map<freq, LinkedHashSet<key>>` (or `OrderedDict` in Python)
- `minFreq`: increment only when `freqToKeys[minFreq]` becomes empty after touching a key of `minFreq`; reset `minFreq = 1` on every new key insert.
