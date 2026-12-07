import { useEffect, useRef, useState } from "react";
import { Field, Form, Formik } from "formik";
import { Input } from "reactstrap";
import Button from "@/components/ui/Button";
import CallScreen from "./pages/admin/Contact/CallScreen";
import { useStartCall } from "@/hooks/api/useCalls";
import FieldError from "@/components/ui/FieldError";
import { isValidPhoneNumber } from "@/lib/validations";

export default function Dialer() {
  const startCallMutation = useStartCall();
  const [activeCall, setActiveCall] = useState(null);

  function validate(values) {
    const errors = {};
    for (const [field, label] of [
      ["agent_number", "Your phone number"],
      ["customer_number", "Customer number"],
    ]) {
      const value = values[field].trim();
      if (!value) errors[field] = `${label} is required.`;
      else if (!isValidPhoneNumber(value)) errors[field] = "Enter a valid phone number.";
    }
    return errors;
  }

  function submit(values, { setValues }) {
    const customerName = values.customer_name.trim();
    const customerNumber = values.customer_number.trim();

    startCallMutation.mutate(
      {
        agent_number: values.agent_number.trim(),
        customer_number: customerNumber,
        customer_name: customerName || undefined,
      },
      {
        onSuccess: (call) => {
          // the call screen shows the name the user typed until the contact lookup knows it
          setActiveCall({
            ...call,
            customer_number: call?.customer_number ?? customerNumber,
            customer_name: call?.customer_name ?? (customerName || null),
          });
          setValues((current) => ({ ...current, customer_number: "", customer_name: "" }));
        },
      },
    );
  }

  return (
    <>
      <Formik
        initialValues={{ agent_number: "", customer_number: "", customer_name: "" }}
        onSubmit={submit}
        validate={validate}
      >
        {({ errors, touched }) => (
          <Form className="dialer" noValidate>
            <h2>Place a call</h2>
            <p className="hint">Your phone rings first. Answer it and we connect the customer.</p>

            <label htmlFor="agent-number">
              Your phone number
              <Field
                as={Input}
                autoComplete="tel"
                aria-describedby={touched.agent_number && errors.agent_number ? "agent-number-error" : undefined}
                aria-invalid={Boolean(touched.agent_number && errors.agent_number)}
                id="agent-number"
                name="agent_number"
                placeholder="+91 98xxxxxxxx"
                className={touched.agent_number && errors.agent_number ? "is-invalid" : ""}
                type="tel"
              />
              <FieldError error={errors.agent_number} id="agent-number-error" touched={touched.agent_number} />
            </label>

            <label htmlFor="customer-number">
              Customer number
              <Field
                as={Input}
                autoComplete="tel"
                aria-describedby={touched.customer_number && errors.customer_number ? "customer-number-error" : undefined}
                aria-invalid={Boolean(touched.customer_number && errors.customer_number)}
                id="customer-number"
                name="customer_number"
                placeholder="+91 97xxxxxxxx"
                className={touched.customer_number && errors.customer_number ? "is-invalid" : ""}
                type="tel"
              />
              <FieldError error={errors.customer_number} id="customer-number-error" touched={touched.customer_number} />
            </label>

            <label>
              Customer name (optional)
              <Field as={Input} name="customer_name" />
            </label>

            {startCallMutation.error ? (
              <p role="alert" className="error">{startCallMutation.error.message}</p>
            ) : null}

            <Button
              className="button button-primary"
              disabled={startCallMutation.isPending}
              type="submit"
            >
              {startCallMutation.isPending ? "Calling your phone…" : "Call customer"}
            </Button>
          </Form>
        )}
      </Formik>

      {activeCall ? (
        <CallScreen call={activeCall} onClose={() => setActiveCall(null)} />
      ) : null}
    </>
  );
}