/* "1 moment", "3 moments": a count and its noun, one or many. */
export const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;
