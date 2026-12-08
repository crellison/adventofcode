export type Coords2D = [number, number]

export const diff_points = (a: Coords2D, b: Coords2D): Coords2D => [b[0] - a[0], b[1] - a[1]]
export const sum_points = (a: Coords2D, b: Coords2D): Coords2D => [a[0] + b[0], a[1] + b[1]]
export const scale_point = (a: Coords2D, factor: number): Coords2D => [a[0] * factor, a[1] * factor]
export const middle_point = (a: Coords2D, b: Coords2D): Coords2D => {
  const [dx, dy] = diff_points(a, b)
  return [a[0] + dx / 2, a[1] + dy / 2]
}

export type Transform2D = [Coords2D, Coords2D]

export const transform_point = (p: Coords2D, t: Transform2D): Coords2D => [
  p[0] * t[0][0] + p[1] * t[1][0],
  p[0] * t[0][1] + p[1] * t[1][1],
]

export const calculate_coords = ({
  anchor,
  anchor_delta,
  translation,
  transform,
}: {
  anchor: Coords2D
  anchor_delta: Coords2D
  translation: Coords2D
  transform: Transform2D
}): Coords2D => {
  const [dx_t, dy_t] = transform_point(anchor_delta, transform)
  return [anchor[0] + translation[0] + dx_t, anchor[1] + translation[1] + dy_t]
}

export const transforms2D: Transform2D[] = [-1, 1].flatMap((dx) =>
  [-1, 1].flatMap((dy) => {
    return [
      [
        [dx, 0],
        [0, dy],
      ],
      [
        [0, dy],
        [dx, 0],
      ],
    ] as Transform2D[]
  }),
)
