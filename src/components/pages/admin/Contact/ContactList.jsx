
import { Button, Input } from "reactstrap";

import DataTable from "@/components/ui/DataTable";
import Loader from "@/components/ui/Loader";
import Pagination from "@/components/ui/Pagination";

const CONTACT_COLUMNS = [
  { key: "name", label: "Name" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "company", label: "Company" },
  { key: "assignee", label: "Assigned to" },
  { key: "actions", label: "Actions" },
];

const PAGE_SIZES = [10, 25, 50];

export default function ContactList({
  contacts = [],
  employees = [],
  meta,
  loading = false,
  fetching = false,
  error = null,
  deletePending = false,
  perPage,
  onPerPageChange,
  onPageChange,
  onEdit,
  onDelete,
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Contact records</h2>
          <p>{meta.total} contacts</p>
        </div>
      </div>

      {error ? (
        <p className="inline-error" role="alert">
          {error}
        </p>
      ) : loading ? (
        <Loader
          className="empty-state-loader"
          label="Loading contacts..."
          size="small"
        />
      ) : contacts.length === 0 ? (
        <p className="empty-state">
          No contacts have been created.
        </p>
      ) : (
        <>
          <div className="table-toolbar">
            <label className="entries-select">
              <span>Show</span>

              <Input
                aria-label="Contacts per page"
                type="select"
                value={perPage}
                onChange={(event) =>
                  onPerPageChange(Number(event.target.value))
                }
              >
                {PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </Input>

              <span>entries</span>
            </label>
          </div>

          <DataTable columns={CONTACT_COLUMNS}>
            {contacts.map((contact) => {
              const assignee =
                contact.assignee?.name ??
                employees.find(
                  (employee) =>
                    String(employee.id) === String(contact.assigned_to)
                )?.name ??
                "—";

              return (
                <tr key={contact.id}>
                  <td>
                    <strong>{contact.name}</strong>
                  </td>

                  <td>{contact.phone}</td>
                  <td>{contact.email || "—"}</td>
                  <td>{contact.company || "—"}</td>
                  <td>{assignee}</td>

                  <td>
                    <div className="contact-actions">
                      <Button
                        className="table-action"
                        type="button"
                        onClick={() => onEdit(contact)}
                      >
                        Edit
                      </Button>

                      <Button
                        className="table-action"
                        type="button"
                        disabled={deletePending}
                        onClick={() => onDelete(contact)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </DataTable>

          <Pagination
            ariaLabel="Contact pages"
            disabled={fetching}
            meta={meta}
            onChange={onPageChange}
          />
        </>
      )}
    </section>
  );
}
