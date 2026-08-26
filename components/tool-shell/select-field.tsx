"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldRow } from "./field-row";

type Option<Value extends string> = {
  readonly value: Value;
  readonly label: string;
};

type SelectFieldProps<Value extends string> = {
  label: string;
  value: Value;
  options: readonly Option<Value>[];
  placeholder?: string;
  onChange: (v: Value) => void;
};

export function SelectField<Value extends string>({
  label,
  value,
  options,
  placeholder,
  onChange,
}: SelectFieldProps<Value>) {
  return (
    <FieldRow label={label}>
      <Select
        value={value}
        onValueChange={(nextValue) => {
          if (nextValue !== null) onChange(nextValue as Value);
        }}
      >
        <SelectTrigger
          className="!bg-muted !border-transparent !h-[30px] !w-full !rounded-[6px] !px-3.5 !py-0 !text-[11px] !font-medium !text-foreground !leading-[1.1] shadow-none"
          data-slot="select-trigger"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value} className="text-[11px]">
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldRow>
  );
}
