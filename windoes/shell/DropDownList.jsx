import { useLayoutEffect, useRef, useState } from 'react';

// The Windows 98 drop-down list: a combo whose field shows the chosen option
// and cannot be typed in. A click on the field or the drop button opens the
// list under it; a click on an option chooses it. With the list closed, Up
// and Down choose the option before or after; Alt+Down and F4 open the list.
// With it open, Up and Down move the highlight, Enter chooses the highlighted
// option, and Escape or leaving the control closes the list unchanged.

/**
 * @param {object} props
 * @param {string} props.id - Id of the field; the list is `<id>-list`.
 * @param {{ id: string, name: string }[]} props.options - Options in order.
 * @param {string} props.value - The id of the chosen option.
 * @param {(id: string) => void} props.onChange - Choose an option.
 * @param {string} props.labelledBy - Id of the control's label.
 * @param {boolean} [props.disabled] - Grey the control.
 * @param {string} [props.className] - Extra class on the combo.
 */
export default function DropDownList({
  id,
  options,
  value,
  onChange,
  labelledBy,
  disabled = false,
  className = '',
}) {
  // The highlighted option's index while the list is open, else null.
  const [highlight, setHighlight] = useState(null);
  // The list opens upward when the dialog has no room for it below the combo.
  const [up, setUp] = useState(false);
  const listRef = useRef(null);
  const open = highlight !== null && !disabled;
  const index = options.findIndex((option) => option.id === value);
  const listId = `${id}-list`;

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!open || !list) {
      setUp(false);
      return;
    }
    const clip = list.closest('.dialog-content')?.getBoundingClientRect();
    const bottom = Math.min(clip?.bottom ?? window.innerHeight, window.innerHeight);
    if (list.getBoundingClientRect().bottom > bottom) setUp(true);
  }, [open]);

  function choose(optionIndex) {
    setHighlight(null);
    const option = options[optionIndex];
    if (option && option.id !== value) onChange(option.id);
  }

  function toggle() {
    if (!disabled) setHighlight(open ? null : index);
  }

  function onKeyDown(event) {
    if (disabled) return;
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if ((event.key === 'ArrowDown' && event.altKey) || event.key === 'F4') {
      event.preventDefault();
      toggle();
    } else if (step) {
      event.preventDefault();
      const next = Math.max(0, Math.min((open ? highlight : index) + step, options.length - 1));
      if (open) setHighlight(next);
      else choose(next);
    } else if (open && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      event.stopPropagation();
      choose(highlight);
    } else if (open && event.key === 'Escape') {
      // Escape closes the list, not the dialog round it.
      event.preventDefault();
      event.stopPropagation();
      setHighlight(null);
    }
  }

  return (
    <div
      className={['combo', 'drop-down-list', className].filter(Boolean).join(' ')}
      aria-disabled={disabled || undefined}
    >
      <div
        id={id}
        className="combo-field"
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={labelledBy}
        aria-disabled={disabled || undefined}
        aria-expanded={open}
        aria-controls={listId}
        onMouseDown={(event) => {
          // Focus the field, then open or close the list on the click.
          if (disabled) event.preventDefault();
        }}
        onClick={toggle}
        onKeyDown={onKeyDown}
        onBlur={() => setHighlight(null)}
      >
        {options[index]?.name}
      </div>
      <button
        type="button"
        className="combo-drop"
        tabIndex={-1}
        aria-hidden={true}
        aria-expanded={open}
        disabled={disabled}
        onMouseDown={(event) => {
          // Keep focus on the field.
          event.preventDefault();
          event.currentTarget.previousElementSibling?.focus();
        }}
        onClick={toggle}
      />
      {open && (
        <ul
          ref={listRef}
          className={up ? 'drop-down-options drop-up' : 'drop-down-options'}
          id={listId}
          role="listbox"
          aria-labelledby={labelledBy}
        >
          {options.map((option, optionIndex) => (
            <li
              key={option.id}
              role="option"
              aria-selected={optionIndex === highlight}
              className={optionIndex === highlight ? 'selected' : undefined}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setHighlight(optionIndex)}
              onClick={() => choose(optionIndex)}
            >
              {option.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
