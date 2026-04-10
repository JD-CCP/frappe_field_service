// Copyright (c) 2026, JDV and contributors
// For license information, please see license.txt

frappe.ui.form.on("Technical Team", {
    refresh(frm) {
        if (!frm.is_new()) {
            frm.add_custom_button(__("View Dispatch Board"), function () {
                frappe.set_route("field-dispatch");
            }, __("Actions"));
        }
    },

    team_lead(frm) {
        // Auto-add the team lead to members table if not already present
        if (!frm.doc.team_lead) return;
        const existing = (frm.doc.team_members || []).map(m => m.employee);
        if (!existing.includes(frm.doc.team_lead)) {
            frappe.db.get_value("Employee", frm.doc.team_lead, "employee_name").then(r => {
                let row = frm.add_child("team_members");
                row.employee = frm.doc.team_lead;
                row.employee_name = r.message.employee_name;
                frm.refresh_field("team_members");
            });
        }
    }
});
