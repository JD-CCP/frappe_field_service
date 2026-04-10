"""
Field Services — Install & Setup
Runs after install and after every migration (`bench migrate`).
Creates:
  - Custom Fields on Task
  - Shift Types (Day, Night, On Call)
  - Whitelisted API endpoints (via hooks)
"""

import frappe
import os
import json
from frappe import _


# ---------------------------------------------------------------------------
# Entry points called from hooks.py
# ---------------------------------------------------------------------------


def after_install():
	"""Called once when the app is first installed."""
	setup_custom_fields()
	setup_shift_types()
	setup_workspace()
	setup_roles()
	setup_property_setters()
	frappe.db.commit()
	print("✓ Field Services app installed successfully!")


def after_migrate():
	"""Called after every `bench migrate`. Idempotent."""
	setup_custom_fields()
	setup_workspace()
	setup_roles()
	setup_property_setters()
	sync_team_memberships()
	frappe.db.commit()
	print("✓ Field Services post-migrate setup complete.")


def setup_workspace(*args, **kwargs):
	"""Set up or refresh the Field Services workspace."""

	workspace_file = frappe.get_app_path(
		"field_services",
		"field_services",
		"workspace",
		"field_services",
		"field_services.json",
	)

	if not os.path.exists(workspace_file):
		print(f"Workspace file not found: {workspace_file}")
		return

	with open(workspace_file, "r") as f:
		workspace_data = json.load(f)

	# Normalize content field
	content = workspace_data.get("content") or "[]"
	if isinstance(content, list):
		content = json.dumps(content)
	elif isinstance(content, str):
		try:
			loaded = json.loads(content)
			if not isinstance(loaded, list):
				content = "[]"
		except Exception:
			content = "[]"
	else:
		content = "[]"
	workspace_data["content"] = content

	if frappe.db.exists("Workspace", "Field Services"):
		doc = frappe.get_doc("Workspace", "Field Services")
	else:
		doc = frappe.get_doc(workspace_data)

	for key, value in workspace_data.items():
		if key in {
			"doctype", "name", "links", "shortcuts", "charts",
			"creation", "modified", "modified_by", "owner",
		}:
			continue
		setattr(doc, key, value)

	doc.set("links", [])
	doc.set("shortcuts", [])
	for link in workspace_data.get("links", []):
		doc.append("links", link)
	for shortcut in workspace_data.get("shortcuts", []):
		doc.append("shortcuts", shortcut)

	doc.flags.ignore_links = True
	doc.flags.ignore_permissions = True
	doc.flags.ignore_version = True
	doc.flags.ignore_validate = True

	if doc.is_new():
		doc.insert(ignore_permissions=True)
	else:
		doc.save(ignore_permissions=True, ignore_version=True)

	print("✓ Workspace setup complete: Field Services")


# ---------------------------------------------------------------------------
# Custom Fields on Task
# ---------------------------------------------------------------------------

TASK_CUSTOM_FIELDS = [
	{
		"fieldname": "custom_technical_team",
		"label": "Technical Team",
		"fieldtype": "Link",
		"options": "Technical Team",
		"insert_after": "depends_on",
		"in_list_view": 0,
	},
	{
		"fieldname": "custom_job_type",
		"label": "Job Type",
		"fieldtype": "Select",
		"options": "\nData/Fibre Installation\nBreakdown/Callout\nMaintenance\nOther",
		"insert_after": "custom_technical_team",
		"in_list_view": 1,
	},
	{
		"fieldname": "custom_scheduled_start",
		"label": "Scheduled Start",
		"fieldtype": "Datetime",
		"insert_after": "exp_start_date",
		"in_list_view": 0,
	},
	{
		"fieldname": "custom_scheduled_end",
		"label": "Scheduled End",
		"fieldtype": "Datetime",
		"insert_after": "custom_scheduled_start",
		"in_list_view": 0,
	},
]


SHIFT_ASSIGNMENT_CUSTOM_FIELDS = [
	{
		"fieldname": "custom_technical_team",
		"label": "Technical Team",
		"fieldtype": "Link",
		"options": "Technical Team",
		"insert_after": "employee_name",
		"in_list_view": 0,
	},
]


