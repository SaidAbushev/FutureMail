"""Shamir's Secret Sharing implementation using finite field arithmetic."""

import os
import secrets
from typing import List, Tuple

# Using a Mersenne prime for the finite field
PRIME = 2**127 - 1


def _mod_inverse(a: int, p: int) -> int:
    """Compute modular inverse using extended Euclidean algorithm."""
    if a < 0:
        a = a % p
    g, x, _ = _extended_gcd(a, p)
    if g != 1:
        raise ValueError("Modular inverse does not exist")
    return x % p


def _extended_gcd(a: int, b: int) -> Tuple[int, int, int]:
    if a == 0:
        return b, 0, 1
    g, x, y = _extended_gcd(b % a, a)
    return g, y - (b // a) * x, x


def split(secret: bytes, n: int, k: int) -> List[Tuple[int, int]]:
    """Split a secret into n shares with threshold k.

    Args:
        secret: The secret to split (bytes).
        n: Total number of shares.
        k: Minimum shares needed to reconstruct.

    Returns:
        List of (x, y) share tuples.
    """
    if k > n:
        raise ValueError("Threshold k must be <= n")
    if k < 2:
        raise ValueError("Threshold k must be >= 2")

    secret_int = int.from_bytes(secret, byteorder="big")

    # Generate random polynomial coefficients
    coefficients = [secret_int]
    for _ in range(k - 1):
        coefficients.append(secrets.randbelow(PRIME))

    # Evaluate polynomial at points 1..n
    shares = []
    for x in range(1, n + 1):
        y = 0
        for i, coeff in enumerate(coefficients):
            y = (y + coeff * pow(x, i, PRIME)) % PRIME
        shares.append((x, y))

    return shares


def combine(shares: List[Tuple[int, int]], secret_length: int = 32) -> bytes:
    """Reconstruct the secret from shares using Lagrange interpolation.

    Args:
        shares: List of (x, y) share tuples.
        secret_length: Expected length of the secret in bytes.

    Returns:
        The reconstructed secret.
    """
    if len(shares) < 2:
        raise ValueError("Need at least 2 shares")

    secret_int = 0
    for i, (xi, yi) in enumerate(shares):
        numerator = 1
        denominator = 1
        for j, (xj, _) in enumerate(shares):
            if i == j:
                continue
            numerator = (numerator * (-xj)) % PRIME
            denominator = (denominator * (xi - xj)) % PRIME

        lagrange = (yi * numerator * _mod_inverse(denominator, PRIME)) % PRIME
        secret_int = (secret_int + lagrange) % PRIME

    return secret_int.to_bytes(secret_length, byteorder="big")
