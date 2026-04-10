# Copyright (c) 2026, JDV and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document


class TechnicalTeam(Document):
	def validate(self):
		self.validate_team_lead_is_member()

	def on_update(self):
		self.sync_employee_team_assignments()

	def on_trash(self):
		self.remove_employee_team_assignments()

	def validate_team_lead_is_member(self):
		"""Optionally warn if team lead is not in the members table"""
		if not self.team_lead:
			return
		member_employees = [m.employee for m in self.team_members]
		if self.team_lead not in member_employees:
			frappe.msgprint(
				frappe._("Team Lead {0} is not listed in Team Members. Consider adding them.").format(
					self.team_lead
				),
				indicator="orange",
				alert=True,
			)

	def sync_employee_team_assignments(self):
		"""
		Sync Employee Team Assignment child rows on each member's Employee record.
		Called on every save — ensures the HRMS Shift Assignment Tool sees
		up-to-date team membership for this team.
		"""
		current_members = {m.employee for m in self.team_members}

		# Get all employees who previously had an assignment for this team
		old_assignments = frappe.get_all(
			"Employee Team Assignment",
			filters={
				"team": self.name,
				"parenttype": "Employee",
				"parentfield": "tl_team_memberships",
			},
			fields=["parent"],
		)
		old_members = {a["parent"] for a in old_assignments}

		# Remove assignments for employees no longer on this team
		removed = old_members - current_members
		for emp_id in removed:
			_remove_team_from_employee(emp_id, self.name)

		# Add assignments for new members
		added = current_members - old_members
		for emp_id in added:
			_add_team_to_employee(emp_id, self.name, self.team_name)

	def remove_employee_team_assignments(self):
		"""Remove all Employee Team Assignment rows for this team (on team deletion)."""
		frappe.db.delete("Employee Team Assignment", {
			"team": self.name,
			"parenttype": "Employee",
			"parentfield": "tl_team_memberships",
		})


def _add_team_to_employee(employee_id, team_id, team_name):
	"""Add a team assignment row to an employee's tl_team_memberships child table."""
	# Check if already exists
	exists = frappe.db.exists("Employee Team Assignment", {
		"parent": employee_id,
		"parenttype": "Employee",
		"parentfield": "tl_team_memberships",
		"team": team_id,
	})
	if exists:
		return

	emp = frappe.get_doc("Employee", employee_id)
	emp.append("tl_team_memberships", {
		"team": team_id,
		"team_name": team_name,
	})
	emp.flags.ignore_permissions = True
	emp.flags.ignore_validate = True
	emp.flags.ignore_mandatory = True
	emp.save(ignore_permissions=True)


def _remove_team_from_employee(employee_id, team_id):
	"""Remove a specific team assignment row from an employee."""
	frappe.db.delete("Employee Team Assignment", {
		"parent": employee_id,
		"parenttype": "Employee",
		"parentfield": "tl_team_memberships",
		"team": team_id,
	})


def sync_all_teams():
	"""Re-save all active Technical Teams to sync Employee Team Assignments."""
	teams = frappe.get_all("Technical Team", filters={"is_active": 1}, pluck="name")
	for t in teams:
		doc = frappe.get_doc("Technical Team", t)
		doc.save(ignore_permissions=True)
		print(f"  Synced: {t} ({len(doc.team_members)} members)")
	frappe.db.commit()
	print(f"Done! Synced {len(teams)} teams.")
