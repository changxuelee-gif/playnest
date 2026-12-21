"use client";

import { buttonClass, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { useActionForm } from "@/lib/forms/use-action-form";
import type { ActionState } from "@/lib/actions/types";

export function FormButton({
  action,
  name,
  value,
  fields,
  children,
  variant = "secondary",
  size = "sm",
  confirm,
  className,
  ariaLabel,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  name?: string;
  value?: string;
  fields?: Record<string, string>;
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  confirm?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const { state, pending, onSubmit: submitHandler } = useActionForm(action);

  return (
    <form
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) {
          event.preventDefault();
          return;
        }
        submitHandler(event);
      }}
      className="inline-flex flex-wrap items-center gap-1.5"
    >
      {Object.entries(fields ?? {}).map(([key, fieldValue]) => (
        <input key={key} type="hidden" name={key} value={fieldValue} />
      ))}
      <button
        type="submit"
        name={name}
        value={value}
        disabled={pending}
        aria-label={ariaLabel}
        className={buttonClass(variant, size, className)}
      >
        {pending ? "处理中…" : children}
      </button>
      {state.error ? (
        <span role="alert" className="text-[11px] text-danger">
          {state.error}
        </span>
      ) : null}
      {state.ok && state.message ? (
        <span role="status" className="text-[11px] text-ok">
          {state.message}
        </span>
      ) : null}
    </form>
  );
}
