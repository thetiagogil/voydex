/*
 * For an `<img>`'s `onLoad`. During a page change React holds the page back
 * for each picture that isn't in yet (even one on the device, for the moment
 * it takes to decode) and shows the loading state for at least 300ms
 * instead. It leaves a picture that handles its own load alone, so every
 * picture carries this: the page shows at once and its pictures fill in.
 */
export const showBeforeLoaded = () => undefined;
