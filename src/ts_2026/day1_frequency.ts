export const part1 = (input: string): number => {
  const frq = new Map<number, number>()
  for (const val of input.split("\n").map((val) => parseInt(val))) {
    frq.set(val, (frq.get(val) || 0) + 1)
  }
  return [...frq.keys()]
    .sort((a, b) => frq.get(b)! - frq.get(a)!)
    .slice(0, 3)
    .reduce((a, b) => a * b)
}

export const part2 = (input: string): number => {
  const frq = new Map<number, number>()
  for (const val of input.split("\n").map((val) => parseInt(val))) {
    frq.set(val, (frq.get(val) || 0) + 1)
  }
  return [...frq.keys()]
    .sort((a, b) => frq.get(a)! - frq.get(b)!)
    .slice(0, 3)
    .reduce((a, b) => a * b)
}
