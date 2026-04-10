# Copyright (c) 2026, JDV and contributors
# For license information, please see license.txt
"""
Override class for the standard Task DocType.
Adds field-services-specific validation (double-booking prevention).
"""

import frappe
from frappe import _
from erpnext.projects.doctype.task.task import Task


class CustomTask(Task):
	def before_save(self):
		if hasattr(super(), 'before_save'):
			super().before_save()
		self.check_team_double_booking()

	def check_team_double_booking(self):
		"""
		Warn the dispatcher if the assigned Technical Team already has
		another Task that overlaps the requested time window.
		"""
		if not (self.get("custom_technical_team") and
				self.get("custom_scheduled_start") and
				self.get("custom_scheduled_end")):
			return

		conflicts = frappe.db.sql(
			"""
			SELECT name, subject, custom_scheduled_start, custom_scheduled_end
			FROM `tabTask`
			WHERE
				custom_technical_team = %(team)s
				AND name != %(self)s
				AND docstatus < 2
				AND custom_scheduled_start IS NOT NULL
				AND custom_scheduled_end IS NOT NULL
				AND custom_scheduled_start < %(end)s
				AND custom_scheduled_end > %(start)s
			""",
			{
				"team": self.custom_technical_team,
				"self": self.name or "new-task",
				"start": self.custom_scheduled_start,
				"end": self.custom_scheduled_end,
			},
			as_dict=True,
		)

		if conflicts:
			conflict_lines = "<br>".join(
				"• <b>{name}</b>: {subject} ({custom_scheduled_start} – {custom_scheduled_end})".format(
					**c
				)
				for c in conflicts
			)
			frappe.throw(
				_(
					"<b>Double-Booking Blocked:</b> Team <b>{team}</b> is already scheduled during this period:<br>{conflicts}"
				).format(team=self.custom_technical_team, conflicts=conflict_lines),
				title=_("Schedule Conflict"),
			)
