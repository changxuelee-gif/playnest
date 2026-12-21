export type ActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fields?: Record<string, string>;
};

export const emptyState: ActionState = {};

export function fieldErrors(errors: Record<string, string | undefined>): ActionState {
  return { error: "请检查表单中标红的字段", fields: errors as Record<string, string> };
}
