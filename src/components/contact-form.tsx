"use client";

import { useState } from "react";
import { contactFormSchema } from "@/content/contact.schema";
import { trackEvent } from "@/components/analytics";
import { Button } from "@/components/ui/button";

type FormStatus = { state: "idle" | "loading" | "success" | "error"; message: string };

export function ContactForm({ endpoint }: { endpoint?: string }) {
  const [status, setStatus] = useState<FormStatus>({
    state: "idle",
    message: "",
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // React clears event.currentTarget once the handler awaits, so keep the form.
    const form = event.currentTarget;
    const formData = new FormData(form);
    const values = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
      website: String(formData.get("website") ?? ""),
    };
    const validated = contactFormSchema.safeParse(values);
    if (!validated.success) {
      setStatus({
        state: "error",
        message:
          validated.error.issues[0]?.message ?? "Check the form fields and try again.",
      });
      return;
    }
    if (values.website) {
      setStatus({ state: "error", message: "We couldn’t send that message." });
      return;
    }
    if (!endpoint) {
      setStatus({
        state: "error",
        message: "The contact form is not configured. Please email Madhu directly.",
      });
      return;
    }

    setStatus({ state: "loading", message: "Sending your message…" });
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: validated.data.name,
          email: validated.data.email,
          message: validated.data.message,
        }),
      });
      if (!response.ok) {
        const errorBody = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(errorBody?.error ?? "Formspree rejected the message.");
      }
      form.reset();
      setStatus({
        state: "success",
        message: "Message sent. Thanks for reaching out!",
      });
      trackEvent("contact_sent");
    } catch (error) {
      console.error("Contact form submission failed:", error);
      setStatus({
        state: "error",
        message:
          "We couldn’t send your message. Please try again or email Madhu directly.",
      });
    }
  }

  return (
    <form className="form-layout" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="contact-name">Name</label>
        <input
          autoComplete="name"
          className="field"
          id="contact-name"
          maxLength={100}
          name="name"
          required
        />
      </div>
      <div className="form-field">
        <label htmlFor="contact-email">Email</label>
        <input
          autoComplete="email"
          className="field"
          id="contact-email"
          maxLength={254}
          name="email"
          required
          type="email"
        />
      </div>
      <div className="form-field">
        <label htmlFor="contact-message">Message</label>
        <textarea
          className="textarea-field"
          id="contact-message"
          maxLength={5000}
          minLength={10}
          name="message"
          required
          rows={6}
        />
      </div>
      <div aria-hidden="true" className="honeypot">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input autoComplete="off" id="contact-website" name="website" tabIndex={-1} />
      </div>
      <Button disabled={status.state === "loading"} type="submit">
        {status.state === "loading" ? "Sending…" : "Send message"}
      </Button>
      <p
        aria-live="polite"
        className="form-status"
        data-state={status.state}
        role={status.state === "error" ? "alert" : "status"}
      >
        {status.message}
      </p>
    </form>
  );
}
