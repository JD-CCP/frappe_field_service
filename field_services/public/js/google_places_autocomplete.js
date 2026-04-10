// Google Places autocomplete for address-like fields across the desk.

(() => {
	window.google_places_autocomplete_loaded = true;
	console.log("[places] autocomplete script loaded");

	const state = {
		api_key: null,
		api_key_promise: null,
		script_promise: null,
		disabled: false,
		warned: {},
	};

	const ALLOWED_COUNTRIES = ["AO", "BW", "LS", "MW", "MZ", "NA", "SZ", "ZA", "ZM", "ZW"];

	const excluded_fieldnames = new Set([
		"email_address",
		"address_title",
		"address_type",
		"address_display",
		"ip_address",
		"mac_address",
	]);

	const get_normalized = (value) => (value || "").toLowerCase();

	const warn_once = (key, message) => {
		if (state.warned[key]) return;
		state.warned[key] = true;
		console.warn(message);
		if (frappe?.show_alert) {
			frappe.show_alert({ message, indicator: "orange" });
		}
	};

	window.gm_authFailure = () => {
		warn_once(
			"places_auth_failure",
			"Google Maps auth failure: check API key validity, billing, and HTTP referrer restrictions."
		);
	};

	const is_address_field = (df) => {
		if (!df) return false;
		const fieldtype = df.fieldtype;
		if (!["Data", "Small Text", "Text", "Long Text"].includes(fieldtype)) return false;
		if (df.read_only || df.hidden) return false;
		if (["Email", "Phone", "URL", "IBAN", "Barcode"].includes(df.options)) return false;

		const fieldname = get_normalized(df.fieldname);
		const label = get_normalized(df.label);
		if (excluded_fieldnames.has(fieldname)) return false;
		if (fieldname.includes("email") || label.includes("email")) return false;
		if (fieldname.includes("ip_address") || label.includes("ip address")) return false;
		if (fieldname.includes("mac_address") || label.includes("mac address")) return false;

		const data_match =
			fieldtype === "Data" &&
			(fieldname === "address" ||
				fieldname === "site_address" ||
				fieldname.endsWith("_address") ||
				fieldname.includes("address_line"));
		const text_match =
			fieldtype !== "Data" &&
			(fieldname.includes("address") || label.includes("address") || label.includes("street"));

		return data_match || text_match;
	};

	const get_docfield_for_input = (input) => {
		const fieldname = input?.dataset?.fieldname;
		const doctype = input?.dataset?.doctype || (cur_frm && cur_frm.doctype);
		if (!fieldname || !doctype) return null;
		return frappe.meta.get_docfield(doctype, fieldname);
	};

	const get_target_context = (input) => {
		const fieldname = input?.dataset?.fieldname || null;
		const doctype = input?.dataset?.doctype || (cur_frm && cur_frm.doctype) || null;
		let docname = null;
		const grid_row = input?.closest(".grid-row");
		if (grid_row?.dataset?.name) {
			docname = grid_row.dataset.name;
		} else if (cur_frm) {
			docname = cur_frm.docname;
		}
		return { doctype, docname, fieldname };
	};

	const set_doc_value = (target, fieldname, value) => {
		if (!target?.doctype || !target?.docname || !fieldname) return;
		if (value === null || value === undefined || value === "") return;
		if (!frappe.meta.has_field(target.doctype, fieldname)) return;

		if (cur_frm && target.doctype === cur_frm.doctype && target.docname === cur_frm.docname) {
			cur_frm.set_value(fieldname, value);
		} else {
			frappe.model.set_value(target.doctype, target.docname, fieldname, value);
		}
	};

	const get_component = (components, type, key = "long_name") => {
		if (!components?.length) return null;
		const component = components.find((entry) => entry.types?.includes(type));
		return component ? component[key] || component.long_name || component.short_name : null;
	};

	const parse_place = (place) => {
		const components = place?.address_components || [];
		const street_number = get_component(components, "street_number");
		const route = get_component(components, "route");
		const subpremise = get_component(components, "subpremise");
		const premise = get_component(components, "premise");

		let line1_base = [street_number, route].filter(Boolean).join(" ").trim();
		if (!line1_base && route) {
			line1_base = route;
		}

		const unit = subpremise || premise;
		let line1 = line1_base;
		if (unit) {
			line1 = line1_base ? `${unit}, ${line1_base}` : unit;
		}

		const suburb =
			get_component(components, "sublocality_level_1") ||
			get_component(components, "sublocality") ||
			get_component(components, "neighborhood");
		const city =
			get_component(components, "locality") ||
			get_component(components, "postal_town") ||
			get_component(components, "administrative_area_level_2");
		const state = get_component(components, "administrative_area_level_1");
		const country = get_component(components, "country");
		const pincode = get_component(components, "postal_code");

		return { line1, suburb, city, state, country, pincode };
	};

	const apply_place_values = (input, place) => {
		const target = get_target_context(input);
		const parsed = parse_place(place || {});
		const fallback_value = place?.formatted_address || place?.name || "";

		if (!target?.doctype || !target?.docname || !target?.fieldname) {
			if (fallback_value) {
				input.value = fallback_value;
				input.dispatchEvent(new Event("input", { bubbles: true }));
				input.dispatchEvent(new Event("change", { bubbles: true }));
			}
			return;
		}

		const values = {
			address_line1: parsed.line1 || fallback_value,
			address_line2: parsed.suburb,
			city: parsed.city,
			state: parsed.state,
			country: parsed.country,
			pincode: parsed.pincode,
		};

		const trigger_value = values[target.fieldname] || fallback_value;
		const updated_fields = new Set();

		if (trigger_value) {
			set_doc_value(target, target.fieldname, trigger_value);
			updated_fields.add(target.fieldname);
		}

		Object.entries(values).forEach(([fieldname, value]) => {
			if (!updated_fields.has(fieldname)) {
				set_doc_value(target, fieldname, value);
			}
		});
	};

	const get_api_key = () => {
		if (state.api_key) return Promise.resolve(state.api_key);
		if (state.disabled) return Promise.resolve(null);
		if (state.api_key_promise) return state.api_key_promise;

		state.api_key_promise = frappe
			.xcall("field_services.google_maps.get_places_api_key")
			.then((response) => {
				const api_key = response?.api_key || null;
				if (!response?.enabled || !api_key) {
					warn_once(
						"places_api_disabled",
						"Google Places autocomplete disabled: enable Google API and set an API key in Google Settings."
					);
					state.disabled = true;
					return null;
				}
				state.api_key = api_key;
				return api_key;
			})
			.catch(() => {
				warn_once("places_api_error", "Google Places autocomplete: failed to fetch API key.");
				state.disabled = true;
				return null;
			});

		return state.api_key_promise;
	};

	const ensure_places_library = () => {
		if (window.google?.maps?.places) return Promise.resolve(true);
		if (state.script_promise) return state.script_promise;

		state.script_promise = get_api_key().then((api_key) => {
			if (!api_key) return false;
			if (window.google?.maps?.places) return true;

			return new Promise((resolve) => {
				const script = document.createElement("script");
				script.async = true;
				script.defer = true;
				script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
					api_key
				)}&libraries=places`;
				script.onload = () => resolve(Boolean(window.google?.maps?.places));
				script.onerror = () => resolve(false);
				document.head.appendChild(script);
			});
		});

		return state.script_promise;
	};

	const attach_autocomplete = (input) => {
		if (!input || input.dataset.googlePlacesAttached || input.dataset.googlePlacesPending) return;

		const df = get_docfield_for_input(input);
		if (!is_address_field(df)) return;

		input.dataset.googlePlacesPending = "1";
		ensure_places_library().then((ready) => {
			if (!ready) {
				warn_once(
					"places_load_failed",
					"Google Places autocomplete: failed to load Google Maps Places library."
				);
				delete input.dataset.googlePlacesPending;
				return;
			}
			if (input.dataset.googlePlacesAttached) {
				delete input.dataset.googlePlacesPending;
				return;
			}

			const autocomplete = new google.maps.places.Autocomplete(input, {
				types: ["geocode"],
				fields: ["address_components", "formatted_address", "name"],
				componentRestrictions: ALLOWED_COUNTRIES.length
					? { country: ALLOWED_COUNTRIES }
					: undefined,
			});

			autocomplete.addListener("place_changed", () => {
				const place = autocomplete.getPlace() || {};
				apply_place_values(input, place);
			});

			input.dataset.googlePlacesAttached = "1";
			delete input.dataset.googlePlacesPending;
		});
	};

	$(document).on("focus", "input[data-fieldname], textarea[data-fieldname]", (event) => {
		const input = event.currentTarget;
		if (!input || input.readOnly || input.disabled) return;
		attach_autocomplete(input);
	});
})();
