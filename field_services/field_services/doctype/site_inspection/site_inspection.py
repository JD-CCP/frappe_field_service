# Copyright (c) 2025, JDV and contributors
# For license information, please see license.txt

import math

import frappe
from frappe.model.document import Document


def _add_material(materials, *, category, description, qty, uom=None, notes=None, source="Best Practice"):
	if not qty:
		return

	key = (category or "Other", (description or "").strip(), (uom or "").strip(), (source or "").strip(), (notes or "").strip())
	if key not in materials:
		materials[key] = 0.0
	materials[key] += float(qty)


def _ceildiv(n, d):
	return int(math.ceil(float(n) / float(d))) if d else 0


class SiteInspection(Document):
	def validate(self):
		self._validate_points()
		self._validate_task_locations()

	def _validate_points(self):
		for row in self.get("points") or []:
			if row.quantity is None:
				row.quantity = 0
			if row.quantity < 0:
				frappe.throw("Point quantity cannot be negative.")

			if row.location:
				location_type = frappe.db.get_value("Site Inspection Location", row.location, "location_type")
				if location_type and location_type != "Space":
					frappe.throw("Points can only be added against a Space location.")

	def _validate_task_locations(self):
		for row in self.get("inspection_tasks") or []:
			if not row.location:
				continue
			if not frappe.db.exists("Site Inspection Location", row.location):
				frappe.throw("Invalid task Location selected.")
			inspection = frappe.db.get_value("Site Inspection Location", row.location, "inspection")
			if inspection and inspection != self.name:
				frappe.throw("Task Location must belong to this Site Inspection.")

	@frappe.whitelist()
	def create_cabinet(
		self,
		parent_space,
		cabinet_code=None,
		cabinet_label=None,
		is_new=0,
		cabinet_size="Not specified",
		tray_qty=0,
		fan_qty=0,
		brush_panel_qty=0,
		notes=None,
	):
		if not parent_space:
			frappe.throw("Parent Space is required.")

		parent = frappe.get_doc("Site Inspection Location", parent_space)
		if parent.inspection != self.name:
			frappe.throw("Parent Space must belong to this Site Inspection.")
		if parent.location_type != "Space":
			frappe.throw("Cabinets can only be added under a Space.")

		cabinet_code = (cabinet_code or "").strip() or frappe.generate_hash(length=8).upper()
		cabinet_label = (cabinet_label or "").strip() or f"Cabinet {cabinet_code}"

		cab = frappe.new_doc("Site Inspection Location")
		cab.inspection = self.name
		cab.location_type = "Cabinet"
		cab.parent_location = parent.name
		cab.location_code = cabinet_code
		cab.location_label = cabinet_label
		cab.cabinet_size = cabinet_size or "Not specified"
		cab.is_new = int(is_new or 0)
		cab.tray_qty = int(tray_qty or 0) if cab.is_new else None
		cab.fan_qty = int(fan_qty or 0) if cab.is_new else None
		cab.brush_panel_qty = int(brush_panel_qty or 0) if cab.is_new else None
		cab.notes = notes
		cab.insert(ignore_permissions=True)

		return {"cabinet": cab.name}

	@frappe.whitelist()
	def generate_materials(self, overwrite=1):
		overwrite = int(overwrite or 0)
		if overwrite:
			self.set("materials", [])

		materials = {}

		points = self.get("points") or []
		routes = self.get("routes") or []
		tasks = self.get("inspection_tasks") or []

		cabinets = frappe.get_all(
			"Site Inspection Location",
			filters={"inspection": self.name, "location_type": "Cabinet"},
			fields=[
				"name",
				"cabinet_size",
				"location_code",
				"location_label",
				"is_new",
				"tray_qty",
				"fan_qty",
				"brush_panel_qty",
			],
		)

		avg_run = float(self.avg_cable_run_m or 0) or 0.0
		copper_category = (self.standard_copper_category or "Cat6").strip()
		fibre_type = (self.standard_fibre_type or "OS2").strip()

		copper_point_types = {"data", "ap", "cctv", "other"}
		copper_points_total = 0
		copper_lengths_by_type = {}
		fibre_points = 0
		for row in points:
			qty = int(row.quantity or 0)
			point_type = (row.point_type or "").lower()
			cable_type = (getattr(row, "cable_type", None) or "").strip() or copper_category

			if point_type == "fibre" or cable_type.lower() == "fibre":
				fibre_points += qty
				continue

			if point_type and point_type not in copper_point_types:
				continue

			copper_points_total += qty
			cable_key = cable_type or copper_category
			copper_lengths_by_type[cable_key] = copper_lengths_by_type.get(cable_key, 0.0) + (qty * avg_run * 1.10)

		if copper_points_total:
			for cable_key, length_m in copper_lengths_by_type.items():
				_add_material(
					materials,
					category="Cabling",
					description=f"{cable_key} cable (m)",
					qty=length_m,
					notes="Includes ~10% slack; adjust for actual routes.",
				)
			_add_material(materials, category="Termination", description="Keystone jacks", qty=copper_points_total)
			_add_material(
				materials,
				category="Termination",
				description="Faceplates (dual)",
				qty=_ceildiv(copper_points_total, 2),
			)
			_add_material(
				materials,
				category="Termination",
				description="Patch panels (24-port)",
				qty=_ceildiv(copper_points_total, 24),
				notes="Best practice sizing; adjust for rack space and port count.",
			)
			_add_material(materials, category="Termination", description="Patch cords (rack end)", qty=copper_points_total)
			_add_material(materials, category="Termination", description="Patch cords (work area)", qty=copper_points_total)
			_add_material(
				materials,
				category="Consumables",
				description="Cable labels",
				qty=(copper_points_total * 2),
				notes="One each end; align with TIA-606 labelling scheme.",
			)

		if any((row.task_type or "") == "Trace and Label" for row in tasks) and not copper_points_total:
			_add_material(
				materials,
				category="Consumables",
				description="Cable labels",
				qty=1,
				notes="Trace and Label task selected; specify quantity once scope is confirmed.",
			)

		if fibre_points:
			_add_material(
				materials,
				category="Fibre",
				description=f"{fibre_type} fibre terminations (cores)",
				qty=fibre_points,
				notes="Enter cores/terminations required; adjust to cable core count.",
			)
			_add_material(
				materials,
				category="Fibre",
				description="Fibre patch panels (12-port equivalent)",
				qty=_ceildiv(fibre_points, 12),
			)
			_add_material(
				materials,
				category="Fibre",
				description="Fibre splice trays (12-splice equivalent)",
				qty=_ceildiv(fibre_points, 12),
			)
			_add_material(materials, category="Fibre", description="Fibre pigtails", qty=fibre_points)
			_add_material(materials, category="Fibre", description="Heat-shrink splice sleeves", qty=fibre_points)

		for cab in cabinets:
			size = (cab.get("cabinet_size") or "Not specified").strip()
			label = (cab.get("location_label") or cab.get("location_code") or cab.get("name")).strip()
			_add_material(
				materials,
				category="Cabinet/Rack",
				description=f"Cabinet/Rack ({size})",
				qty=1,
				notes=f"For {label}",
			)
			_add_material(materials, category="Cabinet/Rack", description="Brush panel (1U)", qty=1, notes=f"For {label}")
			_add_material(
				materials,
				category="Cabinet/Rack",
				description="Horizontal cable manager (1U)",
				qty=1,
				notes=f"For {label}",
			)
			if cab.get("is_new"):
				tray_qty = int(cab.get("tray_qty") or 0)
				fan_qty = int(cab.get("fan_qty") or 0)
				brush_qty = int(cab.get("brush_panel_qty") or 0)
				if tray_qty:
					_add_material(
						materials,
						category="Cabinet/Rack",
						description="Fibre splice trays",
						qty=tray_qty,
						notes=f"For {label}",
					)
				if fan_qty:
					_add_material(materials, category="Cabinet/Rack", description="Rack fans", qty=fan_qty, notes=f"For {label}")
				if brush_qty:
					_add_material(
						materials,
						category="Cabinet/Rack",
						description="Brush panel (1U)",
						qty=brush_qty,
						notes=f"Additional for {label}",
					)

		total_pipe_m = 0.0
		total_bends = 0
		pipe_materials = {"PVC": 0.0, "Galvanised": 0.0, "Other": 0.0, "Not specified": 0.0}
		pipe_sizes = {}

		for row in routes:
			route_type = (row.route_type or "").strip()
			surface = (getattr(row, "surface_type", None) or "").strip()
			if route_type == "Cable Tray" and (row.length_m or 0):
				_add_material(
					materials,
					category="Routing",
					description="Cable tray (m)",
					qty=(float(row.length_m or 0) * 1.05),
					notes="Includes ~5% waste; adjust to tray type and accessories.",
				)
				if surface == "Brick":
					_add_material(materials, category="Fixings", description="Wall plugs 6mm (pack)", qty=1, notes="Surface: Brick")
				if surface == "Drywall":
					_add_material(materials, category="Fixings", description="Drywall anchors (pack)", qty=1, notes="Surface: Drywall")
				continue
			if route_type == "Surface" and (row.length_m or 0):
				_add_material(
					materials,
					category="Routing",
					description="Trunking / surface conduit (m)",
					qty=(float(row.length_m or 0) * 1.05),
					notes="Includes ~5% waste; adjust to size and spec.",
				)
				if surface == "Brick":
					_add_material(materials, category="Fixings", description="Wall plugs 6mm (pack)", qty=1, notes="Surface: Brick")
				if surface == "Drywall":
					_add_material(materials, category="Fixings", description="Drywall anchors (pack)", qty=1, notes="Surface: Drywall")
				continue
			if route_type != "Pipe":
				continue
			length_m = float(row.length_m or 0)
			total_pipe_m += length_m
			total_bends += int(row.bends or 0)
			mat = (row.pipe_material or "Not specified").strip()
			if mat not in pipe_materials:
				pipe_materials[mat] = 0.0
			pipe_materials[mat] += length_m
			size = (row.pipe_size or "Not specified").strip()
			pipe_sizes[size] = pipe_sizes.get(size, 0.0) + length_m

		if total_pipe_m:
			for mat, length_m in pipe_materials.items():
				if not length_m:
					continue
				_add_material(
					materials,
					category="Routing",
					description=f"Pipe ({mat}) (m)",
					qty=(length_m * 1.05),
					notes="Includes ~5% waste; split by size if needed.",
				)
			for size, length_m in pipe_sizes.items():
				if not length_m:
					continue
				_add_material(materials, category="Routing", description=f"Pipe size: {size} (m)", qty=length_m)
			if total_bends:
				_add_material(materials, category="Routing", description="Pipe bends", qty=total_bends)
			_add_material(
				materials,
				category="Routing",
				description="Pipe couplings / joiners",
				qty=max(0, int(_ceildiv(total_pipe_m, 3))),
				notes="Rule of thumb; adjust to actual stick lengths and layout.",
			)
			_add_material(
				materials,
				category="Routing",
				description="Saddles / clamps",
				qty=max(0, int(_ceildiv(total_pipe_m, 1))),
				notes="Rule of thumb ~1 per meter; adjust to spec.",
			)
			# Fixings (best-effort) based on any pipe route surfaces present
			if any(((getattr(r, "surface_type", None) or "").strip() == "Brick") for r in routes):
				_add_material(materials, category="Fixings", description="Wall plugs 6mm (pack)", qty=1, notes="Surface: Brick")
			if any(((getattr(r, "surface_type", None) or "").strip() == "Drywall") for r in routes):
				_add_material(materials, category="Fixings", description="Drywall anchors (pack)", qty=1, notes="Surface: Drywall")

		if self.routing_required and not routes:
			_add_material(
				materials,
				category="Routing",
				description="Routing materials (to be confirmed)",
				qty=1,
				notes="Routing marked required but no route details entered yet.",
			)

		for (category, description, uom, source, notes), qty in sorted(materials.items(), key=lambda x: (x[0][0], x[0][1])):
			self.append(
				"materials",
				{
					"category": category,
					"description": description,
					"qty": round(qty, 3),
					"uom": uom or None,
					"source": source or "Best Practice",
					"notes": notes or None,
				},
			)

		return {"materials_count": len(self.get("materials") or [])}


