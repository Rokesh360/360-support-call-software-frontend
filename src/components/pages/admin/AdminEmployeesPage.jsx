import { useMemo, useState } from "react";
import { Field, Form, Formik } from "formik";
import { Button, Input } from "reactstrap";
import SharedButton from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import DataTable from "@/components/ui/DataTable";
import FieldError from "@/components/ui/FieldError";
import Pagination from "@/components/ui/Pagination";
import { useAuth } from "@/context/AuthContext";
import { useCreateEmployee, useEmployees } from "@/hooks/api/useEmployees";
import { isValidEmail, isValidPhoneNumber } from "@/lib/validations";

const EMPTY_FORM = { name: "", email: "", phone: "", password: "" };
const EMPTY_EMPLOYEES = [];
const PAGE_SIZES = [10, 25, 50];
const EMPLOYEE_COLUMNS = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "created", label: "Created" },
];

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Name is required.";
  if (!values.email.trim()) errors.email = "Email address is required.";
  else if (!isValidEmail(values.email.trim())) errors.email = "Enter a valid email address.";
  if (!values.phone.trim()) errors.phone = "Phone number is required.";
  else if (!isValidPhoneNumber(values.phone)) errors.phone = "Enter a valid phone number.";
  if (!values.password) errors.password = "Temporary password is required.";
  else if (values.password.length < 8) errors.password = "Password must be at least 8 characters.";
  return errors;
}

function getErrorMessage(error) {
  const validationErrors = error?.payload?.errors;
  if (validationErrors && typeof validationErrors === "object") {
    const messages = Object.values(validationErrors).flat().filter((message) => typeof message === "string");
    if (messages.length) return messages.join(" ");
  }

  return error?.message ?? "Unable to create the employee.";
}

