const shortest_seq = (input: string): number => {
  const stripped = input.replaceAll(/(^\?*)|(\?*$)/g, "")

  const check_len = (len: number): boolean => {
    const sub_seq = stripped.slice(0, len).split("")
    const tail = stripped.slice(len).split("")
    for (let i = 0; i < tail.length; i++) {
      const sub_seq_idx = i % len
      if (tail[i] === "?") {
        continue
      } else if (sub_seq[sub_seq_idx] === "?") {
        sub_seq[sub_seq_idx] = tail[i]
      } else if (sub_seq[sub_seq_idx] !== tail[i]) {
        return false
      }
    }
    return true
  }

  for (let i = 1; i < stripped.length; i++) {
    if (check_len(i) === true) {
      return i
    }
  }

  return stripped.length || 1
}

export const part1 = (input: string): number => {
  return input.split("\n").reduce((sum, current) => {
    return sum + shortest_seq(current)
  }, 0)
}

export const part2 = (input: string): number => {
  return shortest_seq(input.replaceAll("\n", ""))
}
