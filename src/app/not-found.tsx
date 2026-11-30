import { notFoundPokemon } from "@/modules/reference/public-art";

import { NotFoundFrame } from "./not-found-frame";

export default function NotFound() {
  return <NotFoundFrame pokemon={notFoundPokemon} />;
}
