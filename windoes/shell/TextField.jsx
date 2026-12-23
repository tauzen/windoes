// Every shell text field: a one-line text input that turns off the host
// browser's own help. Windows 98 has no browser autofill, form history,
// spelling marks or phone keyboard capitals, and the host's lists would show
// the visitor's real browsing history inside the shell.
export function TextField(props) {
  return (
    <input
      type="text"
      {...props}
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
    />
  );
}
