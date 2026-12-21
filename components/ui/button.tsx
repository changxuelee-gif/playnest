import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline" | "success";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-white hover:bg-brand-soft shadow-[0_6px_20px_-8px_rgba(124,92,252,0.9)] border border-transparent",
  secondary: "bg-raised text-ink hover:bg-[#243054] border border-hair",
  ghost: "bg-transparent text-muted hover:text-ink hover:bg-white/5 border border-transparent",
  outline: "bg-transparent text-ink border border-hair hover:border-brand hover:text-white",
  danger: "bg-danger/15 text-danger border border-danger/40 hover:bg-danger/25",
  success: "bg-ok/15 text-ok border border-ok/40 hover:bg-ok/25",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-[15px] gap-2",
};

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(
    "inline-flex items-center justify-center rounded-[10px] font-medium transition-[background-color,border-color,color,transform] duration-150",
    "disabled:cursor-not-allowed disabled:opacity-55",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-soft",
    variants[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function SubmitButton({
  pending,
  children,
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps & { pending?: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={buttonClass(variant, size, className)}
      {...props}
    >
      {children}
    </button>
  );
}
