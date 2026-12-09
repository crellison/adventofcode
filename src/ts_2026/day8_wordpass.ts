type WordPassParams = {
  seed: string
  start: number
  length: number
}

const parse_input = (input: string): WordPassParams => {
  const [, seed] = input.match(/Seed: ([a-z]+)/) ?? []
  const [, start] = input.match(/Password start: (\d+)/) ?? []
  const [, length] = input.match(/Password length: (\d+)/) ?? []
  // start is 1-indexed
  return { seed, start: +start - 1, length: +length }
}

export const part1 = (input: string): string => {
  const params = parse_input(input)
  console.log(params)
  let code = params.seed
  for (let i = 0; i < params.start; i++) {
    code += code
      .slice(i, i + i + 1)
      .split("")
      .reverse()
      .join("")
    if (code.length > params.start + params.length) break
  }
  return code.slice(params.start, params.start + params.length)
}

const n_summation = (n: number) => n + (n * (n - 1)) / 2

/** this is 1-indexed becuase math and not CS */
const find_previous_index = (index: number, offset: number): number => {
  if (index - offset === 1) return 1
  if (index <= offset) return offset

  let upper_bound = Math.floor(Math.sqrt(index - offset)) * 2
  let lower_bound = Math.floor(Math.sqrt(index - offset))

  while (upper_bound - lower_bound > 1) {
    const middle = Math.ceil((upper_bound + lower_bound) / 2)
    const middle_end_index = n_summation(middle) + offset
    if (index > middle_end_index) {
      lower_bound = middle
    } else {
      upper_bound = middle
    }
  }

  return upper_bound + n_summation(upper_bound) + offset - index
}

export const part2 = (input: string): string => {
  const params = parse_input(input)
  params.start += 100000000000000
  let final_string = ""

  for (let i = params.start; i < params.start + params.length; i++) {
    let start_index = i + 1
    for (let j = 0; j < 10; j++) {
      // likely max of 10 hops back, as ~n -> sqrt(n)
      if (start_index < params.seed.length) break
      start_index = find_previous_index(start_index, params.seed.length)
    }
    final_string += params.seed[start_index - 1]
  }

  return final_string
}
