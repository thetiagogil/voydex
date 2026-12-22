import { EditedMark } from "@/shared/components/fields/edited-mark";
import { SheetSection } from "@/shared/components/overlays/sheet-section";
import { Textarea } from "@/shared/components/ui/textarea";

import { type TeamMemberEditorStepProps } from "@/modules/mainline/features/plays/shared/components/team-member-editor-fields";

/* Notes: whatever you want to remember about it. */
export const TeamMemberEditorNotesStep = ({
  change,
  edited,
  id,
  values,
}: TeamMemberEditorStepProps) => (
  <SheetSection
    title={<EditedMark edited={edited("notes")}>Notes</EditedMark>}
    aside="Optional"
  >
    <Textarea
      id={`${id}-notes`}
      aria-label="Notes"
      maxLength={5000}
      rows={3}
      value={values.notes}
      onChange={(event) => change("notes", event.target.value)}
    />
  </SheetSection>
);
