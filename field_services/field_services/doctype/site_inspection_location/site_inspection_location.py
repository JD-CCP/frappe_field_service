# Copyright (c) 2025, JDV and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document


class SiteInspectionLocation(Document):
	def autoname(self):
		code = (self.location_code or "").strip()
		if not code:
			return

		code = code.replace(" ", "-").replace("/", "-").replace("\\", "-")
		inspection = (self.inspection or "").strip()
		if inspection:
			self.name = f"{inspection}-{code}"
		else:
			self.name = code

	def validate(self):
		self._validate_parent()
		self._validate_unique_code_per_inspection()
		self._normalize_cabinet_fields()

	def _allowed_root_types(self):
		if not self.inspection:
			return {"Campus"}
		scope = frappe.db.get_value("Site Inspection", self.inspection, "site_scope") or "Campus"
		scope = (scope or "Campus").strip()
		return {scope} if scope in {"Campus", "Building", "Floor", "Space"} else {"Campus"}

	def _validate_unique_code_per_inspection(self):
		if not self.inspection or not self.location_code:
			return

		existing_name = frappe.db.get_value(
			"Site Inspection Location",
			{"inspection": self.inspection, "location_code": self.location_code},
			"name",
		)
		if existing_name and existing_name != self.name:
			frappe.throw(f"Location code '{self.location_code}' already exists for this Site Inspection.")

	def _validate_parent(self):
		if not self.parent_location:
			if self.location_type not in self._allowed_root_types():
				allowed = ", ".join(sorted(self._allowed_root_types()))
				frappe.throw(f"Root location type must match Site Scope ({allowed}).")
			return

		if self.location_type == "Campus":
			frappe.throw("Campus locations cannot have a parent.")

		parent = frappe.get_doc("Site Inspection Location", self.parent_location)
		if parent.inspection != self.inspection:
			frappe.throw("Parent Location must belong to the same Site Inspection.")

		type_parent = {
			"Building": {"Campus"},
			"Floor": {"Building"},
			"Space": {"Floor"},
			"Cabinet": {"Space"},
		}
		if self.location_type in type_parent and parent.location_type not in type_parent[self.location_type]:
			expected = ", ".join(sorted(type_parent[self.location_type]))
			frappe.throw(f"{self.location_type} locations must be under: {expected}.")

	def _normalize_cabinet_fields(self):
		if self.location_type != "Cabinet":
			self.cabinet_size = None
			self.is_new = 0
			self.tray_qty = None
			self.fan_qty = None
			self.brush_panel_qty = None
			return

		if self.is_new:
			if self.tray_qty is None:
				self.tray_qty = 0
			if self.fan_qty is None:
				self.fan_qty = 0
			if self.brush_panel_qty is None:
				self.brush_panel_qty = 0
		else:
			self.tray_qty = None
			self.fan_qty = None
			self.brush_panel_qty = None
