export type ActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fields?: Record<string, string>;
  /** 校验失败时回传已填内容，避免用户重填 */
  values?: Record<string, string>;
};

export const emptyState: ActionState = {};

export function fieldErrors(errors: Record<string, string | undefined>): ActionState {
  return { error: "请检查表单中标红的字段", fields: errors as Record<string, string> };
}
