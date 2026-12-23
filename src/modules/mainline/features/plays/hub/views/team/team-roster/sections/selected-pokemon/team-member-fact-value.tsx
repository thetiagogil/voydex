import { getItemImageUrl } from "@/modules/reference/features/items/data/item-images";
import { ItemIcon } from "@/shared/components/labels/item-icon";
import { ExplanatoryTip } from "@/shared/components/tips/explanatory-tip";
import { TipNamed } from "@/shared/components/tips/tip-parts";
import { cn } from "@/shared/utils/cn";

import type { TeamMemberFact } from "./team-member-model";

/*
 * A fact's value: its item's picture, then its words, which open what an
 * ability or a held item does. `oneLine` cuts long words, for a short row.
 */
export const TeamMemberFactValue = ({
  fact,
  oneLine = false,
}: {
  fact: TeamMemberFact;
  oneLine?: boolean;
}) => {
  const icon = fact.item ? (
    <ItemIcon
      kind={fact.item.kind}
      name={fact.value}
      src={getItemImageUrl(fact.item.slug)}
    />
  ) : null;
  const explains = fact.detail ?? fact.info;

  return (
    <>
      {icon}
      <span className={cn("min-w-0", oneLine && "truncate")}>
        {explains ? (
          <ExplanatoryTip
            content={
              <TipNamed
                leading={icon ?? undefined}
                name={fact.value}
                sub={fact.label}
              >
                {explains}
              </TipNamed>
            }
          >
            {fact.value}
          </ExplanatoryTip>
        ) : (
          fact.value
        )}
      </span>
    </>
  );
};
