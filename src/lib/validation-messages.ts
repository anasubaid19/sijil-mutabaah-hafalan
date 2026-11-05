type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface FieldLike {
	validity: ValidityState;
	type: string;
	getAttribute(name: string): string | null;
}

/** Indonesian text for the browser's built-in constraint validation, or "" when valid. */
export function validationMessage(field: FieldLike): string {
	const v = field.validity;
	if (v.valueMissing) {
		if (field.type.startsWith("select")) return "Pilih salah satu opsi.";
		if (field.type === "checkbox") return "Centang kotak ini untuk melanjutkan.";
		return "Kolom ini wajib diisi.";
	}
	if (v.typeMismatch) {
		if (field.type === "email") return "Masukkan alamat email yang valid.";
		if (field.type === "url") return "Masukkan alamat web yang valid.";
		return "Format isian tidak sesuai.";
	}
	if (v.badInput) return "Masukkan angka yang valid.";
	if (v.rangeUnderflow) return `Nilai minimal ${field.getAttribute("min")}.`;
	if (v.rangeOverflow) return `Nilai maksimal ${field.getAttribute("max")}.`;
	if (v.tooShort) return `Minimal ${field.getAttribute("minlength")} karakter.`;
	if (v.tooLong) return `Maksimal ${field.getAttribute("maxlength")} karakter.`;
	if (v.stepMismatch) return "Masukkan bilangan bulat.";
	if (v.patternMismatch) {
		return field.getAttribute("title") || "Format isian tidak sesuai.";
	}
	return "";
}

function isFormField(target: EventTarget | null): target is FormField {
	return (
		target instanceof HTMLInputElement ||
		target instanceof HTMLSelectElement ||
		target instanceof HTMLTextAreaElement
	);
}

/**
 * Replaces the browser's (often English) validation bubbles with Indonesian text
 * for every form in the app. Returns a cleanup function.
 */
export function installIndonesianValidation(): () => void {
	const onInvalid = (event: Event) => {
		const field = event.target;
		if (!isFormField(field)) return;
		// Clear first so validity reflects the real constraint, not our previous message.
		field.setCustomValidity("");
		// validity.valid, not checkValidity(): the latter fires another "invalid" event.
		if (field.validity.valid) return;
		field.setCustomValidity(validationMessage(field));
	};
	const onChange = (event: Event) => {
		if (isFormField(event.target)) event.target.setCustomValidity("");
	};

	document.addEventListener("invalid", onInvalid, true);
	document.addEventListener("input", onChange, true);
	document.addEventListener("change", onChange, true);
	return () => {
		document.removeEventListener("invalid", onInvalid, true);
		document.removeEventListener("input", onChange, true);
		document.removeEventListener("change", onChange, true);
	};
}
