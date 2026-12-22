---
id: 09-trees-bst-and-lca
order: 9
title: Trees, BSTs, Binary Lifting (LCA) & Euler Tour
level: Intermediate
category: Trees & Graphs
summary: Iterative traversals, Morris O(1) space traversal, diameter/max path sum, BST invariants, LCA with Binary Lifting, and Euler Tour subtree flattening.
tags: [Tree, Binary Tree, Binary Search Tree, Depth-First Search]
---

# Trees, BSTs, Binary Lifting (LCA) & Euler Tour

> **When to use:** Hierarchical data, ancestor queries (`LCA`), path sums, subtree updates/queries (flatten with **Euler Tour** → BIT/Segment Tree!), BST range/order queries.

## Tree Algorithm Quick Map

| Task | Technique | Complexity |
| --- | --- | --- |
| Traversals (pre/in/post) | DFS stack or recursion | `O(N)` time, `O(H)` space |
| `O(1)`-space Inorder | **Morris Traversal** (threaded predecessor) | `O(N)` time, `O(1)` space |
| Diameter / Max Path Sum | Post-order DFS returning best *single branch* | `O(N)` |
| Single LCA query | Recursive DFS | `O(N)` |
| Many LCA / `k`-th ancestor queries | **Binary Lifting** (`up[v][j]`) | `O(N log N)` build, `O(log N)` query |
| Subtree sum/update queries | **Euler Tour** (`tin[v]..tout[v]`) + BIT/SegTree | `O(N)` flatten, `O(log N)` query |
| Answer for every node as root | **Tree Rerooting DP** (2 DFS passes) | `O(N)` |

## Core Templates

### Java

```java
// 1. Binary Tree Max Path Sum (distinguish return vs global!)
int globalMax = Integer.MIN_VALUE;
int maxGain(TreeNode node) {
    if (node == null) return 0;
    int left = Math.max(0, maxGain(node.left));   // discard negative branches
    int right = Math.max(0, maxGain(node.right));
    globalMax = Math.max(globalMax, node.val + left + right); // bend at node
    return node.val + Math.max(left, right);                  // extend upward (no bend)
}

// 2. Binary Lifting: K-th Ancestor & LCA in O(log N)
class BinaryLifting {
    int LOG, n;
    int[][] up; // up[v][j] = 2^j-th ancestor of v
    int[] depth;

    BinaryLifting(int n, List<List<Integer>> adj, int root) {
        this.n = n;
        this.LOG = 1;
        while ((1 << LOG) <= n) LOG++;
        up = new int[n][LOG];
        depth = new int[n];
        for (int[] row : up) Arrays.fill(row, -1);
        dfs(root, -1, adj);
    }

    private void dfs(int v, int p, List<List<Integer>> adj) {
        up[v][0] = p;
        for (int j = 1; j < LOG; j++) {
            int mid = up[v][j - 1];
            up[v][j] = (mid == -1) ? -1 : up[mid][j - 1];
        }
        for (int u : adj.get(v)) {
            if (u != p) {
                depth[u] = depth[v] + 1;
                dfs(u, v, adj);
            }
        }
    }

    int kthAncestor(int v, int k) {
        for (int j = 0; j < LOG && v != -1; j++) {
            if (((k >> j) & 1) == 1) v = up[v][j];
        }
        return v;
    }

    int lca(int u, int v) {
        if (depth[u] < depth[v]) { int t = u; u = v; v = t; }
        u = kthAncestor(u, depth[u] - depth[v]);
        if (u == v) return u;
        for (int j = LOG - 1; j >= 0; j--) {
            if (up[u][j] != up[v][j]) {
                u = up[u][j];
                v = up[v][j];
            }
        }
        return up[u][0];
    }

    int dist(int u, int v) {
        int w = lca(u, v);
        return depth[u] + depth[v] - 2 * depth[w];
    }
}
```

### Python

```python
# 1. Morris Inorder Traversal: O(N) time, O(1) extra space
def morris_inorder(root) -> list[int]:
    res, cur = [], root
    while cur:
        if not cur.left:
            res.append(cur.val)
            cur = cur.right
        else:
            pred = cur.left
            while pred.right and pred.right is not cur:
                pred = pred.right
            if not pred.right:
                pred.right = cur   # create temporary thread
                cur = cur.left
            else:
                pred.right = None  # restore tree!
                res.append(cur.val)
                cur = cur.right
    return res

# 2. Euler Tour (Subtree Flattening): subtree(v) == [tin[v], tout[v]]
def euler_tour(n: int, adj: list[list[int]], root: int = 0):
    tin = [0] * n
    tout = [0] * n
    order = []
    timer = 0
    # Iterative to avoid Python recursion limit on skewed trees (N = 10^5)
    stack = [(root, -1, 0)]
    while stack:
        v, p, state = stack.pop()
        if state == 0:
            tin[v] = timer
            order.append(v)
            timer += 1
            stack.append((v, p, 1))
            for u in adj[v]:
                if u != p:
                    stack.append((u, v, 0))
        else:
            tout[v] = timer - 1
    return tin, tout, order

# 3. Validate BST (pass strict bounds, never just check immediate children!)
def is_valid_bst(node, lo=float("-inf"), hi=float("inf")) -> bool:
    if not node:
        return True
    if not (lo < node.val < hi):
        return False
    return is_valid_bst(node.left, lo, node.val) and is_valid_bst(node.right, node.val, hi)
```

## Common Traps
- **BST validation:** Checking only `left.val < node.val < right.val` is wrong! Always propagate `(lo, hi)` bounds.
- **LCA when nodes might not exist:** Confirm both `p` and `q` exist in the tree before returning the classic recursive LCA shortcut.
- **Distance on tree:** `dist(u, v) = depth[u] + depth[v] - 2 * depth[lca(u, v)]`.
- **Tree Rerooting:** Compute `subSize[v]` and `ans[root]` in DFS-1; transition `ans[child] = ans[parent] - subSize[child] + (n - subSize[child])` in DFS-2.
