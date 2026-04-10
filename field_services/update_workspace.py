import frappe

def update_workspace():
    """Update Field Services workspace from JSON file"""
    try:
        # Delete existing workspace if it exists
        if frappe.db.exists("Workspace", "Field Services"):
            ws = frappe.get_doc("Workspace", "Field Services")
            ws.delete()
            frappe.db.commit()
            print("Deleted existing workspace")

        # The workspace will be auto-created from JSON on next migrate/sync
        print("Workspace will be recreated on next migration")

    except Exception as e:
        print(f"Error: {str(e)}")
        frappe.db.rollback()

if __name__ == "__main__":
    update_workspace()
