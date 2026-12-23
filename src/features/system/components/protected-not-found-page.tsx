import { ButtonLink } from "@/shared/components/actions/button-link";
import { appRoutes } from "@/config/routes";
import { modules } from "@/config/modules";
import {
  getNotFoundDescription,
  type NotFoundPokemon,
} from "@/features/system/utils/not-found-copy";
import { SystemState } from "@/features/system/components/system-state";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";

type ProtectedNotFoundPageProps = {
  /* The Pokémon that looked for the page, when the route passes its art. */
  pokemon?: NotFoundPokemon;
};

/* Not found inside the app: home is the section you were last in. */
export const ProtectedNotFoundPage = ({
  pokemon,
}: ProtectedNotFoundPageProps) => {
  return (
    <SystemState
      art={pokemon ? { name: pokemon.name, url: pokemon.artUrl } : null}
      band
      eyebrow="404"
      title="This page wandered off"
      description={getNotFoundDescription(
        pokemon,
        "The link might be old, the page moved, or it belongs to another account.",
      )}
      actions={
        <>
          <ButtonLink href={appRoutes.mainline}>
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
