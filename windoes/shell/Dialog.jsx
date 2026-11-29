import { useRef } from 'react';
import { useDialogFocus } from './dialog-focus.js';

// The frame every shell dialog shares: overlay, caption, close button, focus
// trap and the button row with its default button. Callers supply the body.
//
// `buttons` is a list of `{ id, label, onClick, isDefault }`. The default
// button takes initial focus unless `initialFocusRef` names another control.
export default function Dialog({
  id,
  open,
  className = '',
  boxClassName = '',
  title,
  titleId,
  closeId,
  onClose,
  onKeyDown,
  initialFocusRef,
  onInitialFocus,
  buttons = [],
  children,
}) {
  const boxRef = useRef(null);
  const defaultButtonRef = useRef(null);

  useDialogFocus({
    isOpen: open,
    dialogRef: boxRef,
    initialFocusRef: initialFocusRef ?? defaultButtonRef,
    onInitialFocus,
  });

  return (
    <div
      className={['dialog-overlay', className, open && 'active'].filter(Boolean).join(' ')}
      id={id}
    >
      <div
        ref={boxRef}
        className={['dialog-box', boxClassName].filter(Boolean).join(' ')}
        onKeyDown={onKeyDown}
      >
        <div className="dialog-titlebar">
          <span id={titleId}>{title}</span>
          <button className="ctrl-btn" id={closeId} aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        {children}
        {buttons.length > 0 && (
          <div className="dialog-buttons">
            {buttons.map(({ id: buttonId, label, onClick, isDefault }) => (
              <button
                key={label}
                ref={isDefault ? defaultButtonRef : undefined}
                className={isDefault ? 'dialog-btn default' : 'dialog-btn'}
                id={buttonId}
                onClick={onClick}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