EMPLOYEE_CUSTOM_FIELDS = [
	{
		"fieldname": "tl_team_memberships",
		"label": "Team Memberships",
		"fieldtype": "Table",
		"options": "Employee Team Assignment",
		"insert_after": "department",
		"read_only": 1,
		"description": "Auto-populated from Technical Team membership. Do not edit manually.",
	},
]


def setup_custom_fields():
	"""Create or update custom fields on the Task and Shift Assignment DocTypes."""
	
	# Task Custom Fields
	for field_def in TASK_CUSTOM_FIELDS:
		existing = frappe.db.exists(
			"Custom Field",
			{"dt": "Task", "fieldname": field_def["fieldname"]},
		)
		if existing:
			doc = frappe.get_doc("Custom Field", existing)
			for k, v in field_def.items():
				setattr(doc, k, v)
			doc.save(ignore_permissions=True)
			print(f"  ↻ Updated custom field Task.{field_def['fieldname']}")
		else:
			cf = frappe.get_doc(
				{
					"doctype": "Custom Field",
					"dt": "Task",
					**field_def,
				}
			)
			cf.insert(ignore_permissions=True)
			print(f"  ✓ Created custom field Task.{field_def['fieldname']}")
			
	# Shift Assignment Custom Fields
	for field_def in SHIFT_ASSIGNMENT_CUSTOM_FIELDS:
		existing = frappe.db.exists(
			"Custom Field",
			{"dt": "Shift Assignment", "fieldname": field_def["fieldname"]},
		)
		if existing:
			doc = frappe.get_doc("Custom Field", existing)
			for k, v in field_def.items():
				setattr(doc, k, v)
			doc.save(ignore_permissions=True)
			print(f"  ↻ Updated custom field Shift Assignment.{field_def['fieldname']}")
		else:
			cf = frappe.get_doc(
				{
					"doctype": "Custom Field",
					"dt": "Shift Assignment",
					**field_def,
				}
			)
			cf.insert(ignore_permissions=True)
			print(f"  ✓ Created custom field Shift Assignment.{field_def['fieldname']}")

	# Employee Custom Fields
	for field_def in EMPLOYEE_CUSTOM_FIELDS:
		existing = frappe.db.exists(
			"Custom Field",
			{"dt": "Employee", "fieldname": field_def["fieldname"]},
		)
		if existing:
			doc = frappe.get_doc("Custom Field", existing)
			for k, v in field_def.items():
				setattr(doc, k, v)
			doc.save(ignore_permissions=True)
			print(f"  ↻ Updated custom field Employee.{field_def['fieldname']}")
		else:
			cf = frappe.get_doc(
				{
					"doctype": "Custom Field",
					"dt": "Employee",
					**field_def,
				}
			)
			cf.insert(ignore_permissions=True)
			print(f"  ✓ Created custom field Employee.{field_def['fieldname']}")


def setup_property_setters():
	"""Set custom property setters, such as field_order."""
	property_setters = [
		{
			"doctype_or_field": "DocType",
			"doctype": "Shift Assignment",
			"property": "field_order",
			"value": json.dumps([
				"shift_details_section",
				"shift_type",
				"shift_location",
				"status",
				"column_break_brkq",
				"start_date",
				"end_date",
				"shift_request",
				"shift_schedule_assignment",
				"employee_details_section",
				"employee",
				"employee_name",
				"column_break_3",
				"company",
				"department",
				"amended_from"
			])
		}
	]
	
	for ps in property_setters:
		frappe.make_property_setter(ps)
		print(f"  ✓ Created Property Setter for {ps['doctype']} {ps['property']}")


# ---------------------------------------------------------------------------
# Sync Technical Team → Employee Team Assignments
# ---------------------------------------------------------------------------

def sync_team_memberships():
	"""Sync all Technical Team memberships to Employee Team Assignment child rows."""
	from field_services.field_services.doctype.technical_team.technical_team import sync_all_teams
	try:
		sync_all_teams()
	except Exception as e:
		print(f"  ⚠ Could not sync team memberships: {e}")


# ---------------------------------------------------------------------------
# Shift Types
# ---------------------------------------------------------------------------

