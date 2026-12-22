import { cn } from "@/shared/utils/cn";
import { LogoMark } from "@/shared/components/labels/logo-mark";

type LogoProps = {
  className?: string;
  markClassName?: string;
  showText?: boolean;
  textClassName?: string;
};

export const Logo = ({
  className,
  markClassName,
  showText = true,
  textClassName,
}: LogoProps) => {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark className={cn("size-8 shrink-0", markClassName)} />
      {showText ? (
        <span
          className={cn(
            "font-display text-ink text-20 leading-none font-semibold",
            textClassName,
          )}
        >
          Voydex
        </span>
      ) : null}
    </span>
  );
};
