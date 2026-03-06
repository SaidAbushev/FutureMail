/**
 * Shamir's Secret Sharing over a prime field.
 *
 * Compatible with the backend implementation using the same Mersenne prime.
 * Uses BigInt for large number arithmetic.
 */

// Mersenne prime 2^127 - 1 (same as backend)
const PRIME = (1n << 127n) - 1n

function mod(a: bigint, p: bigint): bigint {
  return ((a % p) + p) % p
}

function extendedGcd(a: bigint, b: bigint): [bigint, bigint, bigint] {
  if (a === 0n) return [b, 0n, 1n]
  const [g, x, y] = extendedGcd(mod(b, a), a)
  return [g, y - (b / a) * x, x]
}

function modInverse(a: bigint, p: bigint): bigint {
  const [g, x] = extendedGcd(mod(a, p), p)
  if (g !== 1n) throw new Error('Modular inverse does not exist')
  return mod(x, p)
}

function modPow(base: bigint, exp: bigint, p: bigint): bigint {
  let result = 1n
  base = mod(base, p)
  while (exp > 0n) {
    if (exp % 2n === 1n) result = mod(result * base, p)
    exp = exp >> 1n
    base = mod(base * base, p)
  }
  return result
}

function randomBigInt(max: bigint): bigint {
  const bytes = Math.ceil(Number(max.toString(2).length) / 8)
  const arr = crypto.getRandomValues(new Uint8Array(bytes))
  let val = 0n
  for (const b of arr) val = (val << 8n) | BigInt(b)
  return mod(val, max)
}

function bytesToBigInt(bytes: Uint8Array): bigint {
  let val = 0n
  for (const b of bytes) val = (val << 8n) | BigInt(b)
  return val
}

function bigIntToBytes(val: bigint, length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  for (let i = length - 1; i >= 0; i--) {
    bytes[i] = Number(val & 0xffn)
    val = val >> 8n
  }
  return bytes
}

export type Share = { x: number; y: string }

/**
 * Split a secret into n shares with threshold k.
 */
export function split(secret: Uint8Array, n: number, k: number): Share[] {
  if (k > n) throw new Error('Threshold k must be <= n')
  if (k < 2) throw new Error('Threshold k must be >= 2')

  const secretInt = bytesToBigInt(secret)

  // Generate random polynomial coefficients
  const coefficients: bigint[] = [secretInt]
  for (let i = 1; i < k; i++) {
    coefficients.push(randomBigInt(PRIME))
  }

  // Evaluate polynomial at points 1..n
  const shares: Share[] = []
  for (let x = 1; x <= n; x++) {
    let y = 0n
    for (let i = 0; i < coefficients.length; i++) {
      y = mod(y + coefficients[i] * modPow(BigInt(x), BigInt(i), PRIME), PRIME)
    }
    shares.push({ x, y: y.toString() })
  }

  return shares
}

/**
 * Reconstruct the secret from shares using Lagrange interpolation.
 */
export function combine(shares: Share[], secretLength: number = 32): Uint8Array {
  if (shares.length < 2) throw new Error('Need at least 2 shares')

  let secretInt = 0n
  for (let i = 0; i < shares.length; i++) {
    const xi = BigInt(shares[i].x)
    const yi = BigInt(shares[i].y)

    let numerator = 1n
    let denominator = 1n
    for (let j = 0; j < shares.length; j++) {
      if (i === j) continue
      const xj = BigInt(shares[j].x)
      numerator = mod(numerator * (-xj), PRIME)
      denominator = mod(denominator * (xi - xj), PRIME)
    }

    const lagrange = mod(yi * numerator * modInverse(denominator, PRIME), PRIME)
    secretInt = mod(secretInt + lagrange, PRIME)
  }

  return bigIntToBytes(secretInt, secretLength)
}
