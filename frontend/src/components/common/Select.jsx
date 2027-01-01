export function Select({
  label,
  error,
  options = [],
  className = '',
  id,
  children,
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="label-text">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`input-field cursor-pointer ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
            : ''
        } ${className}`}
        {...props}
      >
        {children
          ? children
          : options.map((opt) =>
              typeof opt === 'string' ? (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ) : (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              )
            )}
      </select>
      {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
}
