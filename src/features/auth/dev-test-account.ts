/* One of the local test accounts Log in's select logs in as, with what it is there to test. */
export type DevTestAccount = {
  description: string;
  email: string;
  /* Short name for links and scripts, the part of the email before the @. */
  key: string;
  label: string;
  password: string;
  /* Starts with nothing saved: no backup, so Log in asks for a trainer. */
  startsEmpty?: boolean;
};
