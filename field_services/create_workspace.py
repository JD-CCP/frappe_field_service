import frappe
from frappe import _

def create_workspace():
    """Create Field Services workspace"""

    # Check if workspace already exists
    if frappe.db.exists("Workspace", "Field Services"):
        print("Workspace already exists, updating...")
        ws = frappe.get_doc("Workspace", "Field Services")
    else:
        print("Creating new workspace...")
        ws = frappe.new_doc("Workspace")
        ws.name = "Field Services"

    # Set basic properties
    ws.label = "Field Services"
    ws.title = "Field Services"
    ws.icon = "users"
    ws.module = "Field Services"
    ws.public = 1
    ws.is_hidden = 0
    ws.sequence_id = 10

    # Clear existing links
    ws.links = []

    # Add Teams section
    ws.append("links", {
        "type": "Card Break",
        "label": "Teams",
        "hidden": 0
    })

    ws.append("links", {
        "type": "Link",
        "link_type": "DocType",
        "link_to": "Team",
        "label": "Team",
        "icon": "users",
        "hidden": 0
    })

    # Add Training section
    ws.append("links", {
        "type": "Card Break",
        "label": "Training & Resources",
        "hidden": 0
    })

    ws.append("links", {
        "type": "Link",
        "link_type": "Link",
        "link_to": "/lms/courses/field-services-training",
        "label": "Field Services Training Course",
        "icon": "book-open",
        "hidden": 0
    })

    # Clear existing shortcuts
    ws.shortcuts = []

    # Add shortcuts
    ws.append("shortcuts", {
        "type": "DocType",
        "link_to": "Team",
        "label": "Teams",
        "icon": "users",
        "color": "Green",
        "doc_view": "List"
    })

    ws.append("shortcuts", {
        "type": "Link",
        "link_to": "/lms/courses/field-services-training",
        "label": "Training Course",
        "icon": "book-open",
        "color": "Orange"
    })

    # Save
    try:
        if ws.is_new():
            ws.insert(ignore_permissions=True)
        else:
            ws.save(ignore_permissions=True)
        frappe.db.commit()
        print(f"✓ Workspace created/updated: {ws.name}")
        print(f"  - Label: {ws.label}")
        print(f"  - Public: {ws.public}")
        print(f"  - Links: {len(ws.links)}")
        print(f"  - Shortcuts: {len(ws.shortcuts)}")
    except Exception as e:
        print(f"✗ Error: {str(e)}")
        frappe.db.rollback()
        raise

if __name__ == "__main__":
    create_workspace()
