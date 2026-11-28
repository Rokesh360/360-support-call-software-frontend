import { Button } from "reactstrap";

export default function TablePagination({ page, lastPage, busy, onChange }) {
  if (lastPage <= 1) return null;

  return (
    <nav className="pagination" aria-label="Call pages">
      <span className="pagination-summary">Page {page} of {lastPage}</span>
      <div className="pagination-controls">
        <Button className="table-action" disabled={page <= 1 || busy} onClick={() => onChange(page - 1)} type="button">
          Previous
        </Button>
        <Button className="table-action" disabled={page >= lastPage || busy} onClick={() => onChange(page + 1)} type="button">
          Next
        </Button>
      </div>
    </nav>
  );
}