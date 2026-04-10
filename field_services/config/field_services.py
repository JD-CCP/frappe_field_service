from frappe import _


def get_data():
	return [
		{
			"label": _("Site Inspections"),
			"items": [
				{
					"type": "doctype",
					"name": "Site Inspection",
					"label": _("Site Inspection"),
					"description": _("Capture site inspections, points, routes, and best-practice materials."),
				},
				{
					"type": "doctype",
					"name": "Site Inspection Location",
					"label": _("Site Inspection Location"),
					"description": _("Build the site hierarchy (Campus/Building/Floor/Space/Cabinet)."),
				},
			],
		},
		{
			"label": _("Teams"),
			"items": [
				{
					"type": "doctype",
					"name": "Team",
					"label": _("Team"),
				}
			],
		},
	]

