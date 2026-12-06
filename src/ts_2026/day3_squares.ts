export const part1 = (input: string): number => {
  const forest = input.split("\n").map((row) => row.split(""));
  return forest.reduce((row_sum, row, row_index): number => {
    const trees_in_row = row.map((_, i) => i).filter((idx) => row[idx] === "#");
    let squares = 0;
    for (let i = 0; i < trees_in_row.length; i++) {
      for (let j = i + 1; j < trees_in_row.length; j++) {
        const delta = trees_in_row[j] - trees_in_row[i];
        if (row_index + delta >= forest.length) {
          continue;
        }
        if (
          forest[row_index + delta][trees_in_row[i]] === "#" &&
          forest[row_index + delta][trees_in_row[j]] === "#"
        ) {
          squares++;
        }
      }
    }
    return row_sum + squares;
  }, 0);
};

export const part2 = (input: string): number => {
  const forest = input.split("\n").map((row) => row.split(""));
  const trees: [number, number][] = [];
  let squares = 0;
  forest.forEach((row, row_index) => {
    row.forEach((token, tree_index) => {
      if (token !== "#") return;
      for (const [tree_row, tree_col] of trees) {
        const d_row = row_index - tree_row;
        const d_col = tree_index - tree_col;
        if (d_col <= 0) continue;
        const corners_exist = [
          [row_index + d_col, tree_index - d_row],
          [tree_row + d_col, tree_col - d_row],
        ].every(([row, col]) => {
          return row < forest.length && col >= 0 && forest[row][col] === "#";
        });
        if (corners_exist) {
          squares++;
        }
      }
      trees.push([row_index, tree_index]);
    });
  });
  return squares;
};
