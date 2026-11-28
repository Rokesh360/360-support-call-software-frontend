import { Button } from "reactstrap";

export default function Pagination({
  ariaLabel = "Table pages",
  disabled = false,
  meta,
  onChange,
}) {
  if (!meta?.total) return null;

  const page = meta.current_page;
  const last = meta.last_page;
  const pages = [];
  for (let number = Math.max(1, page - 2); number <= Math.min(last, page + 2); number += 1) {
    pages.push(number);
  }

  return (
    <nav aria-label={ariaLabel} className="pagination">
      <span className="pagination-summary">Showing {meta.from}–{meta.to} of {meta.total}</span>
      <div className="pagination-controls">
        <Button
          className="table-action"
          disabled={disabled || page <= 1}
          onClick={() => onChange(page - 1)}
          type="button"
        >
          Previous
        </Button>
        {pages.map((number) => (
          <Button
            aria-current={number === page ? "page" : undefined}
            className={`table-action${number === page ? " is-active" : ""}`}
            disabled={disabled}
            key={number}
            onClick={() => onChange(number)}
            type="button"
          >
            {number}
          </Button>
        ))}
        <Button
          className="table-action"
          disabled={disabled || page >= last}
          onClick={() => onChange(page + 1)}
          type="button"
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
