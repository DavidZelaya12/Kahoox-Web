import type { ButtonHTMLAttributes } from 'react'
import {
  buttonStyles,
  type ButtonSize,
  type ButtonStyleOptions,
  type ButtonVariant,
} from './buttonStyles'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyleOptions

export function Button({
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  justify = 'center',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({
        variant,
        size,
        fullWidth,
        justify,
        className,
      })}
      {...props}
    />
  )
}

export type { ButtonSize, ButtonVariant }
