export function Feedback({ error, success }) {
  if (!error && !success) {
    return null;
  }

  return (
    <div className={error ? "feedback feedback--error" : "feedback feedback--success"}>
      {error || success}
    </div>
  );
}
