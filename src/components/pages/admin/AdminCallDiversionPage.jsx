import { Field, Form, Formik } from "formik";
import { useAuth } from "@/context/AuthContext";
import { useCallDiversion, useUpdateCallDiversion } from "@/hooks/api/useCallDiversion";
import Input from "@/components/ui/Input";
import { Label } from "reactstrap";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import FieldError from "@/components/ui/FieldError";
import { isValidPhoneNumber } from "@/lib/validations";

function getSettings(payload) {
  return payload?.call_diversion ?? payload?.diversion ?? payload?.data ?? payload ?? {};
}

function validate(values) {
  const errors = {};
  const phone = values.forwardTo.trim();
  if (values.enabled && !phone) errors.forwardTo = "A forwarding number is required when call diversion is enabled.";
  else if (phone && !isValidPhoneNumber(phone)) errors.forwardTo = "Enter a valid phone number.";
  return errors;
}

const AdminCallDiversionPage = () => {
  const { status: authStatus } = useAuth();
  const diversionQuery = useCallDiversion(authStatus === "authenticated");
  const settings = getSettings(diversionQuery.data);
  const enabledKey = ["enabled", "is_enabled"].find((key) => key in settings) ?? "enabled";
  const forwardKey = ["forward_to", "forward_to_number", "destination_number", "phone_number"]
    .find((key) => key in settings) ?? "forward_to";
  const enabled = Boolean(settings[enabledKey]);
  const forwardTo = settings[forwardKey] ?? "";
  const saveMutation = useUpdateCallDiversion();

  function save(values) {
    saveMutation.mutate({
      [enabledKey]: values.enabled,
      [forwardKey]: values.forwardTo.trim(),
    });
  }

  return (
    <main className="admin-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ROUTING</p>
          <h1>Call diversion</h1>
          <p className="page-description">Forward calls to another number when your team is unavailable.</p>
        </div>
      </div>
      <section className="panel diversion-panel">
        <div className="panel-heading">
          <div>
            <h2>Forwarding settings</h2>
            <p>Changes are applied through your call management API.</p>
          </div>
          <span className={`status-chip${enabled ? " status-chip-on" : ""}`}>
            <span className="status-dot" />{enabled ? "Enabled" : "Disabled"}
          </span>
        </div>
        {diversionQuery.isLoading ? (
          <Loader className="empty-state-loader" label="Loading diversion settings…" size="small" />
        ) : (
          <Formik
            enableReinitialize
            initialValues={{ enabled, forwardTo }}
            onSubmit={save}
            validate={validate}
          >
            {({ errors, setFieldValue, touched }) => (
              <Form className="diversion-form" noValidate>
                <Label className="toggle-row">
                  <span>
                    <strong>Enable call diversion</strong>
                    <small>Route eligible calls to the destination below.</small>
                  </span>
                  <Field name="enabled">
                    {({ field }) => (
                      <Input
                        checked={field.value}
                        onChange={(event) => setFieldValue("enabled", event.target.checked)}
                        type="checkbox"
                      />
                    )}
                  </Field>
                </Label>
                <Label className="form-field" htmlFor="forward-to">
                  <span>Forward calls to</span>
                  <Field
                    as={Input}
                    autoComplete="tel"
                    aria-describedby={touched.forwardTo && errors.forwardTo ? "forward-to-error" : undefined}
                    aria-invalid={Boolean(touched.forwardTo && errors.forwardTo)}
                    className={touched.forwardTo && errors.forwardTo ? "is-invalid" : ""}
                    id="forward-to"
                    name="forwardTo"
                    placeholder="+1 555 000 0000"
                    type="tel"
                  />
                  <FieldError error={errors.forwardTo} id="forward-to-error" touched={touched.forwardTo} />
                </Label>
                {diversionQuery.error || saveMutation.error ? (
                  <p className="inline-error" role="alert">
                    {(saveMutation.error ?? diversionQuery.error).message}
                  </p>
                ) : null}
                {saveMutation.isSuccess ? (
                  <p className="inline-success" role="status">Call diversion settings saved.</p>
                ) : null}
                <Button className="button button-primary" disabled={saveMutation.isPending} type="submit">
                  {saveMutation.isPending ? "Saving…" : "Save changes"}
                </Button>
              </Form>
            )}
          </Formik>
        )}
      </section>
    </main>
  );
};

export default AdminCallDiversionPage;
