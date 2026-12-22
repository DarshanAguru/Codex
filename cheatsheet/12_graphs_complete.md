---
id: 12-graphs-complete
order: 12
title: Graphs — Shortest Paths, MST, Tarjan's SCC/Bridges & Flow
level: Advanced
category: Trees & Graphs
summary: BFS/0-1 BFS/Topo Sort, Dijkstra, Bellman-Ford, Floyd-Warshall, Kruskal/Prim MST, Tarjan's Bridges/Articulation/SCC, Eulerian Path, 2-SAT, and Max Flow intuition.
tags: [Graph, Breadth-First Search, Depth-First Search, Union Find, Topological Sort]
---

# Graphs — Shortest Paths, MST, Tarjan's SCC/Bridges & Flow

> **Quick Selector:**
> - **Unweighted shortest path:** BFS (`O(V + E)`) — or **Multi-source BFS** / **Bidirectional BFS**
> - **Edge weights ∈ {0, 1}:** **0-1 BFS** with Deque (`O(V + E)`)
> - **Non-negative weights:** **Dijkstra** (`O(E log V)`)
> - **Negative weights / detect neg cycle:** **Bellman-Ford** (`O(VE)`)
> - **All-pairs shortest path (`V ≤ 400`):** **Floyd-Warshall** (`O(V^3)`)
> - **Dependencies / ordering in DAG:** **Kahn's Topological Sort** (`O(V + E)`)
> - **Minimum Spanning Tree:** **Kruskal + DSU** (`O(E log E)`) or **Prim** (`O(E log V)`)
> - **Critical edges / cut vertices / SCCs:** **Tarjan's Algorithm** (`O(V + E)`)
> - **Every edge used once:** **Hierholzer's Eulerian Path** (`O(V + E)`)
> - **Boolean constraints `(a ∨ b)`:** **2-SAT** via SCC (`O(V + E)`)

## Shortest Path & Connectivity Templates

### Java

```java
// 1. Dijkstra's Algorithm (non-negative weights): O((V + E) log V)
static long[] dijkstra(int n, List<List<int[]>> adj, int src) {
    long INF = Long.MAX_VALUE / 4;
    long[] dist = new long[n];
    Arrays.fill(dist, INF);
    dist[src] = 0;
    PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[0]));
    pq.offer(new long[]{0, src});
    while (!pq.isEmpty()) {
        long[] cur = pq.poll();
        long d = cur[0];
        int u = (int) cur[1];
        if (d > dist[u]) continue; // stale entry — CRITICAL!
        for (int[] e : adj.get(u)) {
            int v = e[0], w = e[1];
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.offer(new long[]{dist[v], v});
            }
        }
    }
    return dist;
}

// 2. 0-1 BFS (edge weights 0 or 1 only): O(V + E)
static int[] zeroOneBfs(int n, List<List<int[]>> adj, int src) {
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE / 2);
    dist[src] = 0;
    Deque<Integer> dq = new ArrayDeque<>();
    dq.offerFirst(src);
    while (!dq.isEmpty()) {
        int u = dq.pollFirst();
        for (int[] e : adj.get(u)) {
            int v = e[0], w = e[1];
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                if (w == 0) dq.offerFirst(v);
                else dq.offerLast(v);
            }
        }
    }
    return dist;
}

// 3. Tarjan's Bridges (Critical Connections in a Network): O(V + E)
class TarjanBridges {
    int timer = 0;
    int[] disc, low;
    List<List<Integer>> bridges = new ArrayList<>();

    List<List<Integer>> findBridges(int n, List<List<Integer>> adj) {
        disc = new int[n];
        low = new int[n];
        Arrays.fill(disc, -1);
        for (int i = 0; i < n; i++) {
            if (disc[i] == -1) dfs(i, -1, adj);
        }
        return bridges;
    }

    private void dfs(int u, int p, List<List<Integer>> adj) {
        disc[u] = low[u] = timer++;
        for (int v : adj.get(u)) {
            if (v == p) continue;
            if (disc[v] == -1) {
                dfs(v, u, adj);
                low[u] = Math.min(low[u], low[v]);
                if (low[v] > disc[u]) { // strict > for bridge; >= for articulation point!
                    bridges.add(Arrays.asList(u, v));
                }
            } else {
                low[u] = Math.min(low[u], disc[v]); // back-edge
            }
        }
    }
}
```

### Python

```python
from collections import deque

# 1. Kahn's Algorithm (Topological Sort + Cycle Detection): O(V + E)
def topo_sort(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []  # empty => cycle exists!

# 2. Bellman-Ford (handles negative weights & detects negative cycle): O(VE)
def bellman_ford(n: int, edges: list[tuple[int, int, int]], src: int):
    INF = float("inf")
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        updated = False
        for u, v, w in edges:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                updated = True
        if not updated:
            break
    # One more pass detects negative cycle reachable from src
    has_neg_cycle = any(dist[u] + w < dist[v] for u, v, w in edges)
    return dist, has_neg_cycle

# 3. Tarjan's Strongly Connected Components (SCC): O(V + E)
def tarjan_scc(n: int, adj: list[list[int]]) -> list[list[int]]:
    disc = [-1] * n
    low = [0] * n
    on_stack = [False] * n
    st, sccs = [], []
    timer = 0

    def dfs(u: int):
        nonlocal timer
        disc[u] = low[u] = timer
        timer += 1
        st.append(u)
        on_stack[u] = True
        for v in adj[u]:
            if disc[v] == -1:
                dfs(v)
                low[u] = min(low[u], low[v])
            elif on_stack[v]:
                low[u] = min(low[u], disc[v])
        if low[u] == disc[u]:
            comp = []
            while True:
                w = st.pop()
                on_stack[w] = False
                comp.append(w)
                if w == u:
                    break
            sccs.append(comp)

    for i in range(n):
        if disc[i] == -1:
            dfs(i)
    return sccs

# 4. Hierholzer's Eulerian Path (Directed — e.g. Reconstruct Itinerary): O(E log E)
def euler_path(adj: dict[str, list[str]], start: str) -> list[str]:
    route = []
    st = [start]
    while st:
        while adj[st[-1]]:
            st.append(adj[st[-1]].pop())  # pop smallest lexical if pre-sorted desc
        route.append(st.pop())
    return route[::-1]
```

## Advanced Graph Concepts (Know for L5/L6 / Hard Rounds)
- **Floyd-Warshall:** Loop order MUST be **`k` (intermediate) outermost**, then `i`, then `j`!
- **Bipartite Check:** 2-color BFS/DFS; graph is bipartite iff it has no odd-length cycle.
- **2-SAT:** For each clause `(a ∨ b)`, add directed edges `(¬a → b)` and `(¬b → a)`. Run Tarjan's SCC. Satisfiable iff no variable `x` shares an SCC with `¬x`. Value of `x` is true iff `scc[x] < scc[¬x]` in reverse topological order (Tarjan outputs SCCs in reverse topo order!).
- **Max Flow / Min Cut (Dinic's):** Build level graph via BFS, push blocking flows via DFS with current-arc optimization (`O(E √V)` for unit capacities / bipartite matching).
- **Kuhn's Bipartite Matching:** Simple augmenting-path DFS (`O(VE)`).
