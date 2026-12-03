import { describe, expect, it } from "vitest";
import { cleanEnquiry, parseRequestType, validateEnquiry, validateField } from "./enquiry";

const valid = {
  name: "Alex Nguyen",
  phone: "0412 345 678",
  email: "alex@example.com.au",
  message: "Two sites, after-hours access only.",
};

describe("validateEnquiry", () => {
  it("accepts a complete enquiry", () => {
    const result = validateEnquiry(valid);
    expect(result.ok).toBe(true);
  });

  it("trims whitespace", () => {
    const result = validateEnquiry({ ...valid, name: "  Alex Nguyen  ", message: "  Two sites, after hours.  " });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data).toEqual({ ...valid, message: "Two sites, after hours." });
  });

  it("treats missing fields as empty, so a hand-built request cannot skip a rule", () => {
    const result = validateEnquiry({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors).toEqual({
      name: "Enter your full name",
      phone: "Enter a contact number",
      email: "Enter your email address",
      message: "Tell us a little about what you need",
    });
  });

  it("reports every invalid field at once, one message each", () => {
    const result = validateEnquiry({ ...valid, name: "", email: "nope", phone: "1" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors)).toEqual(["name", "phone", "email"]);
  });

  it("normalises line breaks in the message", () => {
    const result = validateEnquiry({ ...valid, message: "Line one\r\nLine two\r\n" });
    expect(result.ok && result.data.message).toBe("Line one\nLine two");
  });
});

describe("name", () => {
  it.each(["Al", "Alex Nguyen", "José O'Brien-Smith", "李雷"])("accepts %j", (name) => {
    expect(validateField("name", name)).toBeNull();
  });

  it.each(["", "A", "12345", "---", "x".repeat(101)])("rejects %j", (name) => {
    expect(validateField("name", name)).not.toBeNull();
  });
});

describe("email", () => {
  it.each(["alex@example.com.au", "a.b+tag@sub.example.org", "x@y.co"])("accepts %j", (email) => {
    expect(validateField("email", email)).toBeNull();
  });

  it.each(["", "alex", "alex@", "@example.com", "alex@example", "alex@example.c", "a b@example.com", "alex@@example.com", `${"x".repeat(250)}@a.co`])(
    "rejects %j",
    (email) => {
      expect(validateField("email", email)).not.toBeNull();
    },
  );
});

describe("phone", () => {
  it.each(["0412 345 678", "(02) 9123 4567", "+61 412 345 678", "1300 639 436", "0291234567"])(
    "accepts %j",
    (phone) => {
      expect(validateField("phone", phone)).toBeNull();
    },
  );

  it.each(["", "12345", "call me", "0412 345 678 ext nine", "1".repeat(16), "0412-345-678-0412-345-678-0412345"])(
    "rejects %j",
    (phone) => {
      expect(validateField("phone", phone)).not.toBeNull();
    },
  );

  it("explains the problem in plain words", () => {
    expect(validateField("phone", "call me")).toBe("Use digits only, like 0412 345 678");
    expect(validateField("phone", "12345")).toBe("Enter a full phone number, like 0412 345 678");
  });
});

describe("requirement", () => {
  it("asks for enough detail to prepare a quote", () => {
    expect(validateField("message", "")).toBe("Tell us a little about what you need");
    expect(validateField("message", "Clean it")).toBe("Add a little more detail, so we can prepare");
    expect(validateField("message", "Weekly office clean")).toBeNull();
    expect(validateField("message", "x".repeat(2000))).toBeNull();
    expect(validateField("message", "x".repeat(2001))).toBe("Keep it under 2,000 characters");
  });
});

describe("parseRequestType", () => {
  it("keeps known values and falls back to a quote request", () => {
    expect(parseRequestType("assessment")).toBe("assessment");
    expect(parseRequestType("quote")).toBe("quote");
    expect(parseRequestType("")).toBe("quote");
    expect(parseRequestType("<script>")).toBe("quote");
    expect(parseRequestType(null)).toBe("quote");
  });
});

describe("cleanEnquiry", () => {
  it("returns every field as a trimmed string", () => {
    expect(cleanEnquiry({ name: "  A  " })).toEqual({
      name: "A",
      phone: "",
      email: "",
      message: "",
    });
  });
});
