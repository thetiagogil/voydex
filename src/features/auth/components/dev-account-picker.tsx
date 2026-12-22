"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { logInWithPassword } from "@/features/auth/client/auth-actions";
import type { DevTestAccount } from "@/features/auth/dev-test-account";
import { SelectControl } from "@/shared/components/fields/select-control";
import { FieldDescription } from "@/shared/components/ui/field";

/* Logs in as the account, then goes on as Log in's own form would. */
const logInAs = async (
  router: ReturnType<typeof useRouter>,
  account: DevTestAccount,
  next: string,
) => {
  const formData = new FormData();

  formData.set("email", account.email);
  formData.set("password", account.password);
  formData.set("next", next);
  router.push(await logInWithPassword(formData));
};

/*
 * Local development only: log in as one of the seeded test accounts from a
 * plain select under Log in's card, apart from its form, so the form looks
 * as it does to everyone else. A pick logs straight in, and
 * `/login?as=<account>` (the part of its email before the @) logs in as it
 * on opening. Log in renders it only while the dev server talks to the
 * local stack.
 */
export const DevAccountPicker = ({
  accounts,
  next,
}: {
  accounts: DevTestAccount[];
  /* Where Log in goes on to, as its own form would. */
  next: string;
}) => {
  const router = useRouter();
  const asKey = useSearchParams().get("as");

  /* `/login?as=<account>` logs in as it once, on opening. */
  useEffect(() => {
    const account = accounts.find((candidate) => candidate.key === asKey);

    if (account) void logInAs(router, account, next);
  }, [accounts, asKey, next, router]);

  return (
    <div className="flex flex-col gap-2">
      <SelectControl
        ariaLabel="Log in as a test account"
        className="w-full"
        placeholder="Log in as a test account"
        options={accounts.map((account) => ({
          description: account.description,
          label: account.label,
          value: account.key,
        }))}
        onValueChange={(key) => {
          const account = accounts.find((candidate) => candidate.key === key);

          if (account) void logInAs(router, account, next);
        }}
      />
      <FieldDescription className="text-center">
        Local development only. Every test account uses the password 123456.
      </FieldDescription>
    </div>
  );
};
