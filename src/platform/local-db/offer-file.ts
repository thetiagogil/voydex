/* Hands the browser a file to save, the way a download link does. */
export const offerFile = (bytes: Uint8Array, fileName: string) => {
  const url = URL.createObjectURL(
    new Blob([bytes as BlobPart], { type: "application/gzip" }),
  );
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
  /* Safari reads the file after the click returns; let it finish first. */
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
};
