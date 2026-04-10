import frappe

def setup_google_maps():
    try:
        settings = frappe.get_doc("Google Settings")
        settings.enable = 1
        settings.api_key = "AIzaSyAtQFlZDb_-DYKOwT3VwZgE_MfWSt0Vx64"
        settings.save()
        frappe.db.commit()
        print("Google Maps settings updated successfully.")
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    setup_google_maps()
