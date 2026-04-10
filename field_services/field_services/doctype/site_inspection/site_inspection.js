// Copyright (c) 2025, JDV and contributors
// For license information, please see license.txt

frappe.ui.form.on("Site Inspection", {
	refresh(frm) {
		if (!frm.doc.__islocal) {
			frm.add_custom_button(__("Open Builder"), () => {
				frappe.route_options = { inspection: frm.doc.name };
				frappe.set_route("site-inspection-builder");
			});

			frm.add_custom_button(__("Locations"), () => {
				frappe.set_route("List", "Site Inspection Location", { inspection: frm.doc.name });
			});

			frm.add_custom_button(__("Add Cabinet"), () => {
				const size_options = [
					"Not specified",
					"4U",
					"6U",
					"9U",
					"12U",
					"15U",
					"18U",
					"22U",
					"27U",
					"32U",
					"37U",
					"42U",
					"47U",
				].join("\n");

				const d = new frappe.ui.Dialog({
					title: __("Add Cabinet"),
					fields: [
						{
							fieldname: "parent_space",
							label: __("Parent Space"),
							fieldtype: "Link",
							options: "Site Inspection Location",
							reqd: 1,
						},
						{ fieldtype: "Column Break" },
						{
							fieldname: "is_new",
							label: __("New Cabinet"),
							fieldtype: "Check",
							default: 0,
						},
						{
							fieldname: "cabinet_size",
							label: __("Cabinet Size"),
							fieldtype: "Select",
							options: size_options,
							default: "Not specified",
						},
						{ fieldtype: "Section Break" },
						{
							fieldname: "cabinet_code",
							label: __("Cabinet Code"),
							fieldtype: "Data",
							description: __("TIA-606 style code (optional)"),
						},
						{
							fieldname: "cabinet_label",
							label: __("Cabinet Label"),
							fieldtype: "Data",
						},
						{ fieldtype: "Column Break" },
						{
							fieldname: "notes",
							label: __("Notes"),
							fieldtype: "Small Text",
						},
						{ fieldtype: "Section Break", label: __("Parts (new cabinets)") },
						{
							fieldname: "tray_qty",
							label: __("Splice Tray Qty"),
							fieldtype: "Int",
							default: 0,
							depends_on: "eval:doc.is_new",
						},
						{
							fieldname: "fan_qty",
							label: __("Fan Qty"),
							fieldtype: "Int",
							default: 0,
							depends_on: "eval:doc.is_new",
						},
						{
							fieldname: "brush_panel_qty",
							label: __("Brush Panel Qty"),
							fieldtype: "Int",
							default: 0,
							depends_on: "eval:doc.is_new",
						},
					],
					primary_action_label: __("Create"),
					primary_action: () => {
						const v = d.get_values();
						if (!v) return;
						frm.call("create_cabinet", v).then((r) => {
							const name = r?.message?.cabinet;
							if (name) {
								frappe.show_alert({ message: __("Created {0}", [name]), indicator: "green" });
								frappe.set_route("Form", "Site Inspection Location", name);
							}
						});
						d.hide();
					},
				});

				d.set_query("parent_space", () => ({
					filters: { inspection: frm.doc.name, location_type: "Space" },
				}));

				d.show();
			});

			frm.add_custom_button(__("Generate Materials"), () => {
				return frm.call("generate_materials", { overwrite: 1 }).then((r) => {
					const count = r?.message?.materials_count;
					if (typeof count === "number") {
						frappe.show_alert({ message: __("Generated {0} material rows", [count]), indicator: "green" });
					}
					frm.refresh_field("materials");
				});
			});
		}

		const location_filter = () => ({ filters: { inspection: frm.doc.name } });
		frm.set_query("location", "points", () => ({ filters: { inspection: frm.doc.name, location_type: "Space" } }));
		frm.set_query("from_location", "routes", location_filter);
		frm.set_query("to_location", "routes", location_filter);
		frm.set_query("location", "inspection_tasks", location_filter);

		frm.set_query("customer_address", () => {
			if (!frm.doc.customer) return {};
			return {
				query: "frappe.contacts.doctype.address.address.address_query",
				filters: { link_doctype: "Customer", link_name: frm.doc.customer },
			};
		});
	},

	customer(frm) {
		frm.set_value("customer_address", null);
		frm.set_value("customer_address_display", null);
	},

	customer_address(frm) {
		if (!frm.doc.customer_address) {
			frm.set_value("customer_address_display", null);
			return;
		}
		frm.set_value("site_address", null);
		frappe.call("frappe.contacts.doctype.address.address.get_address_display", {
			address: frm.doc.customer_address,
		}).then((r) => {
			const display = r?.message ? frappe.utils.strip_html(r.message) : null;
			frm.set_value("customer_address_display", display);
		});
	},
});
