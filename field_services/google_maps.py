# Copyright (c) 2025, JDV and contributors
# For license information, please see license.txt

import frappe


@frappe.whitelist()
def get_places_api_key():
	settings = frappe.get_cached_doc("Google Settings")
	if not settings.enable or not settings.api_key:
		return {"enabled": False}

	return {"enabled": True, "api_key": settings.api_key}
