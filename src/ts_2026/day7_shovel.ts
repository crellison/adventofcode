import { type Coords2D, sum_points, middle_point, diff_points, scale_point } from "./geometry"

const DIRECT_LOC = /([A-Z]+) is at (\d+),(\d+)/
const DELTA_LOC = /([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)/
const BTW_LOC = /([A-Z]+) is between ([A-Z]+) and ([A-Z]+)/

type LocationRep =
  | {
      type: "coords"
      coords: Coords2D
    }
  | {
      type: "delta"
      delta: Coords2D
      ref: string
    }
  | {
      type: "between"
      between: [string, string]
    }

const build_location_map = (lines: string[]) => {
  const locations = new Map<string, LocationRep>()
  // const identity_map = new Map<string, string[]>()
  for (const line of lines) {
    if (DIRECT_LOC.test(line)) {
      const [, key, x, y] = line.match(DIRECT_LOC)!
      locations.set(key, { type: "coords", coords: [+x, +y] })
    } else if (DELTA_LOC.test(line)) {
      const [, key, dx, dy, ref] = line.match(DELTA_LOC)!
      locations.set(key, { type: "delta", delta: [+dx, +dy], ref })
    } else {
      const [, key, a, b] = line.match(BTW_LOC)!
      locations.set(key, { type: "between", between: [a, b] })
    }
  }

  return locations
}

const build_find_loc = (locations: Map<string, LocationRep>) =>
  function find_loc(key: string): Coords2D {
    const key_info = locations.get(key)
    if (!key_info) throw new Error(`Key not present in map: ${key}`)
    switch (key_info.type) {
      case "coords":
        return key_info.coords
      case "delta":
        return sum_points(key_info.delta, find_loc(key_info.ref))
      case "between":
        return middle_point(find_loc(key_info.between[0]), find_loc(key_info.between[1]))
    }
  }

export const part1 = (input: string): Coords2D => {
  const locations = build_location_map(input.split("\n"))
  return build_find_loc(locations)("SHOVEL")
}

type Equation = { vars: Map<string, number>; val: Coords2D }

const peq = (eq: Equation) =>
  `${eq.vars.entries().reduce((s, c) => s + " " + c[1] + c[0], "")} = ${eq.val}`

const build_eq_system = (lines: string[]): Equation[] => {
  const eq_system: Equation[] = []

  for (const line of lines) {
    if (DIRECT_LOC.test(line)) {
      const [, key, x, y] = line.match(DIRECT_LOC)!
      eq_system.push({ vars: new Map([[key, 1]]), val: [+x, +y] })
    } else if (DELTA_LOC.test(line)) {
      const [, key, dx, dy, ref] = line.match(DELTA_LOC)!
      eq_system.push({
        vars: new Map([
          [key, 1],
          [ref, -1],
        ]),
        val: [+dx, +dy],
      })
    } else {
      const [, key, a, b] = line.match(BTW_LOC)!
      eq_system.push({
        vars: new Map([
          [key, 2],
          [a, -1],
          [b, -1],
        ]),
        val: [0, 0],
      })
    }
  }

  return eq_system.sort((a, b) => a.vars.size - b.vars.size)
}

const EPS = 1e-9
const simplify = (eq_del: Equation, eq_reduce: Equation, v: string): void => {
  const coefficient = eq_reduce.vars.get(v)
  if (coefficient === undefined) return // not in equation
  const factor = -(coefficient / eq_del.vars.get(v)!)
  for (const [v1, val] of eq_del.vars.entries()) {
    const next_val = (eq_reduce.vars.get(v1) ?? 0) + factor * val
    if (Math.abs(next_val) < EPS) eq_reduce.vars.delete(v1)
    else eq_reduce.vars.set(v1, next_val)
  }
  eq_reduce.vars.delete(v)

  eq_reduce.val = sum_points(eq_reduce.val, scale_point(eq_del.val, factor))
}

const solve_eq_system = (eq_system: Equation[], target: string): Coords2D => {
  const remaining: Equation[] = []

  for (let i = 0; i < eq_system.length; i++) {
    const to_reduce = eq_system[i]
    const non_target_key = to_reduce.vars.keys().find((v) => v !== target)
    if (non_target_key === undefined) {
      remaining.push(to_reduce)
      continue
    }
    for (let j = i + 1; j < eq_system.length; j++) {
      simplify(to_reduce, eq_system[j], non_target_key)
    }
    eq_system.splice(
      i + 1,
      eq_system.length,
      ...eq_system.slice(i + 1).sort((a, b) => a.vars.size - b.vars.size),
    )
  }

  for (const eq of remaining) {
    const coefficient = eq.vars.get(target)
    if (coefficient && coefficient !== 0) {
      return scale_point(eq.val, 1 / coefficient)
    }
  }

  throw new Error("Unable to simplify system of equations")
}

export const part2 = (input: string): Coords2D => {
  const eq_system = build_eq_system(input.split("\n"))
  return solve_eq_system(eq_system, "X")
}
