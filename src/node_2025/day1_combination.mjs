/**
 * @param {String} input
 */
export const part1 = (input) => {
  let numStopsAtZero = 0
  let current = 50
  input.split("\n").forEach((line) => {
    if (!line) return
    const dir = line[0] === "R" ? 1 : -1
    const movement = parseInt(line.substring(1)) * dir
    current += movement
    if (current % 100 === 0) {
      numStopsAtZero++
    }
  })
  return numStopsAtZero
}

/**
 * @param {String} input
 */
export const part2 = (input) => {
  let numClicksAtZero = 0
  let current = 50
  input.split("\n").forEach((line) => {
    if (!line) return
    const dir = line[0] === "R" ? 1 : -1
    const movement = parseInt(line.substring(1)) * dir
    const lastPos = current
    current += movement
    let zeroPasses = Math.abs(Math.floor(current / 100) - Math.floor(lastPos / 100))
    if (dir === -1) {
      if (current % 100 === 0) {
        zeroPasses++
      }
      if (lastPos % 100 === 0) {
        zeroPasses--
      }
    }
    numClicksAtZero += zeroPasses
  })
  return numClicksAtZero
}