const AdminEmployeesPage = () => {
  const { status: authStatus } = useAuth();
  const employeesQuery = useEmployees(authStatus === "authenticated");
  const createMutation = useCreateEmployee();
  const employees = employeesQuery.data ?? EMPTY_EMPLOYEES;
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState({ key: "name", direction: "asc" });

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return employees
      .filter((employee) =>
        [employee.name, employee.email, employee.phone, employee.created_at]
          .some((value) => String(value ?? "").toLocaleLowerCase().includes(query)),
      )
      .sort((first, second) => {
        const firstValue = sort.key === "created"
          ? Date.parse(first.created_at ?? "") || 0
          : String(first[sort.key] ?? "").toLocaleLowerCase();
        const secondValue = sort.key === "created"
          ? Date.parse(second.created_at ?? "") || 0
          : String(second[sort.key] ?? "").toLocaleLowerCase();
        const result = typeof firstValue === "number"
          ? firstValue - secondValue
          : firstValue.localeCompare(secondValue, undefined, { numeric: true });
        return sort.direction === "asc" ? result : -result;
      });
  }, [employees, search, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const firstEntry = filteredEmployees.length ? (currentPage - 1) * pageSize + 1 : 0;
  const lastEntry = Math.min(currentPage * pageSize, filteredEmployees.length);
  const paginationMeta = {
    current_page: currentPage,
    last_page: pageCount,
    from: firstEntry,
    to: lastEntry,
    total: filteredEmployees.length,
  };
  const tableColumns = EMPLOYEE_COLUMNS.map(({ key, label }) => ({
    key,
    ariaSort: sort.key === key ? (sort.direction === "asc" ? "ascending" : "descending") : "none",
    label: (
      <Button
        className="table-sort"
        onClick={() => {
          setSort((current) => ({
            key,
            direction: current.key === key && current.direction === "asc" ? "desc" : "asc",
          }));
          setPage(1);
        }}
        type="button"
      >
        {label}
        <span aria-hidden="true">
          {sort.key === key ? (sort.direction === "asc" ? " ↑" : " ↓") : " ↕"}
        </span>
      </Button>
    ),
  }));

  function submit(values, { resetForm }) {
    createMutation.mutate({
      ...values,
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
    }, {
      onSuccess: () => resetForm(),
    });
  }

  return (
    <main className="admin-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">TEAM MANAGEMENT</p>
          <h1>Employees</h1>
          <p className="page-description">Create employee accounts and review Exotel invitation requirements.</p>
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Provision an employee</h2>
            <p>Create an account employees can use to sign in.</p>
          </div>
        </div>

        <Formik initialValues={EMPTY_FORM} onSubmit={submit} validate={validate}>
          {({ errors, touched }) => (
          <Form className="employee-form" noValidate>
            <label className="form-field" htmlFor="employee-name">
              <span>Name</span>
              <Field
                aria-describedby={touched.name && errors.name ? "employee-name-error" : undefined}
                aria-invalid={Boolean(touched.name && errors.name)}
                as={Input}
                className={touched.name && errors.name ? "is-invalid" : ""}
                id="employee-name"
                name="name"
              />
              <FieldError error={errors.name} id="employee-name-error" touched={touched.name} />
            </label>
            <label className="form-field" htmlFor="employee-email">
              <span>Email address</span>
              <Field
                as={Input}
                autoComplete="email"
                aria-describedby={touched.email && errors.email ? "employee-email-error" : undefined}
                aria-invalid={Boolean(touched.email && errors.email)}
                className={touched.email && errors.email ? "is-invalid" : ""}
                id="employee-email"
                name="email"
                type="email"
              />
              <FieldError error={errors.email} id="employee-email-error" touched={touched.email} />
            </label>
            <label className="form-field" htmlFor="employee-phone">
              <span>Phone number</span>
              <Field
                as={Input}
                autoComplete="tel"
                aria-describedby={touched.phone && errors.phone ? "employee-phone-error" : undefined}
                aria-invalid={Boolean(touched.phone && errors.phone)}
                className={touched.phone && errors.phone ? "is-invalid" : ""}
                id="employee-phone"
                name="phone"
                placeholder="+91 98xxxxxxxx"
                type="tel"
              />
              <FieldError error={errors.phone} id="employee-phone-error" touched={touched.phone} />
            </label>
            <label className="form-field" htmlFor="employee-password">
              <span>Temporary password</span>
              <Field
                as={Input}
                autoComplete="new-password"
                aria-describedby={touched.password && errors.password ? "employee-password-error" : undefined}
                aria-invalid={Boolean(touched.password && errors.password)}
                className={touched.password && errors.password ? "is-invalid" : ""}
                id="employee-password"
                minLength={8}
                name="password"
                type="password"
              />
              <FieldError error={errors.password} id="employee-password-error" touched={touched.password} />
            </label>

            {createMutation.error ? (
              <p className="inline-error" role="alert">{getErrorMessage(createMutation.error)}</p>
            ) : null}
            {createMutation.data ? (
              <p className="inline-success" role="status">
                Employee account created.
                {createMutation.data.exotel_invite_instructions
                  ? ` ${createMutation.data.exotel_invite_instructions}`
                  : ""}
              </p>
            ) : null}

            <SharedButton className="button button-primary" disabled={createMutation.isPending} type="submit">
              {createMutation.isPending ? "Creating…" : "Create employee"}
            </SharedButton>
          </Form>
          )}
        </Formik>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Employee accounts</h2>
            <p>{employees.length} employees</p>
          </div>
        </div>

        {employeesQuery.error ? (
          <p className="inline-error" role="alert">{employeesQuery.error.message}</p>
        ) : employeesQuery.isLoading ? (
          <Loader className="empty-state-loader" label="Loading employees…" size="small" />
        ) : employees.length === 0 ? (
          <p className="empty-state">No employee accounts have been created.</p>
        ) : (
          <>
            <div className="table-toolbar">
              <label className="entries-select">
                <span>Show</span>
                <Input
                  aria-label="Employees per page"
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setPage(1);
                  }}
                  type="select"
                  value={pageSize}
                >
                  {PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </Input>
                <span>entries</span>
              </label>
              <Input
                aria-label="Search employee accounts"
                className="table-search"
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search employees..."
                type="search"
                value={search}
              />
            </div>

            <DataTable columns={tableColumns}>
              {visibleEmployees.length ? visibleEmployees.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.name}</td>
                  <td>{employee.email}</td>
                  <td>{employee.phone}</td>
                  <td>{employee.created_at ? new Date(employee.created_at).toLocaleDateString() : "—"}</td>
                </tr>
              )) : (
                <tr>
                  <td className="empty-state" colSpan={EMPLOYEE_COLUMNS.length}>
                    No employee accounts match your search.
                  </td>
                </tr>
              )}
            </DataTable>

            <Pagination
              ariaLabel="Employee account pages"
              meta={paginationMeta}
              onChange={setPage}
            />
          </>
        )}
      </section>
    </main>
  );
};

export default AdminEmployeesPage;
