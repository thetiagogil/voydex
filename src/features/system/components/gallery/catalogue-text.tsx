/* The catalogue's words, with what it writes as `code` in ink. */
export const CatalogueText = ({ text }: { text: string }) =>
  text.split("`").map((part, index) =>
    index % 2 ? (
      <span key={index} className="text-ink font-extrabold">
        {part}
      </span>
    ) : (
      part
    ),
  );