@frappe.whitelist()
def get_builder_data(inspection):
	doc = frappe.get_doc("Site Inspection", inspection)
	locations = frappe.get_all(
		"Site Inspection Location",
		filters={"inspection": inspection},
		fields=[
			"name",
			"location_type",
			"location_code",
			"location_label",
			"parent_location",
			"cabinet_size",
			"is_new",
			"tray_qty",
			"fan_qty",
			"brush_panel_qty",
			"notes",
		],
		order_by="lft asc",
	)
	return {
		"inspection": doc.as_dict(),
		"locations": locations,
	}


@frappe.whitelist()
def create_location(
	inspection,
	location_type,
	location_code,
	location_label,
	parent_location=None,
	notes=None,
	custom_info=None,
):
	loc = frappe.new_doc("Site Inspection Location")
	loc.inspection = inspection
	loc.location_type = location_type
	loc.location_code = (location_code or "").strip() or frappe.generate_hash(length=6).upper()
	loc.location_label = (location_label or "").strip() or loc.location_code
	loc.parent_location = parent_location
	loc.notes = notes
	if hasattr(loc, "custom_info"):
		loc.custom_info = custom_info
	loc.insert(ignore_permissions=True)
	return {"location": loc.name}


@frappe.whitelist()
def add_point(
	inspection,
	location,
	quantity,
	cable_type=None,
	point_type=None,
	work_type="Install",
	notes=None,
	custom_info=None,
):
	doc = frappe.get_doc("Site Inspection", inspection)
	location_type = frappe.db.get_value("Site Inspection Location", location, "location_type")
	if location_type and location_type != "Space":
		frappe.throw("Points can only be added against a Space location.")

	cable_type = (cable_type or "").strip() or (doc.standard_copper_category or "Cat6")
	if not point_type:
		point_type = "Fibre" if cable_type.lower() == "fibre" else "Data"

	row = doc.append(
		"points",
		{
			"location": location,
			"work_type": work_type,
			"cable_type": cable_type,
			"point_type": point_type,
			"quantity": int(quantity or 0),
			"notes": notes,
			"custom_info": custom_info,
		},
	)
	doc.save(ignore_permissions=True)
	return {"point_row": row.name}


@frappe.whitelist()
def add_pathway(
	inspection,
	from_location,
	length_m,
	route_kind="PVC",
	bends=0,
	surface_type="Brick",
	notes=None,
	custom_info=None,
):
	doc = frappe.get_doc("Site Inspection", inspection)

	route_kind = (route_kind or "PVC").strip()
	route_type = "Other"
	pipe_material = "Not specified"
	pipe_size = "20mm"
	if route_kind in {"PVC", "Galvanised", "Galvanized"}:
		route_type = "Pipe"
		pipe_material = "PVC" if route_kind == "PVC" else "Galvanised"
	elif route_kind == "Tray":
		route_type = "Cable Tray"
	elif route_kind == "Trunking":
		route_type = "Surface"

	row = doc.append(
		"routes",
		{
			"from_location": from_location,
			"route_type": route_type,
			"pipe_material": pipe_material,
			"pipe_size": pipe_size,
			"surface_type": surface_type,
			"length_m": float(length_m or 0),
			"bends": int(bends or 0),
			"notes": notes,
			"custom_info": custom_info,
		},
	)
	doc.save(ignore_permissions=True)
	return {"route_row": row.name}
