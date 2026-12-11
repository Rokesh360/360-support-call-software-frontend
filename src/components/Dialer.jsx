import { useEffect, useRef, useState } from "react";
import { Field, Form, Formik } from "formik";
import { Input } from "reactstrap";
import Button from "@/components/ui/Button";
import CallScreen from "./pages/admin/Contact/CallScreen";
import { toast } from "react-toastify";
import { useStartCall } from "@/hooks/api/useCalls";
import FieldError from "@/components/ui/FieldError";
import { isValidPhoneNumber } from "@/lib/validations";

function normalizePhone(value) {
  return String(value ?? "").replace(/\D/g, "");
}

export default function Dialer({
  selectedNumber = "",
  selection = 0,
  defaultPhone = "",
  ownPhone = "",
  exotelPhone = "",
}) {
  const startCallMutation = useStartCall();
  const [activeCall, setActiveCall] = useState(null);
  const formikRef = useRef(null);

  useEffect(() => {
    if (!selectedNumber || selection <= 0 || !formikRef.current) return;

    const form = formikRef.current;
    const customerNumber = String(selectedNumber).trim();
    const agentNumber = form.values.agent_number.trim();

    form.setFieldValue("customer_number", customerNumber);
    form.setFieldTouched("customer_number", false, false);

    if (!agentNumber) {
      form.setFieldTouched("agent_number", true, false);
      window.alert("Set your phone number before placing a call.");
      return;
    }

    if (!isValidPhoneNumber(agentNumber) || !isValidPhoneNumber(customerNumber)) {
      form.setFieldTouched("agent_number", true, false);
      form.setFieldTouched("customer_number", true, false);
      return;
    }

    if (normalizePhone(agentNumber) === normalizePhone(customerNumber)) {
      window.alert("You cannot place a call from your phone number to the same number.");
      return;
    }

    startCallMutation.mutate({
      agent_number: agentNumber,
      customer_number: customerNumber,
    }, {
      onSuccess: (call) => {
        setActiveCall({
          ...call,
          customer_number: call?.customer_number ?? customerNumber,
          customer_name: call?.customer_name ?? null,
        });
      },
    });
  }, [selectedNumber, selection]);

  useEffect(() => {
    if (startCallMutation.error) {
      toast.error(startCallMutation.error.message);
    }
  }, [startCallMutation.error]);

  const agentPhone = exotelPhone || ownPhone || defaultPhone || "";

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
    if (
      values.agent_number.trim() &&
      values.customer_number.trim() &&
      normalizePhone(values.agent_number) === normalizePhone(values.customer_number)
    ) {
      errors.customer_number = "Your phone number cannot be the customer number.";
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
        innerRef={formikRef}
        initialValues={{ agent_number: agentPhone, customer_number: "", customer_name: "" }}
        enableReinitialize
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
                readOnly={Boolean(agentPhone)}
                placeholder={agentPhone ? "" : "+91 98xxxxxxxx"}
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