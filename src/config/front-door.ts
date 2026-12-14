/*
 * The front page is always there: `/` shows it to every device, one new
 * here or one that has used the app for months, and the V in every bar
 * leads to it. The app is under `/app`. Two things the front page says to a
 * device it knows are noted by the app, because the front page opens
 * neither the device's data nor the account: whether there is a Play here
 * (its button reads Continue, not Start a Play) and whether this browser
 * is logged in (its bar offers the app, not Log in).
 */
const hasPlaysKey = "voydex-has-plays";
const signedInKey = "voydex-signed-in";

const writeNote = (key: string, on: boolean) => {
  try {
    if (on) window.localStorage.setItem(key, "1");
    else window.localStorage.removeItem(key);
  } catch {
    /* Storage refused: the front page speaks as to a new device. */
  }
};

const readNote = (key: string) => {
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
};

/* Notes whether this device holds a Play; the app does, after every save. */
export const rememberHasPlays = (hasPlays: boolean) =>
  writeNote(hasPlaysKey, hasPlays);

/* Whether this device held a Play when the app last looked. */
export const readHasPlays = () => readNote(hasPlaysKey);

/* Notes whether this browser is logged in: on Log in, Log out and in the app. */
export const rememberSignedIn = (signedIn: boolean) =>
  writeNote(signedInKey, signedIn);

/* Whether this browser was logged in when the app last looked. */
export const readSignedIn = () => readNote(signedInKey);
