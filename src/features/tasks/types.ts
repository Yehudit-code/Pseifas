export type TaskItem = {
  id: string;
  title: string;
  is_completed: boolean;
  created_at: string;
};

export type ActionState = {
  error?: string;
  message?: string;
};
