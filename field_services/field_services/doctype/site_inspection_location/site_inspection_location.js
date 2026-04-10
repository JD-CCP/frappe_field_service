// Copyright (c) 2025, JDV and contributors
// For license information, please see license.txt

frappe.ui.form.on("Site Inspection Location", {
	refresh(frm) {
		if (frm.is_new() && frm.doc.inspection && !frm.doc.parent_location && !frm.doc.location_type) {
			frappe.db.get_value("Site Inspection", frm.doc.inspection, "site_scope", (r) => {
				const scope = r?.site_scope;
				if (scope && !frm.doc.location_type) {
					frm.set_value("location_type", scope);
				}
			});
		}

		frm.set_query("parent_location", () => {
			if (!frm.doc.inspection) return {};
			const type_to_parent = {
				Building: ["Campus"],
				Floor: ["Building"],
				Space: ["Floor"],
				Cabinet: ["Space"],
			};
			const allowed = type_to_parent[frm.doc.location_type] || null;
			const filters = { inspection: frm.doc.inspection };
			if (allowed) filters.location_type = ["in", allowed];
			return { filters };
		});
	},
	location_type(frm) {
		if (frm.doc.location_type !== "Cabinet") {
			frm.set_value("cabinet_size", null);
			frm.set_value("is_new", 0);
			frm.set_value("tray_qty", null);
			frm.set_value("fan_qty", null);
			frm.set_value("brush_panel_qty", null);
		} else if (!frm.doc.cabinet_size) {
			frm.set_value("cabinet_size", "Not specified");
		}
	},
	is_new(frm) {
		if (!frm.doc.is_new) {
			frm.set_value("tray_qty", null);
			frm.set_value("fan_qty", null);
			frm.set_value("brush_panel_qty", null);
		} else {
			if (frm.doc.tray_qty == null) frm.set_value("tray_qty", 0);
			if (frm.doc.fan_qty == null) frm.set_value("fan_qty", 0);
			if (frm.doc.brush_panel_qty == null) frm.set_value("brush_panel_qty", 0);
		}
	},
});
