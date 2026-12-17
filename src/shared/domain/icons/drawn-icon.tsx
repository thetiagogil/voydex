import { forwardRef, useId, type ReactNode } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";

/*
 * Voydex's own icons: solid shapes in the current colour, drawn on the
 * 24px grid (move kinds on a wider 26 by 20 one). A shape's details (the
 * letters on the Lv plate, a window, a door) are cut out of it, so whatever
 * is behind shows through, on any background. They take the same props as
 * the library icons, so `AppIcon` draws both. A stroke width changes
 * nothing: their lines are part of the drawing.
 */
export const drawnIcon = (
  name: string,
  viewBox: string,
  body: ReactNode,
  cuts: ReactNode,
): LucideIcon => {
  const Icon: LucideIcon = forwardRef<SVGSVGElement, LucideProps>(
    ({ children, color = "currentColor", size = 24, ...props }, ref) => {
      const maskId = `${name}-${useId()}`;
      const [, , width, height] = viewBox.split(" ").map(Number);
      const wide = width !== height;

      return (
        <svg
          ref={ref}
          xmlns="http://www.w3.org/2000/svg"
          width={wide ? undefined : size}
          height={size}
          viewBox={viewBox}
          data-drawn-icon={name}
          {...props}
        >
          {cuts ? (
            <mask id={maskId} maskUnits="userSpaceOnUse">
              <rect
                x={-2}
                y={-2}
                width={width + 4}
                height={height + 4}
                fill="white"
              />
              <g
                fill="black"
                stroke="black"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {cuts}
              </g>
            </mask>
          ) : null}
          <g
            fill={color}
            stroke={color}
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            mask={cuts ? `url(#${maskId})` : undefined}
          >
            {body}
          </g>
          {children}
        </svg>
      );
    },
  );

  Icon.displayName = name;

  return Icon;
};
