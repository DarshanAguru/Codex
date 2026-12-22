---
id: 01-complexity-and-math
order: 1
title: Complexity, Constraints & Math Foundations
level: Foundations
category: Foundations
summary: Asymptotic analysis, constraint-to-algorithm map, fast exponentiation, modular arithmetic, GCD/LCM, primes, and combinatorics.
tags: [Math, Number Theory, Recursion]
---

# Complexity, Constraints & Math Foundations

> **Last-Minute Rule of Thumb:** In coding interviews, assume ~`10^8` elementary operations/second in Java/C++ and ~`10^7` in Python. Read `N` first — it immediately eliminates 80% of wrong approaches.

## Constraints → Target Complexity

| Input Constraint `N` | Target Time Complexity | Typical Algorithms / Patterns |
| --- | --- | --- |
| `N ≤ 10 – 12` | `O(N!)` or `O(N · 2^N)` | Permutations, backtracking, brute force |
| `N ≤ 20 – 22` | `O(2^N)` or `O(N · 2^N)` | Bitmask DP, subset enumeration, backtracking with pruning |
| `N ≤ 40` | `O(2^(N/2))` | Meet-in-the-Middle |
| `N ≤ 100 – 400` | `O(N^3)` | Floyd-Warshall, Interval DP, matrix ops |
| `N ≤ 2,000 – 5,000` | `O(N^2)` | 2D DP, nested loops, quadratic graph ops |
| `N ≤ 10^5 – 2·10^5` | `O(N log N)` or `O(N)` | Sorting, Heap, Binary Search, SegTree, Two Pointers, Sliding Window, BFS/DFS |
| `N ≤ 10^6 – 10^7` | `O(N)` | Linear scan, HashMap, Counting/Sieve, Mono Stack/Deque |
| `N ≤ 10^9 – 10^18` | `O(log N)` or `O(1)` | Binary Search on Answer, Matrix Exponentiation, Closed-form Math |

## Master Theorem Quick Recall

For `T(n) = a·T(n/b) + f(n)` where `c = log_b(a)`:
- `f(n) = O(n^(c - ε))` → **`O(n^c)`** (leaf-heavy)
- `f(n) = Θ(n^c · log^k n)` → **`O(n^c · log^(k+1) n)`** (balanced — e.g., Merge Sort `a=2, b=2, f(n)=n → O(n log n)`)
- `f(n) = Ω(n^(c + ε))` → **`O(f(n))`** (root-heavy)

Common recurrences:
- `T(n) = T(n/2) + O(1)` → `O(log n)` (Binary Search)
- `T(n) = 2T(n/2) + O(n)` → `O(n log n)` (Merge Sort)
- `T(n) = 2T(n/2) + O(1)` → `O(n)` (Tree traversal)
- `T(n) = T(n-1) + T(n/2)` → Wait; check depth carefully!

## Modular Arithmetic Essentials

