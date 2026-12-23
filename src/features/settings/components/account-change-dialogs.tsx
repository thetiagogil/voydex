"use client";

import { AccountFormDialog } from "@/features/settings/components/account-form-dialog";
import {
  changeEmailAction,
  changePasswordAction,
  deleteAccountAction,
} from "@/features/settings/client/account-changes";
import { useAuthSession } from "@/platform/local-db/account-session";
import { PasswordInput } from "@/shared/components/fields/password-input";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";

/* Change email: the new address, confirmed by a link Supabase sends. */
export const ChangeEmailDialog = () => (
  <AccountFormDialog
    action={changeEmailAction}
    title="Change your email"
    description="We'll send a link to confirm it. Your email changes once you open it."
    triggerLabel="Change email"
    submitLabel="Send the link"
    field={(error) => (
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="new-email">New email</FieldLabel>
        <Input
          id="new-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "new-email-error" : undefined}
          required
        />
        {error ? <FieldError id="new-email-error">{error}</FieldError> : null}
      </Field>
    )}
  />
);

/* Change password, for the account you're signed in to. */
export const ChangePasswordDialog = () => (
  <AccountFormDialog
    action={changePasswordAction}
    title="Change your password"
    description="You'll stay logged in on this device."
    triggerLabel="Change password"
    submitLabel="Save password"
    field={(error) => (
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="new-password">New password</FieldLabel>
        <PasswordInput
          id="new-password"
          name="password"
          autoComplete="new-password"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "new-password-error" : "new-password-hint"}
          required
          minLength={6}
          maxLength={72}
        />
        {error ? (
          <FieldError id="new-password-error">{error}</FieldError>
        ) : (
          <FieldDescription id="new-password-hint">
            At least 6 characters
          </FieldDescription>
        )}
      </Field>
    )}
  />
);

/*
 * Delete account: says everything that goes and how to keep a copy, and
 * asks for your password. Then you are logged out and `onDeleted` leads out
 * of the app.
 */
export const DeleteAccountDialog = ({
  onDeleted,
}: {
  onDeleted: () => Promise<void>;
}) => {
  const email = useAuthSession()?.email;

  return (
    <AccountFormDialog
      tone="danger"
      action={async (previousState, formData) => {
        const result = await deleteAccountAction(previousState, formData);

        if (result.status === "success") await onDeleted();

        return result;
      }}
      title="Delete your account?"
      description="This can't be undone."
      triggerLabel="Delete account"
      cancelLabel="Keep it"
      submitLabel="Delete account"
      field={(error) => (
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor="delete-account-password">
            Your password
          </FieldLabel>
          <PasswordInput
            id="delete-account-password"
            name="password"
            autoComplete="current-password"
            aria-invalid={error ? true : undefined}
            aria-describedby={
              error ? "delete-account-password-error" : undefined
            }
            required
          />
          {error ? (
            <FieldError id="delete-account-password-error">{error}</FieldError>
          ) : null}
        </Field>
      )}
    >
      <div className="text-ink-2 copy-body flex flex-col gap-3">
        <p>What goes, online and on this device:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li className="wrap-anywhere">
            Your login{email ? `, ${email}` : null}
          </li>
          <li>Your Plays, Plans, tags, rules, favourites and settings</li>
          <li>All of your account&apos;s backups</li>
        </ul>
        <p>
          Want to keep your Plays? Export them first, then import the file
          without an account. Another device you&apos;re logged in on keeps its
          own copy.
        </p>
      </div>
    </AccountFormDialog>
  );
};
