frappe.ui.form.on('Shift Assignment', {
    custom_technical_team: function (frm) {
        if (!frm.doc.custom_technical_team) return;

        // Only need shift_type and start_date
        if (!frm.doc.start_date || !frm.doc.shift_type) {
            frappe.msgprint({
                title: __('Missing Information'),
                indicator: 'orange',
                message: __('Please select a Start Date and a Shift Type before selecting a team.')
            });
            frm.set_value('custom_technical_team', '');
            return;
        }

        // Fetch team members
        frappe.call({
            method: 'frappe.client.get',
            args: {
                doctype: 'Technical Team',
                name: frm.doc.custom_technical_team
            },
            callback: function (r) {
                if (!r.message || !r.message.team_members || !r.message.team_members.length) {
                    frappe.msgprint({
                        title: __('Empty Team'),
                        indicator: 'orange',
                        message: __('The selected Technical Team has no members.')
                    });
                    return;
                }

                let members = r.message.team_members;

                frappe.confirm(
                    __('Create shift assignments for all {0} members of {1}?',
                        [members.length, r.message.team_name]),
                    function () {
                        // Create shift assignments for ALL members via server API
                        frappe.show_alert({ message: __('Creating assignments for {0} members...', [members.length]), indicator: 'blue' });

                        let promises = members.map(member =>
                            frappe.call({
                                method: 'frappe.client.insert',
                                args: {
                                    doc: {
                                        doctype: 'Shift Assignment',
                                        employee: member.employee,
                                        shift_type: frm.doc.shift_type,
                                        start_date: frm.doc.start_date,
                                        end_date: frm.doc.end_date || null,
                                        status: frm.doc.status || 'Active',
                                        company: frm.doc.company,
                                        custom_technical_team: frm.doc.custom_technical_team
                                    }
                                }
                            })
                        );

                        Promise.all(promises).then((results) => {
                            let count = results.filter(r => r && r.message).length;
                            frappe.show_alert({
                                message: __('Successfully created {0} shift assignments.', [count]),
                                indicator: 'green'
                            });
                            // Navigate back to list view to see them
                            frappe.set_route('List', 'Shift Assignment');
                        }).catch(e => {
                            frappe.msgprint({
                                title: __('Error'),
                                indicator: 'red',
                                message: __('Some assignments failed. Check the error log for details.')
                            });
                            console.error(e);
                        });
                    },
                    function () {
                        // User clicked No — set the first member on current form
                        frm.set_value('employee', members[0].employee);
                    }
                );
            }
        });
    }
});
