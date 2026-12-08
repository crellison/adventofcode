import { arr_eq } from "./comparisons"
import { calculate_coords, diff_points, transforms2D, type Coords2D } from "./geometry"

type ConnectionMap = Map<string, Set<string>>

const build_map = (input: string): ConnectionMap => {
  const map = new Map<string, Set<string>>()

  for (const line of input.split("\n")) {
    const [base, ...conns] = [...line.matchAll(/\d+/g)].map((m) => m[0])
    if (!map.has(base)) map.set(base, new Set())
    for (const connection of conns) {
      if (!map.has(connection)) map.set(connection, new Set())
      map.get(connection)?.add(base)
      map.get(base)?.add(connection)
    }
  }

  return map
}

export const part1 = (input: string): string => {
  const map = build_map(input)
  const seen = new Set<string>()
  const next = map
    .keys()
    .filter((key) => map.get(key)!.size < 4)
    .toArray()
  let last = ""
  for (let i = 0; i < next.length; i++) {
    if (seen.has(next[i])) continue
    seen.add(next[i])
    next.push(...[...map.get(next[i])!].filter((id) => !seen.has(id)))
    last = next[i]
  }

  return last
}

type CoordMap = Map<string, [number, number]>

const build_coord_map = (map: ConnectionMap): CoordMap => {
  const corner = map
    .keys()
    .filter((entry) => map.get(entry)!.size === 2)
    .next().value!
  const coord_map = new Map<string, [number, number]>()
  coord_map.set(corner, [0, 0])
  const [left, right] = map.get(corner)!
  coord_map.set(left, [0, 1])
  coord_map.set(right, [1, 0])
  const next = [...map.get(left)!, ...map.get(right)!]
  for (let i = 0; i < next.length; i++) {
    if (coord_map.has(next[i])) continue

    const neighbors = [...map.get(next[i])!]
    // only one neighbor in map => max largest # and other coord
    // else max of existing entries
    const neighbors_in_map = neighbors.filter((id) => coord_map.has(id))
    if (neighbors_in_map.length === 1) {
      const coord = coord_map.get(neighbors_in_map[0])!
      coord_map.set(
        next[i],
        coord[0] > coord[1] ? [coord[0] + 1, coord[1]] : [coord[0], coord[1] + 1],
      )
    } else {
      coord_map.set(
        next[i],
        neighbors_in_map.reduce(
          (loc, curr) => {
            const curr_loc = coord_map.get(curr)!
            return [Math.max(loc[0], curr_loc[0]), Math.max(loc[1], curr_loc[1])]
          },
          [0, 0],
        ),
      )
    }

    next.push(...neighbors.filter((id) => !coord_map.has(id)))
  }

  return coord_map
}

type TransformTarget = {
  target: Coords2D
  anchor_delta: Coords2D
}

const p2_goals = {
  one: [47, 30] as Coords2D,
  two: [29, 59] as Coords2D,
  three: [56, 35] as Coords2D,
  final: "2026",
  // test values
  // one: [11, 20] as Coords2D,
  // two: [10, 22] as Coords2D,
  // three: [12, 20] as Coords2D,
  // final: '7'
}

export const part2 = (input: string): Coords2D => {
  const coord_map = build_coord_map(build_map(input))

  const anchor = coord_map.get("1")!
  const translation: Coords2D = diff_points(anchor, p2_goals.one)

  const two: TransformTarget = {
    target: p2_goals.two,
    anchor_delta: diff_points(coord_map.get("2")!, anchor),
  }
  const three: TransformTarget = {
    target: p2_goals.three,
    anchor_delta: diff_points(coord_map.get("3")!, anchor),
  }

  for (const transform of transforms2D) {
    const coords_args = {
      translation,
      transform,
      anchor,
    }
    if (
      [two, three].every(({ target, anchor_delta }) =>
        arr_eq(
          target,
          calculate_coords({
            anchor_delta,
            ...coords_args,
          }),
        ),
      )
    ) {
      return calculate_coords({
        anchor_delta: diff_points(coord_map.get(p2_goals.final)!, anchor),
        ...coords_args,
      })
    }
  }

  throw new Error("Could not find valid transformation")
}
