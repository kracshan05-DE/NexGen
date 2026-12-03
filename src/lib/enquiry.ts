/*
 * The enquiry form's rules, in one place.
 *
 * The same functions run twice:
 *   - in the browser, as the visitor leaves each field, so mistakes are
 *     pointed out straight away in the page's own style;
 *   - on the server, when the form arrives, which is the check that counts.
 *     Anyone can skip the browser and post to the server directly.
 *
 * Because both sides call this file, the browser can never accept something
 * the server rejects, or show a different message for the same mistake. It
 * has no dependencies, so it adds almost nothing to the page's JavaScript.
 */

/** Fields the visitor types into, in the order they appear on the form. */
export const enquiryFields = ["name", "phone", "email", "message"] as const;

export type EnquiryField = (typeof enquiryFields)[number];
export type EnquiryValues = Record<EnquiryField, string>;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

/**
 * What the visitor clicked to open the form. Set by the page, not typed, so
 * an unknown value is corrected rather than reported as an error.
 */
export const requestTypes = ["quote", "assessment"] as const;
export type RequestType = (typeof requestTypes)[number];

export const requestTypeLabels: Record<RequestType, string> = {
  quote: "Quote request",
  assessment: "Site assessment",
};

export function parseRequestType(value: unknown): RequestType {
  return (requestTypes as readonly unknown[]).includes(value)
    ? (value as RequestType)
    : "quote";
}

/** A validated, cleaned enquiry. */
export type EnquiryInput = EnquiryValues & {
  requestType: RequestType;
  /** The service card the visitor started from, if any. Checked on the server. */
  service: string | null;
};

export const limits = {
  name: 100,
  email: 254,
  phone: 30,
  message: 2000,
} as const;

/** The shortest requirement that tells the team something useful. */
export const MESSAGE_MIN = 10;

/** Every field the visitor types into is required. */
export const requiredFields: readonly EnquiryField[] = enquiryFields;

// Something@something.tld, with no spaces. Deliberately not stricter: the only
// real proof an address works is that mail sent to it arrives.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARACTERS = /^[0-9+()\-\s]+$/;
const HAS_LETTER = /\p{L}/u;

/** Trims every field and normalises line breaks (browsers submit CRLF). */
export function cleanEnquiry(values: Partial<EnquiryValues>): EnquiryValues {
  const out = {} as EnquiryValues;
  for (const field of enquiryFields) {
    out[field] = (values[field] ?? "").replace(/\r\n?/g, "\n").trim();
  }
  return out;
}

/** Returns the problem with one field, or null if it is fine. Expects a cleaned value. */
export function validateField(field: EnquiryField, value: string): string | null {
  switch (field) {
    case "name":
      if (value.length < 2 || !HAS_LETTER.test(value)) return "Enter your full name";
      if (value.length > limits.name) return "Name is too long";
      return null;

    case "email":
      if (value.length === 0) return "Enter your email address";
      if (value.length > limits.email) return "Email address is too long";
      if (!EMAIL.test(value)) return "Enter a valid email address, like name@company.com.au";
      return null;

    case "phone": {
      if (value.length === 0) return "Enter a contact number";
      if (value.length > limits.phone) return "Phone number is too long";
      if (!PHONE_CHARACTERS.test(value)) return "Use digits only, like 0412 345 678";
      const digits = value.replace(/\D/g, "").length;
      if (digits < 8 || digits > 15) return "Enter a full phone number, like 0412 345 678";
      return null;
    }

    case "message":
      if (value.length === 0) return "Tell us a little about what you need";
      if (value.length < MESSAGE_MIN) return "Add a little more detail, so we can prepare";
      if (value.length > limits.message) return "Keep it under 2,000 characters";
      return null;
  }
}

export type ValidationResult =
  | { ok: true; data: EnquiryValues }
  | { ok: false; errors: EnquiryErrors; values: EnquiryValues };

/** Cleans and checks every typed field. */
export function validateEnquiry(raw: Partial<EnquiryValues>): ValidationResult {
  const values = cleanEnquiry(raw);
  const errors: EnquiryErrors = {};
  for (const field of enquiryFields) {
    const problem = validateField(field, values[field]);
    if (problem) errors[field] = problem;
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors, values };
  return { ok: true, data: values };
}

/* ---------- state returned by the server action ---------- */

export type EnquiryState =
  | { status: "idle" }
  | {
      status: "error";
      message: string;
      fieldErrors: EnquiryErrors;
      /** Echoed back so a failed submit never wipes what the visitor typed. */
      values: Partial<EnquiryValues>;
    }
  | { status: "success"; reference: string };

export const initialEnquiryState: EnquiryState = { status: "idle" };

/** The honeypot input's name. Real visitors never see or fill it. */
export const HONEYPOT_FIELD = "confirm_details";
