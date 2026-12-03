"use client";

import { useEffect, useRef, useState } from "react";
import { parseRequestType, type RequestType } from "@/lib/enquiry";
import { EnquiryForm } from "./EnquiryForm";
import { Icon } from "./Icon";
import styles from "./QuoteDialog.module.css";

type Request = { type: RequestType; service: string | null };

const copy: Record<RequestType, { title: string; intro: string; submit: string }> = {
  quote: {
    title: "Request a quote",
    intro:
      "Tell us about your facility and we'll come back with a fixed-scope, fixed-fee quote within 48 hours.",
    submit: "Send request",
  },
  assessment: {
    title: "Book a free site assessment",
    intro:
      "Tell us about your site and we'll arrange a walk-through at a time that suits you. No cost, no obligation.",
    submit: "Request assessment",
  },
};

/**
 * The "Request a quote" pop-up.
 *
 * Every quote button on the page is an ordinary link to #contact, marked with
 * data-quote. Without JavaScript the link scrolls to the form in the contact
 * section. Once this component is running it catches those clicks and opens
 * the same form in a native <dialog>, so the visitor never loses their place.
 *
 *   data-quote="quote" | "assessment"   which wording to show
 *   data-service="Window cleaning"      optional: the service asked about
 */
export function QuoteDialog({ showPrivacyLink }: { showPrivacyLink: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [request, setRequest] = useState<Request>({ type: "quote", service: null });
  // A new key gives a fresh, empty form after a successful send.
  const [formKey, setFormKey] = useState(0);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const trigger = (event.target as Element | null)?.closest<HTMLElement>("[data-quote]");
      if (!trigger) return;

      event.preventDefault();
      triggerRef.current = trigger;
      setRequest({
        type: parseRequestType(trigger.dataset.quote),
        service: trigger.dataset.service ?? null,
      });
      dialogRef.current?.showModal();
    };
    // Capture phase: runs before the link's own handler, so next/link sees
    // the click is already handled and does not also jump to #contact.
    // Other handlers (such as closing the mobile menu) still run.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  const text = copy[request.type];

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label={text.title}
      onClose={() => {
        if (sent) {
          setFormKey((key) => key + 1);
          setSent(false);
        }
        triggerRef.current?.focus();
      }}
      // A click on the backdrop lands on the <dialog> element itself.
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      <div className={styles.body}>
        {!sent && <p className={styles.kicker}>Free, no obligation</p>}
        <EnquiryForm
          key={`${formKey}-${request.type}-${request.service ?? ""}`}
          tone="light"
          title={request.service ? "Get a quote" : text.title}
          intro={text.intro}
          submitLabel={text.submit}
          requestType={request.type}
          service={request.service}
          showPrivacyLink={showPrivacyLink}
          onSent={() => setSent(true)}
        />
        {sent && (
          <button
            type="button"
            className={`btn btn-dark ${styles.done}`}
            onClick={() => dialogRef.current?.close()}
          >
            Close
          </button>
        )}
      </div>
      <button
        type="button"
        className={styles.close}
        onClick={() => dialogRef.current?.close()}
        aria-label="Close"
      >
        <Icon name="close" strokeWidth={2} />
      </button>
    </dialog>
  );
}
