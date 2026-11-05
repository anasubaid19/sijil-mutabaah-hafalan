import { describe, expect, test } from "bun:test";
import { validationMessage } from "./validation-messages";

const valid: Partial<ValidityState> = {
	valueMissing: false,
	typeMismatch: false,
	rangeUnderflow: false,
	rangeOverflow: false,
	tooShort: false,
	tooLong: false,
	badInput: false,
	stepMismatch: false,
	patternMismatch: false,
};

function field(validity: Partial<ValidityState>, attrs: Record<string, string> = {}) {
	return {
		validity: { ...valid, ...validity } as ValidityState,
		type: attrs.type ?? "text",
		getAttribute: (name: string) => attrs[name] ?? null,
	};
}

describe("validationMessage", () => {
	test("required text field", () => {
		expect(validationMessage(field({ valueMissing: true }))).toBe(
			"Kolom ini wajib diisi.",
		);
	});

	test("required select", () => {
		expect(
			validationMessage(field({ valueMissing: true }, { type: "select-one" })),
		).toBe("Pilih salah satu opsi.");
	});

	test("number out of range uses the field's bounds", () => {
		expect(
			validationMessage(field({ rangeUnderflow: true }, { type: "number", min: "1" })),
		).toBe("Nilai minimal 1.");
		expect(
			validationMessage(field({ rangeOverflow: true }, { type: "number", max: "30" })),
		).toBe("Nilai maksimal 30.");
	});

	test("too short uses minlength", () => {
		expect(validationMessage(field({ tooShort: true }, { minlength: "8" }))).toBe(
			"Minimal 8 karakter.",
		);
	});

	test("email type mismatch", () => {
		expect(
			validationMessage(field({ typeMismatch: true }, { type: "email" })),
		).toBe("Masukkan alamat email yang valid.");
	});

	test("valid field has no message", () => {
		expect(validationMessage(field({}))).toBe("");
	});
});
