import frappe
import os
import json

def sync_workspace():
    """Sync Field Services workspace from JSON file"""
    frappe.init(site='kumanta.localhost')
    frappe.connect()

    # Path to workspace JSON
    workspace_file = frappe.get_app_path("field_services", "field_services", "workspace", "field_services", "field_services.json")

    if not os.path.exists(workspace_file):
        print(f"Workspace file not found: {workspace_file}")
        return

    # Load workspace JSON
    with open(workspace_file, 'r') as f:
        workspace_data = json.load(f)

    # Delete existing workspace if it exists
    if frappe.db.exists("Workspace", "Field Services"):
        print("Deleting existing workspace...")
        frappe.delete_doc("Workspace", "Field Services", force=True, ignore_permissions=True)
        frappe.db.commit()

    # Create new workspace
    print("Creating workspace from JSON...")
    workspace_data['doctype'] = 'Workspace'
    workspace_data['name'] = 'Field Services'

    doc = frappe.get_doc(workspace_data)
    doc.insert(ignore_permissions=True)
    frappe.db.commit()

    print(f"✓ Workspace synced successfully")
    print(f"  - Links: {len(doc.links)}")
    print(f"  - Shortcuts: {len(doc.shortcuts)}")

    # Verify
    ws = frappe.get_doc("Workspace", "Field Services")
    print(f"\nVerification:")
    print(f"  - Label: {ws.label}")
    print(f"  - Public: {ws.public}")
    print(f"  - Hidden: {ws.is_hidden}")
    print(f"  - Links count: {len(ws.links)}")
    print(f"  - Shortcuts count: {len(ws.shortcuts)}")

    for i, link in enumerate(ws.links):
        print(f"  Link {i+1}: {link.type} - {link.label}")

if __name__ == "__main__":
    sync_workspace()
