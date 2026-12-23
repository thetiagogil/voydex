import { appRoutes } from "@/config/routes";
import { modules } from "@/config/modules";
import { SystemState } from "@/features/system/components/system-state";
import {
  getNotFoundDescription,
  type NotFoundPokemon,
} from "@/features/system/utils/not-found-copy";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { ButtonLink } from "@/shared/components/actions/button-link";

type PublicNotFoundPageProps = {
  /* The Pokémon that looked for the page, when the route passes its art. */
  pokemon?: NotFoundPokemon;
};

/* v3's not found: one Pokémon on grass, one sentence, home and the Codex. */
export const PublicNotFoundPage = ({ pokemon }: PublicNotFoundPageProps) => {
  return (
    <SystemState
      art={pokemon ? { name: pokemon.name, url: pokemon.artUrl } : null}
      band
      eyebrow="404"
      title="This page wandered off"
      description={getNotFoundDescription(
        pokemon,
        "The link might be old, or the page moved.",
      )}
      actions={
        <>
          <ButtonLink href={appRoutes.home}>
            <AppIcon icon={appIcons.actions.home} inline="start" />
            Back home
          </ButtonLink>
          <ButtonLink href={modules.codex.defaultHref} variant="secondary">
            <AppIcon icon={appIcons.actions.browseCodex} inline="start" />
            Browse the Codex
          </ButtonLink>
        </>
      }
    />
  );
};
