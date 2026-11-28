import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { Field, Form, Formik } from "formik";
import {
  BarChartOutlined,
  CameraOutlined,
  ContactsOutlined,
  DeleteOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useAdminAuth } from "@/hooks/api/useAdminAuth";
import { loginEmployee } from "@/lib/auth";
import BrandLogo from "@/components/BrandLogo";
import Button from "@/components/ui/Button";
import FieldError from "@/components/ui/FieldError";
import { isValidEmail } from "@/lib/validations";

const roles = [
  { id: "admin", label: "Administrator" },
  { id: "employee", label: "Employee" },
];

const features = [
  { icon: PhoneOutlined, title: "Call management", text: "Track, route and review every call." },
  { icon: ContactsOutlined, title: "Customer records", text: "Full history and context at a glance." },
  { icon: TeamOutlined, title: "Team accounts", text: "Keep agents connected and accountable." },
  { icon: BarChartOutlined, title: "Performance insights", text: "See what is moving customers forward." },
];

const pipeline = ["Lead", "Call", "Follow-up", "Resolved"];

const BACKGROUND_KEY = "crm-login-background";
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB source file
const MAX_IMAGE_WIDTH = 1920; // downscaled before saving

function getErrorMessage(error) {
  const validationErrors = error?.payload?.errors;
  if (validationErrors && typeof validationErrors === "object") {
    const messages = Object.values(validationErrors)
      .flat()
      .filter((message) => typeof message === "string");
    if (messages.length) return messages.join(" ");
  }

  return error?.message ?? "Unable to sign in.";
}

function validateCredentials(values) {
  const errors = {};
  const email = values.email.trim();
  if (!email) errors.email = "Email address is required.";
  else if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
  if (!values.password) errors.password = "Password is required.";
  return errors;
}