Always take mod at **every** addition/multiplication step when `MOD = 10^9 + 7` (prime):
- `(a + b) % M = ((a % M) + (b % M)) % M`
- `(a - b) % M = ((a % M) - (b % M) + M) % M` *(never skip `+ M` in Java!)*
- `(a * b) % M = ((a % M) * (b % M)) % M` *(use `long` in Java)*
- `(a / b) % M = (a % M) * modPow(b, M - 2, M) % M` *(Fermat's Little Theorem — only when `M` is prime and `gcd(b, M) = 1`)*

## Fast Exponentiation, GCD & Sieve Templates

### Java

```java
static final long MOD = 1_000_000_007L;

// Binary Exponentiation: O(log exp)
static long modPow(long base, long exp, long mod) {
    long res = 1;
    base %= mod;
    while (exp > 0) {
        if ((exp & 1) == 1) res = (res * base) % mod;
        base = (base * base) % mod;
        exp >>= 1;
    }
    return res;
}

static long modInv(long a, long mod) {
    return modPow(a, mod - 2, mod); // mod must be prime
}

// Euclidean GCD & LCM: O(log(min(a, b)))
static long gcd(long a, long b) {
    while (b != 0) {
        long t = a % b;
        a = b;
        b = t;
    }
    return a;
}

static long lcm(long a, long b) {
    return (a / gcd(a, b)) * b; // divide first to avoid overflow
}

// Sieve of Eratosthenes: O(N log log N)
static boolean[] sieve(int n) {
    boolean[] isPrime = new boolean[n + 1];
    java.util.Arrays.fill(isPrime, true);
    if (n >= 0) isPrime[0] = false;
    if (n >= 1) isPrime[1] = false;
    for (int i = 2; (long) i * i <= n; i++) {
        if (isPrime[i]) {
            for (int j = i * i; j <= n; j += i) isPrime[j] = false;
        }
    }
    return isPrime;
}

// Smallest Prime Factor (SPF) for O(log x) factorization per query
static int[] buildSpf(int n) {
    int[] spf = new int[n + 1];
    for (int i = 0; i <= n; i++) spf[i] = i;
    for (int i = 2; (long) i * i <= n; i++) {
        if (spf[i] == i) {
            for (int j = i * i; j <= n; j += i) {
                if (spf[j] == j) spf[j] = i;
            }
        }
    }
    return spf;
}
```

### Python

```python
MOD = 10**9 + 7

# Fast exponentiation & modular inverse (built-in!)
def mod_pow(base: int, exp: int, mod: int = MOD) -> int:
    return pow(base, exp, mod)

def mod_inv(a: int, mod: int = MOD) -> int:
    return pow(a, mod - 2, mod)  # or pow(a, -1, mod) in Python 3.8+

# GCD / LCM
import math
def lcm(a: int, b: int) -> int:
    return a // math.gcd(a, b) * b

# Precompute nCr mod p in O(N) time, O(1) per query
def build_comb(n: int, mod: int = MOD):
    fact = [1] * (n + 1)
    for i in range(1, n + 1):
        fact[i] = fact[i - 1] * i % mod
    inv_fact = [1] * (n + 1)
    inv_fact[n] = pow(fact[n], mod - 2, mod)
    for i in range(n - 1, -1, -1):
        inv_fact[i] = inv_fact[i + 1] * (i + 1) % mod
    def ncr(a: int, b: int) -> int:
        if b < 0 or b > a:
            return 0
        return fact[a] * inv_fact[b] % mod * inv_fact[a - b] % mod
    return ncr

# Sieve of Eratosthenes: O(N log log N)
def sieve(n: int) -> list[bool]:
    is_prime = [True] * (n + 1)
    is_prime[0:2] = [False, False]
    p = 2
    while p * p <= n:
        if is_prime[p]:
            is_prime[p * p : n + 1 : p] = [False] * ((n - p * p) // p + 1)
        p += 1
    return is_prime
```

## Extended Euclidean Algorithm (when `M` is NOT prime)

Finds `(g, x, y)` such that `a*x + b*y = g = gcd(a, b)`. Modular inverse exists iff `g == 1`: `(x % M + M) % M`.

```python
def ext_gcd(a: int, b: int) -> tuple[int, int, int]:
    if b == 0:
        return a, 1, 0
    g, x1, y1 = ext_gcd(b, a % b)
    return g, y1, x1 - (a // b) * y1
```

## Common Traps
- **Integer overflow:** `(a + b) > Integer.MAX_VALUE`, `i * i` overflowing `int` (cast to `long` or use `i <= n / i`).
- **Negative modulo in Java:** `-3 % 5 == -3` (always normalize `((x % M) + M) % M`).
- **Floating-point precision:** Avoid `==` on doubles; compare `Math.abs(a - b) < 1e-9`. Prefer integer cross-multiplication over division for slopes/ratios.
