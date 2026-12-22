---
id: 02-bit-manipulation
order: 2
title: Bit Manipulation & Bitmask Idioms
level: Foundations
category: Foundations
summary: Essential bit ops, XOR properties, power-of-two checks, submask iteration, popcount, and Gray code patterns.
tags: [Bit Manipulation, Math]
---

# Bit Manipulation & Bitmask Idioms

> **When to use:** Problems mentioning *XOR*, *single/missing number*, *parity*, *subsets with `N ≤ 20`*, *toggle flags*, *power of 2*, or *maximize/minimize bitwise AND/OR/XOR*.

## Core Bit Operations Cheat Table

| Operation | Formula | Note |
| --- | --- | --- |
| Check `i`-th bit | `(x >> i) & 1` | Returns `0` or `1` |
| Set `i`-th bit | `x \| (1 << i)` | Use `1L << i` for 64-bit in Java |
| Clear `i`-th bit | `x & ~(1 << i)` | |
| Toggle `i`-th bit | `x ^ (1 << i)` | |
| Isolate lowest set bit | `x & -x` | Core of Fenwick Tree (BIT)! |
| Clear lowest set bit | `x & (x - 1)` | Kernighan's trick |
| Check power of 2 | `x > 0 && (x & (x - 1)) == 0` | Exclude `x <= 0`! |
| Parity / Swap without temp | `a ^= b; b ^= a; a ^= b` | Only if `&a != &b` |
| All 1s mask of length `k` | `(1 << k) - 1` | |
| `x` divisible by `2^k` | `(x & ((1 << k) - 1)) == 0` | |
| Flip all bits (width `k`) | `x ^ ((1 << k) - 1)` | Complement without sign bits |

## Crucial XOR Properties

1. `a ^ a = 0` and `a ^ 0 = a` (self-inverse + identity)
2. Commutative & associative → order never matters
3. **Prefix XOR:** `xor(l..r) = pref[r+1] ^ pref[l]`
4. **Two unique numbers** (all others appear twice):
   - XOR all → `x = a ^ b`
   - Pick any set bit `lsb = x & -x`
   - Partition elements by `(num & lsb) != 0`; XOR each bucket → gives `a` and `b`
5. **Every number appears 3 times except one:** Count bit frequencies `% 3` for each bit position `0..31` (or state machine `ones`/`twos`).

## Submask Enumeration & Advanced Tricks

Iterating over **all submasks of all masks** takes **`O(3^N)`** total (NOT `4^N`), because each element is in one of 3 states: not in mask, in mask only, in both mask & submask.

### Java

```java
// 1. Enumerate all non-empty submasks of `mask`
for (int sub = mask; sub > 0; sub = (sub - 1) & mask) {
    // process `sub`
}

// 2. Brian Kernighan popcount (or just Integer.bitCount(x))
static int popcount(int x) {
    int count = 0;
    while (x != 0) {
        x &= (x - 1);
        count++;
    }
    return count;
}

// 3. Single Number II (every element appears 3 times except one)
static int singleNumberII(int[] nums) {
    int ones = 0, twos = 0;
    for (int x : nums) {
        ones = (ones ^ x) & ~twos;
        twos = (twos ^ x) & ~ones;
    }
    return ones;
}

// 4. Bitwise AND of range [left, right] (common prefix!)
static int rangeBitwiseAnd(int left, int right) {
    while (left < right) {
        right &= (right - 1); // strip lowest set bit until right <= left
    }
    return right;
}

// 5. Gray code (adjacent codes differ by 1 bit)
static int grayCode(int n) {
    return n ^ (n >> 1);
}
```

### Python

```python
# 1. Enumerate all non-empty submasks of mask (O(3^N) across all masks)
sub = mask
while sub > 0:
    # process sub
    sub = (sub - 1) & mask

# 2. Built-in helpers
bits_set = x.bit_count()        # Python 3.10+
bit_len = x.bit_length()        # floor(log2(x)) + 1 for x > 0
lsb = x & -x                    # lowest set bit value
lsb_idx = (x & -x).bit_length() - 1

# 3. Iterate set bits in O(popcount(x))
def iter_set_bits(x: int):
    while x:
        low = x & -x
        yield low.bit_length() - 1
        x ^= low

# 4. Gosper's hack: next integer with the same popcount
def next_same_popcount(x: int) -> int:
    c = x & -x
    r = x + c
    return (((r ^ x) >> 2) // c) | r
```

## Common Traps
- **Operator precedence:** `==` and `!=` bind *tighter* than `&`, `|`, `^`. Always write `(x & 1) == 0`, **never** `x & 1 == 0`.
- **Signed right shift in Java:** `>>` preserves sign bit; use `>>>` for logical unsigned shift.
- **32-bit shift overflow:** `1 << 32` wraps to `1` in Java! Use `1L << i` for `i >= 31`.
- **Python negative integers:** Infinite leading 1s; mask explicitly with `& 0xFFFFFFFF` when simulating 32-bit arithmetic.
