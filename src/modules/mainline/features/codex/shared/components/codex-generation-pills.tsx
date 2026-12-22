import {
  SegmentedControl,
  type SegmentedControlOption,
} from "@/shared/components/choices/segmented-control";
import { cn } from "@/shared/utils/cn";

type CodexGenerationPillsProps<TValue extends string> = {
  className?: string;
  /* Not needed when every option is a link. */
  onValueChange?: (value: TValue) => void;
  options: readonly SegmentedControlOption<TValue>[];
  /* `strong` where the pills pick the generation a page is read at. */
  selectedTone?: "soft" | "strong";
  value: TValue | null;
};

/*
 * v3 `.gens`: the labelled generation pills of a Pokémon's entry, which pick
 * the generation it is read at, a scope, so the pick is strong (the
 * Pokémon list filters by generation from its toolbar's menu instead). From
 * 768px only: a phone picks the generation from a menu, since nine pills
 * don't fit its width and a row that scrolls sideways hides most of them.
 */
export const CodexGenerationPills = <TValue extends string>({
  className,
  onValueChange,
  options,
  selectedTone,
  value,
}: CodexGenerationPillsProps<TValue>) => {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span aria-hidden className="copy-label text-ink-3 shrink-0">
        Generation
      </span>
      <SegmentedControl
        ariaLabel="Generation"
        className="max-w-none shrink-0 flex-nowrap"
        evenWidth
        size="sm"
        onValueChange={onValueChange}
        options={options}
        selectedTone={selectedTone}
        value={value}
      />
    </div>
  );
};
