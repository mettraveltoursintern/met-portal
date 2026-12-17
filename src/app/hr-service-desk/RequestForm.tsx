"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Info, Send } from "lucide-react";
import styles from "./page.module.css";

const categories = [
  { id: "payroll", name: "Payroll & Benefits", topics: ["Salary or payslip", "Deductions", "Benefits", "Other payroll concern"] },
  { id: "leave", name: "Leave & Attendance", topics: ["Leave request", "Leave credits", "Attendance or timekeeping", "Other attendance concern"] },
  { id: "documents", name: "Employment Documents", topics: ["Certificate of employment", "Employment records", "Other document request"] },
  { id: "workplace", name: "Workplace Concerns", topics: ["Workplace issue", "Sensitive HR concern", "Other workplace concern"] },
  { id: "policies", name: "HR Policies", topics: ["Policy clarification", "Procedure guidance", "Other policy question"] },
  { id: "general", name: "General Inquiry", topics: [] },
] as const;

type Fields = {
  category: string;
  topic: string;
  subject: string;
  description: string;
  mode: "anonymous" | "contact";
  name: string;
  email: string;
};
type ErrorField = "category" | "topic" | "subject" | "description" | "email";
type Errors = Partial<Record<ErrorField, string>>;

const emptyForm: Fields = {
  category: "", topic: "", subject: "", description: "",
  mode: "anonymous", name: "", email: "",
};

export function RequestForm() {
  const [fields, setFields] = useState<Fields>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [completed, setCompleted] = useState(false);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const categoryInput = useRef<HTMLSelectElement>(null);
  const selected = categories.find((category) => category.id === fields.category);
  const topics = selected?.topics ?? [];

  useEffect(() => {
    if (completed) {
      successHeading.current?.focus();
      window.scrollTo(0, 0);
    }
  }, [completed]);

  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Errors = {};
    if (!selected) next.category = "Select a query category.";
    if (topics.length && !topics.some((topic) => topic === fields.topic)) next.topic = "Choose a specific concern.";
    if (!fields.subject.trim()) next.subject = "Enter a subject.";
    if (!fields.description.trim()) next.description = "Describe your concern.";
    const emailInput = event.currentTarget.elements.namedItem("email") as HTMLInputElement | null;
    if (fields.mode === "contact" && (!fields.email.trim() || !emailInput?.validity.valid)) {
      next.email = "Enter a valid email address for follow-up.";
    }
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      document.getElementById(`hr-${first}`)?.focus();
      return;
    }
    // Preview only. No request data is transmitted or persisted.
    setCompleted(true);
  }

  function restart() {
    setFields({ ...emptyForm });
    setErrors({});
    setCompleted(false);
    requestAnimationFrame(() => categoryInput.current?.focus());
  }

  function errorProps(key: ErrorField) {
    return { "aria-invalid": !!errors[key], "aria-describedby": errors[key] ? `hr-${key}-error` : undefined };
  }

  function errorMessage(key: ErrorField) {
    return errors[key] ? <p id={`hr-${key}-error`} className={styles.error} role="alert">{errors[key]}</p> : null;
  }

  if (completed) {
    return (
      <section className={styles.successCard} aria-labelledby="hr-success">
        <span className={styles.successIcon}><Check aria-hidden="true" size={30} /></span>
        <h2 id="hr-success" ref={successHeading} tabIndex={-1}>Demo request completed</h2>
        <p>No request was sent or saved to a server.</p>
        <div className={styles.details}>
          <div><span>Demo reference</span><strong>DEMO-PREVIEW</strong></div>
          <div><span>Category</span><strong>{selected?.name}</strong></div>
          <div><span>Submission mode</span><strong>{fields.mode === "anonymous" ? "Anonymous" : "Contact details included"}</strong></div>
        </div>
        <button type="button" className={styles.primary} onClick={restart}>Start another request</button>
      </section>
    );
  }

  return (
    <section className={styles.card} aria-labelledby="hr-form-heading">
      <h2 id="hr-form-heading">Submit a request</h2>
      <p className={styles.intro}>Choose a category and share the details of your concern.</p>
      <div className={styles.notice}><Info aria-hidden="true" size={18} /><span>Preview mode. Requests are not sent to HR or saved to a server. Please use sample information.</span></div>
      <form onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label htmlFor="hr-category">Query category</label>
          <select id="hr-category" ref={categoryInput} value={fields.category} required {...errorProps("category")}
            onChange={(event) => {
              setFields((previous) => ({ ...previous, category: event.target.value, topic: "" }));
              setErrors((previous) => ({ ...previous, category: undefined, topic: undefined }));
            }}>
            <option value="">Select a category</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          {errorMessage("category")}
        </div>
        {topics.length > 0 && (
          <div className={styles.field}>
            <label htmlFor="hr-topic">Specific concern</label>
            <select id="hr-topic" value={fields.topic} required {...errorProps("topic")} onChange={(event) => update("topic", event.target.value)}>
              <option value="">Select a topic</option>
              {topics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
            </select>
            {errorMessage("topic")}
          </div>
        )}
        <div className={styles.field}>
          <label htmlFor="hr-subject">Subject</label>
          <input id="hr-subject" value={fields.subject} maxLength={120} placeholder="Briefly describe your request" required {...errorProps("subject")}
            onChange={(event) => update("subject", event.target.value)} />
          {errorMessage("subject")}
        </div>
        <div className={styles.field}>
          <label htmlFor="hr-description">Describe your concern</label>
          <textarea id="hr-description" value={fields.description} maxLength={3000} required {...errorProps("description")}
            placeholder="Share the relevant details and what assistance you need. Avoid passwords, IDs and other sensitive information."
            onChange={(event) => update("description", event.target.value)} />
          <p className={styles.hint}>{fields.description.length.toLocaleString("en-US")} / 3,000 characters</p>
          {errorMessage("description")}
        </div>
        <fieldset className={styles.fieldset}>
          <legend>How would you like to submit?</legend>
          <div className={styles.modeOptions}>
            <label className={styles.modeOption}>
              <input type="radio" name="mode" checked={fields.mode === "anonymous"} onChange={() => {
                setFields((previous) => ({ ...previous, mode: "anonymous", name: "", email: "" }));
                setErrors((previous) => ({ ...previous, email: undefined }));
              }} />
              <span><strong>Anonymous</strong><small>Leave out your contact details.</small></span>
            </label>
            <label className={styles.modeOption}>
              <input type="radio" name="mode" checked={fields.mode === "contact"} onChange={() => update("mode", "contact")} />
              <span><strong>Include contact details</strong><small>Provide a way for HR to follow up.</small></span>
            </label>
          </div>
          <p className={styles.hint}>Avoid identifying details in your message if you wish to remain anonymous. Production privacy controls are not yet connected.</p>
        </fieldset>
        {fields.mode === "contact" && <>
          <div className={styles.field}>
            <label htmlFor="hr-name">Full name <span className={styles.optional}>(optional)</span></label>
            <input id="hr-name" value={fields.name} maxLength={100} autoComplete="name" placeholder="Your name" onChange={(event) => update("name", event.target.value)} />
          </div>
          <div className={styles.field}>
            <label htmlFor="hr-email">Email address</label>
            <input id="hr-email" name="email" type="email" value={fields.email} maxLength={254} autoComplete="email" placeholder="you@example.com" required {...errorProps("email")}
              onChange={(event) => update("email", event.target.value)} />
            {errorMessage("email")}
          </div>
        </>}
        <div className={styles.actions}><button className={styles.primary} type="submit"><Send aria-hidden="true" size={18} /> Submit demo request</button></div>
      </form>
    </section>
  );
}
