import React from 'react';

interface MaterialIconProps {
  name: string;
  className?: string;
  filled?: boolean;
  ariaHidden?: boolean;
}

export const MaterialIcon: React.FC<MaterialIconProps> = ({
  name,
  className = 'text-[20px]',
  filled = false,
  ariaHidden = true,
}) => {
  return (
    <span
      className={`material-symbols-outlined ${filled ? 'material-symbols-filled' : ''} ${className}`}
      aria-hidden={ariaHidden}
    >
      {name}
    </span>
  );
};
