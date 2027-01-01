import React, { useState } from "react";

const Button = ({
  defaultOn = false,
  onChange,
  disabled = false,
}) => {
  const [isOn, setIsOn] = useState(defaultOn);

  const handleToggle = () => {
    if (disabled) return;

    const nextValue = !isOn;

    setIsOn(nextValue);

    if (onChange) {
      onChange(nextValue);
    }
  };

  return (
    <button data-manage
      type="button"
      onClick={handleToggle}
      disabled={disabled}
      className={`
        relative
        inline-flex
        h-8
        w-16
        items-center
        rounded-full
        transition-colors
        duration-300
        ease-in-out
        focus:outline-none
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${
          isOn
            ? "bg-green-500"
            : "bg-black"
        }
      `}
    >
      <span
        className={`
          inline-block
          h-6
          w-6
          transform
          rounded-full
          bg-white
          shadow-md
          transition-transform
          duration-300
          ease-in-out
          ${
            isOn
              ? "translate-x-9"
              : "translate-x-1"
          }
        `}
      />
    </button>
  );
};

export default Button;