"use client";

// Ticks or unticks every box in the same form.
export function SelectAll() {
  return (
    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        onChange={(event) => {
          const { checked, form } = event.currentTarget;
          form
            ?.querySelectorAll<HTMLInputElement>('input[name="id"]')
            .forEach((box) => (box.checked = checked));
        }}
      />
      Select all
    </label>
  );
}
