const waypoints = "roygbv"
const waypointMap = waypoints.split("").reduce((map: Record<string, number>, token, index) => {
  map[token] = index
  return map
}, {})

const waypoint_delta = (a: string, b: string) =>
  a === b
    ? waypoints.length
    : (waypointMap[b] - waypointMap[a] + waypoints.length) % waypoints.length

export const part1 = (input: string): number => {
  let dist = 0
  for (const token of input.split("")) {
    const start = dist % waypoints.length
    const delta = waypoint_delta(token, waypoints[start])
    dist += delta
  }
  return dist
}

export const part2 = (input: string): number => {
  const available = input.split("").reduce((acc: Map<string, number>, curr) => {
    acc.set(curr, (acc.get(curr) || 0) + 1)
    return acc
  }, new Map<string, number>())
  let dist = 0
  const orderings = waypoints.split("").reduce((acc: Record<string, string[]>, curr, curr_idx) => {
    acc[curr] = waypoints
      .split("")
      .map((_, index) => waypoints[(curr_idx - index + waypoints.length) % waypoints.length])
    return acc
  }, {})

  while (available.size !== 0) {
    const current = dist % waypoints.length
    const nextToken = orderings[waypoints[current]].find((token) => available.has(token))!
    const toConsume = nextToken === waypoints[current] ? available.get(nextToken)! : 1
    dist += toConsume * waypoint_delta(waypoints[current], nextToken)
    available.set(nextToken, available.get(nextToken)! - toConsume)
    if (available.get(nextToken) === 0) {
      available.delete(nextToken)
    }
  }
  return dist
}
