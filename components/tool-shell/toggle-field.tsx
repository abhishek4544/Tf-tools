"use client";

import { FieldRow } from "./field-row";
import { useTick } from "@/lib/use-tick";

type ToggleFieldProps = {
  label: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  tick?: boolean;
};

export function ToggleField({
  label,
  checked,
  onCheckedChange,
  tick = true,
}: ToggleFieldProps) {
  const playTick = useTick(tick);
  return (
    <FieldRow label={label}>
      <div className="flex justify-end">
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => {
            playTick();
            onCheckedChange(!checked);
          }}
          className={`relative h-[17px] w-[31px] rounded-full transition-colors ${
            checked ? "bg-foreground" : "bg-[#d1d1d6]"
          }`}
        >
          <span
            className={`absolute top-[1.7px] w-[13.8px] h-[13.8px] rounded-full bg-white shadow-[0_1px_1px_rgba(29,41,61,0.04)] transition-all ${
              checked ? "left-[15.5px]" : "left-[1.7px]"
            }`}
          />
        </button>
      </div>
    </FieldRow>
  );
}