// Resizes the chosen image so it stays small enough to store in the browser.
async function imageFileToDataUrl(file) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("This image could not be read."));
      img.src = objectUrl;
    });
    const scale = Math.min(1, MAX_IMAGE_WIDTH / image.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext("2d");
    context.fillStyle = "#182a49";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

const LoginPage = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { login: adminLogin, status: adminStatus } = useAdminAuth();
  const [role, setRole] = useState(pathname === "/employee/login" ? "employee" : "admin");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [backgroundNotice, setBackgroundNotice] = useState(null);
  const fileInputRef = useRef(null);
  const employeeLogin = useMutation({
    mutationFn: loginEmployee,
  });

  const isPending = role === "admin" ? adminStatus === "loading" : employeeLogin.isPending;

  // Restore a previously uploaded background (runs only in the browser).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BACKGROUND_KEY);
      if (saved) setBackgroundImage(saved);
    } catch {
      /* storage unavailable – keep the default background */
    }
  }, []);

  function selectRole(nextRole) {
    setRole(nextRole);
    setError(null);
    employeeLogin.reset();
  }

  async function handleBackgroundChange(event) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow picking the same file again
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setBackgroundNotice({ type: "error", text: "Please choose an image file (JPG, PNG, WebP)." });
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setBackgroundNotice({ type: "error", text: "Image is too large. Please choose one under 8 MB." });
      return;
    }

    try {
      const dataUrl = await imageFileToDataUrl(file);
      setBackgroundImage(dataUrl);
      try {
        window.localStorage.setItem(BACKGROUND_KEY, dataUrl);
        setBackgroundNotice({ type: "success", text: "Background updated." });
      } catch {
        setBackgroundNotice({
          type: "info",
          text: "Background applied for this visit only (browser storage is full).",
        });
      }
    } catch (uploadError) {
      setBackgroundNotice({ type: "error", text: uploadError.message });
    }
  }

  function resetBackground() {
    setBackgroundImage(null);
    setBackgroundNotice({ type: "success", text: "Default background restored." });
    try {
      window.localStorage.removeItem(BACKGROUND_KEY);
    } catch {
      /* ignore */
    }
  }

  async function submit(values) {
    setError(null);
    const credentials = { ...values, email: values.email.trim() };

    if (role === "employee") {
      try {
        await employeeLogin.mutateAsync(credentials);
        navigate("/employee/dashboard", { replace: true });
      } catch (loginError) {
        setError(getErrorMessage(loginError));
      }
      return;
    }

    adminLogin(
      credentials,
      {
        onSuccess: () => {
          const requestedPath = new URLSearchParams(window.location.search).get("next");
          const safePath =
            requestedPath?.startsWith("/admin/") && requestedPath !== "/admin/login"
              ? requestedPath
              : "/admin/dashboard";
          navigate(safePath, { replace: true });
        },
        onError: (loginError) => setError(getErrorMessage(loginError)),
      },
    );
  }

  return (
    <main className="crm-login" data-has-image={backgroundImage ? "true" : "false"}>
      <div
        aria-hidden="true"
        className="crm-login-bg"
        style={backgroundImage ? { backgroundImage: `url("${backgroundImage}")` } : undefined}
      />
      <div aria-hidden="true" className="crm-login-overlay" />

      <div className="crm-login-tools">
        <input
          accept="image/*"
          aria-label="Upload background image"
          className="crm-login-file"
          onChange={handleBackgroundChange}
          ref={fileInputRef}
          type="file"
        />
        {/* <button className="crm-pill" onClick={() => fileInputRef.current?.click()} type="button">
          <CameraOutlined aria-hidden="true" />
          <span>Change background</span>
        </button> */}
        {backgroundImage ? (
          <Button
            aria-label="Remove custom background"
            className="crm-pill crm-pill-icon"
            onClick={resetBackground}
            title="Use default background"
            type="button"
          >
            <DeleteOutlined aria-hidden="true" />
          </Button>
        ) : null}
        {backgroundNotice ? (
          <p aria-live="polite" className={`crm-login-notice is-${backgroundNotice.type}`} role="status">
            {backgroundNotice.text}
          </p>
        ) : null}
      </div>

      <div className="crm-login-shell">
        <section className="crm-login-showcase">
          <div className="crm-login-showcase-brand">
            <BrandLogo />
            <span>CALL OPERATIONS PLATFORM</span>
          </div>

          <div className="crm-login-showcase-copy">
            <p className="crm-login-eyebrow">360° CUSTOMER CARE CRM</p>
            <h2>
              Every conversation,
              <br />
              <span>closer to resolved.</span>
            </h2>
            <p>
              One calm workspace to connect your team, manage calls, and keep every customer moving
              forward.
            </p>

            <ol aria-label="Customer journey" className="crm-login-pipeline">
              {pipeline.map((step, index) => (
                <li key={step}>
                  <span>{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>

            <ul className="crm-login-features">
              {features.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <span className="crm-login-feature-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <span>
                    <strong>{title}</strong>
                    <small>{text}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="crm-login-showcase-footer">Thoughtful support starts with a better connection.</p>
        </section>

        <section className="crm-login-panel">
          <div className="crm-login-panel-brand">
            <BrandLogo />
            <span>
              <strong>Secure workspace</strong>
              <small>360 SUPPORT PORTAL</small>
            </span>
          </div>

          <div className="crm-login-intro">
            <p className="crm-login-eyebrow is-dark">WELCOME BACK</p>
            <h1>Sign in to your account</h1>
            <p>
              {role === "admin"
                ? "Access call records, team accounts, and routing settings."
                : "Sign in with the employee account provided by your administrator."}
            </p>
          </div>

          <div
            aria-label="Choose account type"
            className="crm-seg"
            data-active={role}
            role="radiogroup"
          >
            <span aria-hidden="true" className="crm-seg-thumb" />
            {roles.map((item) => (
              <Button
                aria-checked={role === item.id}
                className={`crm-seg-option${role === item.id ? " is-active" : ""}`}
                key={item.id}
                onClick={() => selectRole(item.id)}
                role="radio"
                type="button"
              >
                {item.label}
              </Button>
            ))}
          </div>

          <Formik
            initialValues={{ email: "", password: "" }}
            onSubmit={submit}
            validate={validateCredentials}
          >
            {({ errors, touched }) => (
            <Form className="crm-login-form" noValidate>
              <label className="crm-field" htmlFor="login-email">
                <span>Email address</span>
                <div className={`crm-input${touched.email && errors.email ? " is-invalid" : ""}`}>
                  <MailOutlined aria-hidden="true" />
                  <Field
                    autoComplete="username"
                    aria-describedby={touched.email && errors.email ? "login-email-error" : undefined}
                    aria-invalid={Boolean(touched.email && errors.email)}
                    id="login-email"
                    name="email"
                    placeholder="name@example.com"
                    type="email"
                  />
                </div>
                <FieldError error={errors.email} id="login-email-error" touched={touched.email} />
              </label>
              <label className="crm-field" htmlFor="login-password">
                <span>Password</span>
                <div className={`crm-input${touched.password && errors.password ? " is-invalid" : ""}`}>
                  <LockOutlined aria-hidden="true" />
                  <Field
                    autoComplete="current-password"
                    aria-describedby={touched.password && errors.password ? "login-password-error" : undefined}
                    aria-invalid={Boolean(touched.password && errors.password)}
                    id="login-password"
                    name="password"
                    placeholder="Enter your password"
                    type={showPassword ? "text" : "password"}
                  />
                  <Button
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="crm-input-toggle"
                    onClick={() => setShowPassword((visible) => !visible)}
                    type="button"
                  >
                    {showPassword ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                  </Button>
                </div>
                <FieldError error={errors.password} id="login-password-error" touched={touched.password} />
              </label>

              {error ? (
                <p className="inline-error crm-login-error" role="alert">
                  {error}
                </p>
              ) : null}

              <Button className="button button-primary crm-login-submit" disabled={isPending} type="submit">
                {isPending ? "Signing in…" : `Sign in as ${role === "admin" ? "administrator" : "employee"}`}
              </Button>
            </Form>
            )}
          </Formik>

          <p className="crm-login-footnote">
            {role === "admin"
              ? "Administrator access is restricted to authorized users."
              : "Need access? Contact your administrator."}
          </p>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;