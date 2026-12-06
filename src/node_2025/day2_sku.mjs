const primeFactorsMap = new Map()

/**
 * returns prime factorization of an integer (assumes integer input)
 * @returns {Set<number>}
 */
const primeFactors = (num) => {
  if (primeFactorsMap.has(num)) {
    return primeFactorsMap.get(num)
  }

  for (let i = num - 1; i > 0; i--) {
    if (num % i === 0) {
      const factors = primeFactors(i).union(new Set([num, num / i]))
      primeFactorsMap.set(num, factors)
      return factors
    }
  }

  return new Set([num, 1])
}

const isInvalidSku = (int) => {
  const numDigits = Math.floor(Math.log10(int)) + 1
  if (numDigits % 2 === 1) return false
  const firstHalf = Math.floor(int / 10 ** (numDigits / 2))
  const secondHalf = int % 10 ** (numDigits / 2)
  return firstHalf === secondHalf
}

const splitNumIntoSteps = (int, stepSize) => {
  const numDigits = Math.floor(Math.log10(int)) + 1
  const segments = []
  for (let i = 1; i <= numDigits / stepSize; i++) {
    const next = Math.floor(int / 10 ** (numDigits - stepSize * i)) % 10 ** stepSize
    segments.push(next)
  }
  return segments
}

const isInvalidSku2 = (int) => {
  const numDigits = Math.floor(Math.log10(int)) + 1
  const stepSizes = primeFactors(numDigits)
  for (let step of stepSizes) {
    if (step === numDigits) {
      continue
    }
    const splitNums = splitNumIntoSteps(int, step)
    if (splitNums.every((item) => item === splitNums[0])) {
      return true
    }
  }
  return false
}

/**
 * @param {String} input
 */
export const part1 = (input) => {
  const skus = input.split(",").map((pair) => pair.split("-").map((elt) => parseInt(elt)))
  return skus.reduce((sum, range) => {
    for (let i = range[0]; i <= range[1]; i++) {
      if (isInvalidSku(i)) {
        sum += i
      }
    }
    return sum
  }, 0)
}

/**
 * @param {String} input
 */
export const part2 = (input) => {
  const skus = input.split(",").map((pair) => pair.split("-").map((elt) => parseInt(elt)))
  return skus.reduce((sum, range) => {
    console.log(`checking ${range}`)
    for (let i = range[0]; i <= range[1]; i++) {
      if (isInvalidSku2(i)) {
        sum += i
      }
    }
    return sum
  }, 0)
}
