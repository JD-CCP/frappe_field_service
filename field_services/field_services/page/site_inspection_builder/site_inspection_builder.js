frappe.pages["site-inspection-builder"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("Site Inspection Builder"),
		single_column: true,
	});

	wrapper.site_inspection_builder = new field_services.SiteInspectionBuilder({ wrapper, page });
};

frappe.pages["site-inspection-builder"].on_page_show = function (wrapper) {
	wrapper.site_inspection_builder?.on_show();
};

frappe.provide("field_services");

field_services.SiteInspectionBuilder = class SiteInspectionBuilder {
	constructor({ wrapper, page }) {
		this.wrapper = wrapper;
		this.page = page;
		this.inspection_name = null;
		this.data = null;
		this.expanded = new Set();

		this._build_layout();
		this._bind_actions();
	}

	on_show() {
		const route_opts = frappe.get_route_options() || {};
		if (route_opts.inspection && route_opts.inspection !== this.inspection_name) {
			this.inspection_field.set_value(route_opts.inspection);
			return;
		}
		if (this.inspection_name) this.refresh();
	}

	_build_layout() {
		this.inspection_field = this.page.add_field({
			fieldname: "inspection",
			label: __("Site Inspection"),
			fieldtype: "Link",
			options: "Site Inspection",
			reqd: 1,
			change: () => {
				this.inspection_name = this.inspection_field.get_value();
				if (this.inspection_name) this.refresh();
			},
		});

		this.page.set_primary_action(__("Generate BOM"), () => this.generate_bom(), "calculate");

		$(this.wrapper).find(".page-body").append(`
			<div class="fs-builder">
				<div class="fs-header card mb-3">
					<div class="card-body d-flex justify-content-between align-items-start">
						<div>
							<div class="h5 mb-1"><span data-role="title"></span></div>
							<div class="text-muted small" data-role="subtitle"></div>
						</div>
						<div class="text-right small text-muted" data-role="meta"></div>
					</div>
				</div>

				<div class="row">
					<div class="col-lg-8">
						<div class="card mb-3">
							<div class="card-header d-flex justify-content-between align-items-center">
								<b>${__("Inspection Details")}</b>
								<div data-role="root-actions"></div>
							</div>
							<div class="card-body" data-role="tree"></div>
						</div>
					</div>

					<div class="col-lg-4">
						<div class="card mb-3">
							<div class="card-header d-flex justify-content-between align-items-center">
								<b>${__("Bill of Materials (BOM)")}</b>
								<span class="badge badge-secondary" data-role="bom-count">0</span>
							</div>
							<div class="card-body p-0" data-role="bom"></div>
						</div>

						<div class="card">
							<div class="card-header"><b>${__("Standards / Assumptions")}</b></div>
							<div class="card-body small" data-role="standards"></div>
						</div>
					</div>
				</div>
			</div>
		`);

		this.$title = $(this.wrapper).find('[data-role="title"]');
		this.$subtitle = $(this.wrapper).find('[data-role="subtitle"]');
		this.$meta = $(this.wrapper).find('[data-role="meta"]');
		this.$rootActions = $(this.wrapper).find('[data-role="root-actions"]');
		this.$tree = $(this.wrapper).find('[data-role="tree"]');
		this.$bom = $(this.wrapper).find('[data-role="bom"]');
		this.$bomCount = $(this.wrapper).find('[data-role="bom-count"]');
		this.$standards = $(this.wrapper).find('[data-role="standards"]');
	}

	_bind_actions() {
		$(this.wrapper).on("click", "[data-action]", (e) => {
			const $btn = $(e.currentTarget);
			const action = $btn.attr("data-action");
			const node = $btn.attr("data-node");
			const childType = $btn.attr("data-child");
			if (!action) return;
			this._handle_action(action, node, childType);
		});
	}

	async refresh() {
		if (!this.inspection_name) return;
		this.page.set_indicator(__("Loading"), "blue");
		try {
			const r = await frappe.call("field_services.field_services.doctype.site_inspection.site_inspection.get_builder_data", {
				inspection: this.inspection_name,
			});
			this.data = r.message;
			this._render();
			this.page.set_indicator(__("Ready"), "green");
		} catch (e) {
			this.page.set_indicator(__("Error"), "red");
			throw e;
		}
	}

	_render() {
		const doc = this.data?.inspection || {};
		const title = doc.name ? `${__("Site Inspection")}: ${doc.name}` : __("Site Inspection Builder");
		this.$title.text(title);
		this.$subtitle.text(doc.customer ? `${__("Customer")}: ${doc.customer}` : "");
		this.$meta.html(
			[
				doc.inspector ? `<div>${frappe.utils.escape_html(doc.inspector)}</div>` : "",
				doc.inspection_date ? `<div>${frappe.utils.escape_html(doc.inspection_date)}</div>` : "",
			]
				.filter(Boolean)
				.join("")
		);

		this._render_root_actions(doc);
		this._render_tree();
		this._render_bom(doc);
		this._render_standards(doc);
	}

	_render_root_actions(doc) {
		const locations = this.data?.locations || [];
		if (locations.length) {
			this.$rootActions.html(
				`<button class="btn btn-sm btn-default" data-action="open-form">${__("Open Form")}</button>`
			);
			return;
		}
		const scope = doc.site_scope || "Campus";
		this.$rootActions.html(
			`<button class="btn btn-sm btn-primary" data-action="add-root">${__("Add")} ${__(scope)}</button>`
		);
	}

	_build_tree(locations) {
		const byParent = {};
		const nodesByName = {};
		(locations || []).forEach((l) => {
			nodesByName[l.name] = l;
			const parent = l.parent_location || "__root__";
			byParent[parent] = byParent[parent] || [];
			byParent[parent].push(l);
		});
		return { byParent, nodesByName };
	}

	_render_tree() {
		const locations = this.data?.locations || [];
		if (!locations.length) {
			this.$tree.html(
				`<div class="text-muted">${__("No inspection data yet. Use the button above to start.")}</div>`
			);
			return;
		}

		const { byParent } = this._build_tree(locations);
		const roots = byParent["__root__"] || [];
		roots.forEach((n) => this.expanded.add(n.name));

		const html = roots.map((n) => this._render_node(n, byParent, 0)).join("");
		this.$tree.html(html);
	}

	_render_node(node, byParent, level) {
		const children = byParent[node.name] || [];
		const isLeaf = ["Cabinet"].includes(node.location_type);
		const expanded = this.expanded.has(node.name);

		const indent = Math.min(level * 18, 90);
		const toggle =
			children.length && !isLeaf
				? `<button class="btn btn-xs btn-default mr-2" data-action="toggle" data-node="${node.name}">
						${expanded ? "▾" : "▸"}
					</button>`
				: `<span class="mr-2" style="display:inline-block;width:24px"></span>`;

		const title = `${frappe.utils.escape_html(node.location_label || node.location_code || node.name)}`;
		const typeBadge = node.location_type ? `<span class="text-muted small ml-2">(${node.location_type})</span>` : "";
		const meta = this._node_meta(node);
		const subtitle = `${typeBadge}${meta ? `<span class="text-muted small ml-2">${meta}</span>` : ""}`;

		const actions = this._node_actions(node);
		const childrenHtml =
			expanded && children.length
				? `<div class="mt-2 pl-2" style="border-left:2px solid var(--gray-100); margin-left:${indent}px">
						${children.map((c) => this._render_node(c, byParent, level + 1)).join("")}
					</div>`
				: "";

		return `
			<div class="mb-2" style="margin-left:${indent}px">
				<div class="d-flex align-items-center p-2 rounded border">
					${toggle}
					<div class="flex-grow-1">
						<span class="font-weight-bold">${title}</span>
						${subtitle}
					</div>
					<div class="btn-group btn-group-sm" role="group">
						${actions}
					</div>
				</div>
				${childrenHtml}
			</div>
		`;
	}

	_node_meta(node) {
		if (node.location_type === "Cabinet") {
			const size = node.cabinet_size ? frappe.utils.escape_html(node.cabinet_size) : __("Not specified");
			const status = node.is_new ? __("New") : __("Existing");
			return `(${size} - ${status})`;
		}
		if (node.location_type === "Space") {
			const doc = this.data?.inspection || {};
			const points = (doc.points || []).filter((p) => p.location === node.name);
			const pointCount = points.reduce((sum, p) => sum + (parseInt(p.quantity, 10) || 0), 0);
			const cabinets = (this.data?.locations || []).filter(
				(l) => l.location_type === "Cabinet" && l.parent_location === node.name
			);
			const routes = (doc.routes || []).filter((r) => r.from_location === node.name || r.to_location === node.name);
			return `• ${__("Points")}: ${pointCount} • ${__("Cabinets")}: ${cabinets.length} • ${__("Routes")}: ${routes.length}`;
		}
		return "";
	}

	_node_actions(node) {
		const t = node.location_type;
		if (t === "Campus") return `<button class="btn btn-default" data-action="add-child" data-node="${node.name}" data-child="Building">${__("Add Building")}</button>`;
		if (t === "Building") return `<button class="btn btn-default" data-action="add-child" data-node="${node.name}" data-child="Floor">${__("Add Floor")}</button>`;
		if (t === "Floor") return `<button class="btn btn-default" data-action="add-child" data-node="${node.name}" data-child="Space">${__("Add Space")}</button>`;
		if (t === "Space")
			return [
				`<button class="btn btn-default" data-action="add-points" data-node="${node.name}">${__("Points")}</button>`,
				`<button class="btn btn-default" data-action="add-cabinet" data-node="${node.name}">${__("Cabinet")}</button>`,
				`<button class="btn btn-default" data-action="add-pathway" data-node="${node.name}">${__("Pathway")}</button>`,
			].join("");
		return "";
	}

	async _handle_action(action, node, childType) {
		if (action === "toggle") {
			if (this.expanded.has(node)) this.expanded.delete(node);
			else this.expanded.add(node);
			this._render_tree();
			return;
		}
		if (action === "open-form") {
			frappe.set_route("Form", "Site Inspection", this.inspection_name);
			return;
		}
		if (action === "add-root") {
			const scope = this.data?.inspection?.site_scope || "Campus";
			await this._dialog_add_location({ parent: null, type: scope });
			return;
		}
		if (action === "add-child") {
			await this._dialog_add_location({ parent: node, type: childType });
			return;
		}
		if (action === "add-points") {
			await this._dialog_add_points(node);
			return;
		}
		if (action === "add-pathway") {
			await this._dialog_add_pathway(node);
			return;
		}
		if (action === "add-cabinet") {
			await this._dialog_add_cabinet(node);
			return;
		}
	}

	_dialog_add_location({ parent, type }) {
		return new Promise((resolve) => {
			const d = new frappe.ui.Dialog({
				title: __("Add {0}", [__(type)]),
				fields: [
					{ fieldname: "location_code", fieldtype: "Data", label: __("Code"), reqd: 1 },
					{ fieldname: "location_label", fieldtype: "Data", label: __("Label"), reqd: 1 },
					{ fieldname: "notes", fieldtype: "Small Text", label: __("Notes") },
				],
				primary_action_label: __("Create"),
				primary_action: async () => {
					const v = d.get_values();
					if (!v) return;
					await frappe.call("field_services.field_services.doctype.site_inspection.site_inspection.create_location", {
						inspection: this.inspection_name,
						location_type: type,
						parent_location: parent,
						location_code: v.location_code,
						location_label: v.location_label,
						notes: v.notes,
					});
					d.hide();
					await this.refresh();
					resolve();
				},
			});
			d.show();
		});
	}

	_dialog_add_points(space) {
		return new Promise((resolve) => {
			const d = new frappe.ui.Dialog({
				title: __("Add Points"),
				fields: [
					{
						fieldname: "cable_type",
						fieldtype: "Select",
						label: __("Cable Type"),
						options: ["Cat6", "Cat5e", "Cat6A", "Fibre", "Other"].join("\n"),
						default: "Cat6",
						reqd: 1,
					},
					{ fieldname: "quantity", fieldtype: "Int", label: __("Count"), default: 1, reqd: 1 },
					{
						fieldname: "work_type",
						fieldtype: "Select",
						label: __("Service Type"),
						options: ["Install", "Relocate", "Repair", "Trace and Label"].join("\n"),
						default: "Install",
					},
					{ fieldname: "notes", fieldtype: "Small Text", label: __("Notes") },
				],
				primary_action_label: __("Add"),
				primary_action: async () => {
					const v = d.get_values();
					if (!v) return;
					await frappe.call("field_services.field_services.doctype.site_inspection.site_inspection.add_point", {
						inspection: this.inspection_name,
						location: space,
						quantity: v.quantity,
						cable_type: v.cable_type,
						work_type: v.work_type,
						notes: v.notes,
					});
					d.hide();
					await this.refresh();
					resolve();
				},
			});
			d.show();
		});
	}

	_dialog_add_pathway(space) {
		return new Promise((resolve) => {
			const d = new frappe.ui.Dialog({
				title: __("Add Pathway / Routing"),
				fields: [
					{
						fieldname: "route_kind",
						fieldtype: "Select",
						label: __("Route Type"),
						options: ["PVC", "Galvanised", "Trunking", "Tray", "Other"].join("\n"),
						default: "PVC",
					},
					{
						fieldname: "surface_type",
						fieldtype: "Select",
						label: __("Surface"),
						options: ["Brick", "Drywall", "Ceiling", "Other"].join("\n"),
						default: "Brick",
					},
					{ fieldname: "length_m", fieldtype: "Float", label: __("Length (m)"), reqd: 1 },
					{ fieldname: "bends", fieldtype: "Int", label: __("Bends / Elbows"), default: 0 },
					{ fieldname: "notes", fieldtype: "Small Text", label: __("Notes") },
				],
				primary_action_label: __("Add"),
				primary_action: async () => {
					const v = d.get_values();
					if (!v) return;
					await frappe.call("field_services.field_services.doctype.site_inspection.site_inspection.add_pathway", {
						inspection: this.inspection_name,
						from_location: space,
						length_m: v.length_m,
						route_kind: v.route_kind,
						bends: v.bends,
						surface_type: v.surface_type,
						notes: v.notes,
					});
					d.hide();
					await this.refresh();
					resolve();
				},
			});
			d.show();
		});
	}

	_dialog_add_cabinet(space) {
		return new Promise((resolve) => {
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
					{ fieldname: "cabinet_code", label: __("Cabinet Code"), fieldtype: "Data" },
					{ fieldname: "cabinet_label", label: __("Cabinet Label"), fieldtype: "Data" },
					{ fieldname: "notes", label: __("Notes"), fieldtype: "Small Text" },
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
				primary_action: async () => {
					const v = d.get_values();
					if (!v) return;
					await frappe.call("frappe.client.call", {
						doctype: "Site Inspection",
						name: this.inspection_name,
						method: "create_cabinet",
						args: {
							parent_space: space,
							cabinet_code: v.cabinet_code,
							cabinet_label: v.cabinet_label,
							is_new: v.is_new,
							cabinet_size: v.cabinet_size,
							tray_qty: v.tray_qty,
							fan_qty: v.fan_qty,
							brush_panel_qty: v.brush_panel_qty,
							notes: v.notes,
						},
					});
					d.hide();
					await this.refresh();
					resolve();
				},
			});
			d.show();
		});
	}

	async generate_bom() {
		if (!this.inspection_name) return;
		await frappe.call("frappe.client.call", {
			doctype: "Site Inspection",
			name: this.inspection_name,
			method: "generate_materials",
			args: { overwrite: 1 },
		});
		await this.refresh();
	}

	_render_bom(doc) {
		const materials = doc.materials || [];
		this.$bomCount.text(materials.length);
		if (!materials.length) {
			this.$bom.html(`<div class="p-3 text-muted">${__("No materials yet. Click Generate BOM.")}</div>`);
			return;
		}
		const rows = materials
			.map((m) => {
				const desc = frappe.utils.escape_html(m.description || "");
				const cat = frappe.utils.escape_html(m.category || "");
				const qty = frappe.utils.escape_html(String(m.qty ?? ""));
				const notes = m.notes ? `<div class="text-muted small">${frappe.utils.escape_html(m.notes)}</div>` : "";
				return `<tr>
					<td class="p-2">
						<div class="small text-muted">${cat}</div>
						<div class="font-weight-bold">${desc}</div>
						${notes}
					</td>
					<td class="p-2 text-right font-weight-bold">${qty}</td>
				</tr>`;
			})
			.join("");
		this.$bom.html(`
			<div style="max-height: 420px; overflow:auto;">
				<table class="table table-sm mb-0">
					<thead class="thead-light">
						<tr><th>${__("Item")}</th><th class="text-right">${__("Qty")}</th></tr>
					</thead>
					<tbody>${rows}</tbody>
				</table>
			</div>
		`);
	}

	_render_standards(doc) {
		const copper = doc.standard_copper_category || "";
		const fibre = doc.standard_fibre_type || "";
		const avg = doc.avg_cable_run_m != null ? `${doc.avg_cable_run_m}m` : "";
		const parts = [
			copper ? `<div><b>${__("Copper")}:</b> ${frappe.utils.escape_html(copper)}</div>` : "",
			fibre ? `<div><b>${__("Fibre")}:</b> ${frappe.utils.escape_html(fibre)}</div>` : "",
			avg ? `<div><b>${__("Avg Cable Run")}:</b> ${frappe.utils.escape_html(avg)}</div>` : "",
			`<div class="text-muted mt-2">${__("Use TIA-606 style codes for locations and labels. Adjust BOM outputs to match actual installation requirements.")}</div>`,
		].filter(Boolean);
		this.$standards.html(parts.join(""));
	}
};
