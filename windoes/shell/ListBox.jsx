import { useEffect, useRef } from 'react';

// The Windows 98 single-selection list box: a white field with one line per
// item and the chosen line in the highlight colour. A click chooses a line;
// Up, Down, Home and End move the choice while the list has focus, which 98
// shows with a dotted rectangle round the chosen line. A line may carry a
// 16 px icon before its text; a list with any icon gives every line room for it.

const STEP_KEYS = { ArrowUp: -1, ArrowDown: 1 };

/**
 * @param {object} props
 * @param {string} props.id - Id of the list; each line's id is `<id>-<item id>`.
 * @param {{ id: string | null, label: string, icon?: string }[]} props.items - Lines in
 *   order; `icon` is the URL of a 16 px icon drawn before the label.
 * @param {string | null} props.selectedId - The id of the chosen line.
 * @param {(id: string | null) => void} props.onSelect - Choose a line.
 * @param {string} props.labelledBy - Id of the list's label.
 * @param {string} [props.className] - Extra class on the list.
 */
export default function ListBox({ id, items, selectedId, onSelect, labelledBy, className = '' }) {
  const listRef = useRef(null);
  const lineId = (itemId) => `${id}-${itemId ?? 'none'}`;

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selectedId]);

  function onKeyDown(event) {
    const index = items.findIndex((item) => item.id === selectedId);
    let next = index;
    if (event.key in STEP_KEYS) next = index + STEP_KEYS[event.key];
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else return;
    event.preventDefault();
    const item = items[Math.max(0, Math.min(next, items.length - 1))];
    if (item.id !== selectedId) onSelect(item.id);
  }

  return (
    <ul
      ref={listRef}
      id={id}
      className={['list-box', items.some((item) => item.icon) && 'has-icons', className]
        .filter(Boolean)
        .join(' ')}
      role="listbox"
      tabIndex={0}
      aria-labelledby={labelledBy}
      aria-activedescendant={lineId(selectedId)}
      onKeyDown={onKeyDown}
    >
      {items.map((item) => {
        const selected = item.id === selectedId;
        return (
          <li
            key={item.id ?? 'none'}
            id={lineId(item.id)}
            role="option"
            aria-selected={selected}
            className={selected ? 'selected' : undefined}
            // 98 chooses on mouse down; a click event (from a script or a
            // screen reader) chooses too.
            onMouseDown={() => onSelect(item.id)}
            onClick={() => onSelect(item.id)}
          >
            {item.icon && (
              <img className="list-box-icon" src={item.icon} width={16} height={16} alt="" />
            )}
            {item.label}
          </li>
        );
      })}
    </ul>
  );
}
