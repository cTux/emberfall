// Allocation version 3 introduces fixed four-column coordinates independent of v2 slots.
export function redesignNodeId(classId: string, column: number, row: number) {
  return `v3:${classId}:${column}:${row}`;
}
