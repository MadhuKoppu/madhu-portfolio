// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/contact-form";

vi.mock("@/components/analytics", () => ({ trackEvent: vi.fn() }));

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Name"), "Alex Reviewer");
  await user.type(screen.getByLabelText("Email"), "alex@example.com");
  await user.type(
    screen.getByLabelText(/message/i),
    "Hello Madhu, I would like to talk about a role.",
  );
  await user.click(screen.getByRole("button", { name: /send/i }));
}

describe("ContactForm", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("shows success and clears the form when Formspree accepts the message", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 })),
    );
    render(<ContactForm endpoint="https://formspree.io/f/test" />);
    await fillAndSubmit();

    expect(
      await screen.findByText("Message sent. Thanks for reaching out!"),
    ).toBeTruthy();
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("");
  });

  it("shows an error when Formspree rejects the message", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ error: "nope" }), { status: 422 }),
        ),
    );
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<ContactForm endpoint="https://formspree.io/f/test" />);
    await fillAndSubmit();

    expect(await screen.findByText(/couldn’t send your message/i)).toBeTruthy();
  });
});
