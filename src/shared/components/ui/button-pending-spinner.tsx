"use client";

import { Spinner } from "@/shared/components/ui/spinner";
import { useLateFlag } from "@/shared/hooks/use-late-flag";

/*
 * The spinner of a `pending` Button, shown only once the wait passes 200ms,
 * so a quick save never flashes it. Its own client part, so `button.tsx`
 * (and `buttonVariants`) stay usable from the server.
 */
export const ButtonPendingSpinner = () =>
  useLateFlag(true) ? <Spinner data-icon="inline-start" aria-hidden /> : null;
