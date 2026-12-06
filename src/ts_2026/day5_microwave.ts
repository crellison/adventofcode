type PressButton = (input: number, command: string) => number

const gen_button =
  (max_num: number): PressButton =>
  (input, command) => {
    const output = (() => {
      if (command === "bksp") return Math.floor(input / 10)
      else if (command === "oct") return +input.toString(8)
      else if (command.startsWith("*")) return input * +command[1]
      else if (command.startsWith("/")) return Math.floor(input / +command[1])
      else if (command.includes("->")) return +input.toString().replaceAll(command[0], command[3])
      else return input * 10 + Number(command)
    })()

    return output > max_num ? input : output
  }

const press_to_depth = (
  commands: string[],
  outputs: Set<number>,
  press_button: PressButton,
  depth: number,
) => {
  const next: [number, number][] = [[depth, 0]]
  // breadth first to avoid bailing on entries reachable in fewer presses
  for (let i = 0; i < next.length; i++) {
    const [current_depth, current_val] = next[i]
    if (outputs.has(current_val)) continue
    outputs.add(current_val)
    if (current_depth === 0) continue
    commands.forEach((cmd) => {
      next.push([current_depth - 1, press_button(current_val, cmd)])
    })
  }
}

export const part1 = (input: string): number => {
  const outputs = new Set<number>()
  const commands = input.split(" ").map((cmd) => cmd.replaceAll(/(^\[)|(\]$)/g, ""))
  press_to_depth(commands, outputs, gen_button(Infinity), 3)
  return outputs.values().reduce((a, b) => a + b)
}

export const part2 = (input: string): number => {
  const outputs = new Set<number>()
  const commands = input.split(" ").map((cmd) => cmd.replaceAll(/(^\[)|(\]$)/g, ""))
  press_to_depth(commands, outputs, gen_button(9999), 100)

  return outputs.values().reduce((a, b) => a + b)
}