SHIFT_TYPES = [
	{
		"shift_type": "Day Shift",
		"start_time": "08:00:00",
		"end_time": "17:00:00",
		"enable_auto_attendance": 1,
	},
	{
		"shift_type": "Night Shift",
		"start_time": "15:00:00",
		"end_time": "23:59:59",
		"enable_auto_attendance": 1,
	},
	{
		"shift_type": "On Call",
		"start_time": "00:00:00",
		"end_time": "23:59:00",
		"enable_auto_attendance": 0,
		"allow_check_out_after_shift_end_time": 0,
		"begin_check_in_before_shift_start_time": 0,
	},
	{
		"shift_type": "Custom",
		"start_time": "00:00:00",
		"end_time": "23:59:00",
		"enable_auto_attendance": 0,
		"allow_check_out_after_shift_end_time": 0,
		"begin_check_in_before_shift_start_time": 0,
	},
]


def setup_shift_types():
	"""Create standard shift types if they don't already exist."""
	for st in SHIFT_TYPES:
		name = st["shift_type"]
		if frappe.db.exists("Shift Type", name):
			print(f"  - Shift Type '{name}' already exists, skipping.")
			continue
		doc = frappe.get_doc(
			{
				"doctype": "Shift Type",
				"name": name,
				"start_time": st["start_time"],
				"end_time": st["end_time"],
				"enable_auto_attendance": st["enable_auto_attendance"],
				"allow_check_out_after_shift_end_time": st.get("allow_check_out_after_shift_end_time", 0),
				"begin_check_in_before_shift_start_time": st.get("begin_check_in_before_shift_start_time", 0),
			}
		)
		doc.insert(ignore_permissions=True)
		print(f"  ✓ Created Shift Type: {name}")


# ---------------------------------------------------------------------------
# Roles & Permissions
# ---------------------------------------------------------------------------

def setup_roles():
	"""Create Field Services Manager role and assign custom permissions to standard DocTypes."""
	if not frappe.db.exists("Role", "Field Services Manager"):
		frappe.get_doc({
			"doctype": "Role",
			"role_name": "Field Services Manager",
			"desk_access": 1
		}).insert(ignore_permissions=True)
		print("  ✓ Created Role: Field Services Manager")

	custom_perms = [
		{"parent": "Task", "role": "Field Services Manager", "permlevel": 0, "read": 1, "write": 1, "create": 1, "submit": 1, "cancel": 1, "amend": 1},
		{"parent": "Shift Assignment", "role": "Field Services Manager", "permlevel": 0, "read": 1, "write": 1, "create": 1, "submit": 1, "cancel": 1, "amend": 1},
		{"parent": "Shift Type", "role": "Field Services Manager", "permlevel": 0, "read": 1, "write": 0, "create": 0},
		{"parent": "Employee", "role": "Field Services Manager", "permlevel": 0, "read": 1, "write": 0, "create": 0},
		{"parent": "Project", "role": "Field Services Manager", "permlevel": 0, "read": 1, "write": 0, "create": 0},
	]

	for perm in custom_perms:
		existing = frappe.db.exists("Custom DocPerm", {"parent": perm["parent"], "role": perm["role"]})
		if not existing:
			name = frappe.generate_hash(length=10)
			frappe.db.sql(f"""
				INSERT INTO `tabCustom DocPerm` 
				(name, parent, parenttype, parentfield, role, permlevel, `read`, `write`, `create`, `submit`, `cancel`, `amend`)
				VALUES 
				('{name}', '{perm["parent"]}', 'DocType', 'permissions', '{perm["role"]}', {perm.get("permlevel", 0)}, {perm.get("read", 0)}, {perm.get("write", 0)}, {perm.get("create", 0)}, {perm.get("submit", 0)}, {perm.get("cancel", 0)}, {perm.get("amend", 0)})
			""")
			print(f"  ✓ Created Custom DocPerm via SQL for {perm['parent']}")
		else:
			frappe.db.sql(f"""
				UPDATE `tabCustom DocPerm`
				SET `read`={perm.get("read", 0)}, `write`={perm.get("write", 0)}, `create`={perm.get("create", 0)}, `submit`={perm.get("submit", 0)}, `cancel`={perm.get("cancel", 0)}, `amend`={perm.get("amend", 0)}
				WHERE name='{existing}'
			""")
			print(f"  ↻ Updated Custom DocPerm via SQL for {perm['parent']}")
	
	frappe.clear_cache()

