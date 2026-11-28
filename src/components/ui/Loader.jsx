export default function Loader({ label = "Loading...", size = "medium", className = "" }) {
  const classes = ["brand-loader", `brand-loader-${size}`, className].filter(Boolean).join(" ");

  return (
    <div aria-live="polite" className={classes} role="status">
      <span aria-hidden="true" className="brand-loader-visual">
        <span className="brand-loader-ring" />
        <img
          alt=""
          className="brand-loader-logo"
          height={114}
          src="/assets/images/360degreeinfo.webp"
          width={230}
        />
      </span>
      <span>{label}</span>
    </div>
  );
}
