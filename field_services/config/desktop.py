from frappe import _

def get_data():
    return [
        {
            "module_name": "Field Services",
            "color": "green",
            "icon": "octicon octicon-organization",
            "type": "module",
            "label": _("Field Services"),
            "description": _("Manage technical teams, on-call scheduling, and project assignments")
        }
    ]
