function FormField({
  label,
  id,
  error,
  as = "input",
  className = "",
  ...props
}) {
  const Component = as;

  return (
    <div>
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <Component id={id} className={`form-input ${className}`} {...props} />
      {error ? <p className="mt-2 text-sm text-rose-300">{error}</p> : null}
    </div>
  );
}

export default FormField;
