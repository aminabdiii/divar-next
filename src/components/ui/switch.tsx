'use client';

import { cn } from '@/lib/utils/cn';

type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  id?: string;
  className?: string;
};

export function Switch({ checked, onChange, label, disabled, id, className }: SwitchProps) {
  return (
    <label className={cn('switch', disabled && 'switch--disabled', className)}>
      <input
        id={id}
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="slider round" aria-hidden="true" />
    </label>
  );
}
