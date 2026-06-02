import React from 'react';

/**
 * Reusable Button component
 * Variants: primary (gold), secondary, danger, ghost
 * Sizes: default, large
 */
function Button({
  children,
  variant = 'primary',
  size = 'default',
  fullWidth = false,
  disabled = false,
  onClick,
  className = '',
  id,
  ...props
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size === 'large' ? 'btn-large' : '',
    fullWidth ? 'btn-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      id={id}
      className={classes}
      onClick={onClick}
      disabled={disabled}
      style={disabled ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
