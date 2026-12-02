export function sortTasks<T extends { is_completed: boolean; created_at: string }>(
  tasks: readonly T[],
): T[] {
  return [...tasks].sort((a, b) => {
    if (a.is_completed !== b.is_completed) {
      return a.is_completed ? 1 : -1;
    }
    return a.created_at.localeCompare(b.created_at);
  });
}
