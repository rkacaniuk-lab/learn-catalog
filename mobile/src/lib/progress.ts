export const states = ['Не почато', 'У процесі', 'Завершено'] as const;
export type Status = typeof states[number];
export type Progress = Partial<Record<number, Status>>;

export function getStatus(data: Progress, id: number): Status {
  return data[id] ?? states[0];
}
