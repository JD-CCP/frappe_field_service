"""
Whitelisted API endpoints for the Field Dispatch Board page.
"""

import frappe
from frappe import _
from frappe.utils import today


@frappe.whitelist()
def get_dispatch_board_data(start_date=None, end_date=None, team=None):
	"""
	Returns Task records that have a custom_technical_team and
	custom_scheduled_start/end, for use by the Gantt dispatch board.
	"""
	filters = {
		"custom_technical_team": ("is", "set"),
		"custom_scheduled_start": ("is", "set"),
		"custom_scheduled_end": ("is", "set"),
		"docstatus": ("<", 2),
	}

	if team:
		filters["custom_technical_team"] = team

	if start_date:
		filters["custom_scheduled_end"] = (">=", start_date)

	if end_date:
		if "custom_scheduled_start" not in filters or not start_date:
			filters["custom_scheduled_start"] = ("<=", end_date)
		else:
			filters["custom_scheduled_start"] = ("between", [start_date, end_date])

	tasks = frappe.get_all(
		"Task",
		filters=filters,
		fields=[
			"name",
			"subject",
			"status",
			"custom_technical_team",
			"custom_job_type",
			"custom_scheduled_start",
			"custom_scheduled_end",
			"project",
		],
		order_by="custom_scheduled_start asc",
	)

	return tasks


@frappe.whitelist()
def get_on_call_today():
	"""
	Returns a list of Shift Assignments where shift_type = 'On Call'
	and the assignment date covers today.
	"""
	today_date = today()

	on_call = frappe.db.sql(
		"""
		SELECT
			sa.employee,
			sa.employee_name,
			sa.shift_type,
			sa.start_date,
			sa.end_date,
			e.image as employee_image
		FROM `tabShift Assignment` sa
		LEFT JOIN `tabEmployee` e ON e.name = sa.employee
		WHERE
			sa.shift_type = 'On Call'
			AND sa.start_date <= %(today)s
			AND (sa.end_date IS NULL OR sa.end_date >= %(today)s)
			AND sa.status = 'Active'
			AND sa.docstatus = 1
		ORDER BY sa.employee_name ASC
		""",
		{"today": today_date},
		as_dict=True,
	)

	return on_call


@frappe.whitelist()
def get_technical_teams():
	"""Returns all active Technical Teams with their members."""
	teams = frappe.get_all(
		"Technical Team",
		filters={"is_active": 1},
		fields=["name", "team_name", "team_lead"],
		order_by="team_name asc",
	)

	for team in teams:
		team["members"] = frappe.get_all(
			"Technical Team Member",
			filters={"parent": team["name"]},
			fields=["employee", "employee_name"],
		)

	return teams


@frappe.whitelist()
def get_calendar_data(start_date=None, end_date=None, team=None, project=None):
	"""
	Returns Task records for the team calendar view.
	Filters by date range, optional team, and optional project.
	"""
	filters = {
		"custom_technical_team": ("is", "set"),
		"custom_scheduled_start": ("is", "set"),
		"custom_scheduled_end": ("is", "set"),
		"docstatus": ("<", 2),
	}

	if team:
		filters["custom_technical_team"] = team

	if project:
		filters["project"] = project

	if start_date:
		filters["custom_scheduled_end"] = (">=", start_date)

	if end_date:
		filters["custom_scheduled_start"] = ("<=", end_date)

	tasks = frappe.get_all(
		"Task",
		filters=filters,
		fields=[
			"name",
			"subject",
			"status",
			"custom_technical_team",
			"custom_job_type",
			"custom_scheduled_start",
			"custom_scheduled_end",
			"project",
		],
		order_by="custom_scheduled_start asc",
	)

	return tasks
