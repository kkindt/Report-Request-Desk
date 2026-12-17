import type { ButtonHTMLAttributes } from 'react';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'aria-pressed'> {
  on: boolean;
  label: string;
}

/**
 * An on/off switch drawn as a track and thumb: a button with aria-pressed.
 * The label stays the same in both states so its meaning never flips.
 */
export function ToggleSwitch({ on, label, ...rest }: Props) {
  return (
    <button type="button" className="app-switch" aria-pressed={on} {...rest}>
      <span className="app-switch__track" aria-hidden="true">
        <span className="app-switch__thumb" />
      </span>
      {label}
    </button>
  );
}
