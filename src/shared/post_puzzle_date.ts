export function getPostPuzzleDate(puzzleDate: unknown): string | undefined {
  if (puzzleDate === undefined) {
    return undefined;
  }

  if (
    typeof puzzleDate !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(puzzleDate)
  ) {
    console.error('The current post has an invalid puzzleDate:', puzzleDate);
    return undefined;
  }

  const parsedDate = new Date(`${puzzleDate}T00:00:00.000Z`);
  if (
    !Number.isFinite(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== puzzleDate
  ) {
    console.error('The current post has an invalid puzzleDate:', puzzleDate);
    return undefined;
  }

  return puzzleDate;
}
