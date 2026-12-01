
import { Field, Form, Formik } from "formik";
import { Button, Input } from "reactstrap";

import FieldError from "@/components/ui/FieldError";
import { isValidEmail, isValidPhoneNumber } from "@/lib/validations";

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  company: "",
  assigned_to: "",
};

function validate(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!values.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!isValidPhoneNumber(values.phone.trim())) {
    errors.phone = "Enter a valid phone number.";
  }

  if (
    values.email.trim() &&
    !isValidEmail(values.email.trim())
  ) {
    errors.email = "Enter a valid email address.";
  }

  return errors;
}

export default function ContactForm({
  contact = null,
  employees = [],
  employeesError = null,
  mutationError = null,
  saving = false,
  onSubmit,
  onCancel,
}) {
  const initialValues = contact
    ? {
        name: contact.name ?? "",
        phone: contact.phone ?? "",
        email: contact.email ?? "",
        company: contact.company ?? "",
        assigned_to: contact.assigned_to == null
          ? ""
          : String(contact.assigned_to),
      }
    : EMPTY_FORM;

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>{contact ? "Edit contact" : "Create contact"}</h2>
          <p>Manage customer contact information and assignments.</p>
        </div>
      </div>

      <Formik
        enableReinitialize
        key={contact?.id ?? "new-contact"}
        initialValues={initialValues}
        validate={validate}
        onSubmit={onSubmit}
      >
        {({ errors, touched }) => (
          <Form className="contact-form-grid" noValidate>
            <label className="form-field" htmlFor="contact-name">
              <span>Name</span>
              <Field
                as={Input}
                id="contact-name"
                name="name"
                className={touched.name && errors.name ? "is-invalid" : ""}
              />
              <FieldError
                error={errors.name}
                id="contact-name-error"
                touched={touched.name}
              />
            </label>

            <label className="form-field" htmlFor="contact-phone">
              <span>Phone number</span>
              <Field
                as={Input}
                id="contact-phone"
                name="phone"
                type="tel"
                placeholder="+91 74488 85611"
                className={touched.phone && errors.phone ? "is-invalid" : ""}
              />
              <FieldError
                error={errors.phone}
                id="contact-phone-error"
                touched={touched.phone}
              />
            </label>

            <label className="form-field" htmlFor="contact-email">
              <span>Email address</span>
              <Field
                as={Input}
                id="contact-email"
                name="email"
                type="email"
                className={touched.email && errors.email ? "is-invalid" : ""}
              />
              <FieldError
                error={errors.email}
                id="contact-email-error"
                touched={touched.email}
              />
            </label>

            <label className="form-field" htmlFor="contact-company">
              <span>Company</span>
              <Field
                as={Input}
                id="contact-company"
                name="company"
              />
            </label>

            <label className="form-field" htmlFor="contact-assigned-to">
              <span>Assign to employee</span>
              <Field
                as={Input}
                id="contact-assigned-to"
                name="assigned_to"
                type="select"
              >
                <option value="">Unassigned</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}
                  </option>
                ))}
              </Field>
            </label>

            {employeesError && (
              <p className="inline-error" role="alert">
                {employeesError}
              </p>
            )}

            {mutationError && (
              <p className="inline-error" role="alert">
                {mutationError}
              </p>
            )}

            <div className="contact-form-actions">
              <Button
                className="button button-primary"
                disabled={saving}
                type="submit"
              >
                {saving
                  ? "Saving..."
                  : contact
                    ? "Save changes"
                    : "Create contact"}
              </Button>

              <Button
                className="table-action"
                onClick={onCancel}
                type="button"
              >
                Cancel
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </section>
  );
}
