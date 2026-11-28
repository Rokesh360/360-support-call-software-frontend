export default function FieldError({ error, id, touched }) {
  if (!touched || !error) return null;

  return (
    <span className="field-error" id={id} role="alert">
      {error}
    </span>
  );
}
