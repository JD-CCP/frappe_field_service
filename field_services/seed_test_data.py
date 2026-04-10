"""
Create 10 test employees and 4 Technical Teams for testing.
Run: bench --site fst.localhost execute field_services.seed_test_data.create_test_data
"""
import frappe

def create_test_data():
	employees = [
		{"first_name": "James", "last_name": "Mabena", "gender": "Male"},
		{"first_name": "Thabo", "last_name": "Nkosi", "gender": "Male"},
		{"first_name": "Lindiwe", "last_name": "Dlamini", "gender": "Female"},
		{"first_name": "Sipho", "last_name": "Molefe", "gender": "Male"},
		{"first_name": "Naledi", "last_name": "Botha", "gender": "Female"},
		{"first_name": "Kabelo", "last_name": "Khumalo", "gender": "Male"},
		{"first_name": "Zanele", "last_name": "Sithole", "gender": "Female"},
		{"first_name": "Bongani", "last_name": "Mthembu", "gender": "Male"},
		{"first_name": "Nomsa", "last_name": "Zulu", "gender": "Female"},
		{"first_name": "Mpho", "last_name": "Tshabalala", "gender": "Male"},
	]

	company = "FST"
	if not frappe.db.exists("Company", company):
		company = "FST (Demo)"

	created_emps = []
	for emp_data in employees:
		email = f"{emp_data['first_name'].lower()}.{emp_data['last_name'].lower()}@fst.co.za"
		existing = frappe.db.exists("Employee", {"company_email": email})
		if existing:
			created_emps.append(existing)
			print(f"  - Employee {emp_data['first_name']} {emp_data['last_name']} already exists: {existing}")
			continue

		emp = frappe.get_doc({
			"doctype": "Employee",
			"first_name": emp_data["first_name"],
			"last_name": emp_data["last_name"],
			"gender": emp_data["gender"],
			"date_of_birth": "1990-01-15",
			"date_of_joining": "2024-01-01",
			"company": company,
			"company_email": email,
			"status": "Active",
		})
		emp.flags.ignore_mandatory = True
		emp.flags.ignore_permissions = True
		emp.insert(ignore_permissions=True)
		created_emps.append(emp.name)
		print(f"  ✓ Created Employee: {emp.employee_name} ({emp.name})")

	# Teams: Alpha (3), Bravo (3), Charlie (2), Delta (2)
	team_configs = [
		{"team_name": "Team Alpha", "members": created_emps[0:3]},
		{"team_name": "Team Bravo", "members": created_emps[3:6]},
		{"team_name": "Team Charlie", "members": created_emps[6:8]},
		{"team_name": "Team Delta", "members": created_emps[8:10]},
	]

	for tc in team_configs:
		existing = frappe.db.exists("Technical Team", {"team_name": tc["team_name"]})
		if existing:
			print(f"  - Team '{tc['team_name']}' already exists: {existing}")
			continue

		team = frappe.get_doc({
			"doctype": "Technical Team",
			"team_name": tc["team_name"],
			"is_active": 1,
			"team_lead": tc["members"][0] if tc["members"] else None,
			"team_members": [{"employee": m} for m in tc["members"]],
		})
		team.flags.ignore_permissions = True
		team.insert(ignore_permissions=True)
		print(f"  ✓ Created Team: {tc['team_name']} ({len(tc['members'])} members)")

	frappe.db.commit()
	print("\n✓ Test data created successfully!")
	print(f"  Employees: {len(created_emps)}")
	print(f"  Teams: {len(team_configs)}")
