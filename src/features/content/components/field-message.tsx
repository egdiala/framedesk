import { FieldError } from "@/components/ui/field";

/**
 * A field's error line. The slot keeps its height when empty, so an error appearing doesn't
 * push the fields below it down.
 */
export function FieldMessage({ id, error }: { id: string; error: string | undefined }) {
  return (
    <div className="min-h-4">
      <FieldError id={id} className="text-xs leading-4">
        {error}
      </FieldError>
    </div>
  );
}
