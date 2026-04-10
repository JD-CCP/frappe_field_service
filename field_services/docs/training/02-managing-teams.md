# Module 2: Managing Technical Teams

**Duration:** 30 minutes
**Level:** Beginner

## Learning Objectives

By the end of this module, you will:
- Create new technical teams
- Add employees as team members
- Assign roles within teams
- Manage team status and configuration
- Follow best practices for team organization

---

## Understanding Teams

### What is a Technical Team?

A **Technical Team** is a group of employees who work together to provide field services. Teams are the fundamental unit of scheduling in Field Services.

### Key Characteristics

- **Named Groups**: Each team has a unique name (e.g., "Red Team", "Emergency Response")
- **Employee-Based**: Members are pulled from ERPNext's existing Employee records
- **Role-Aware**: Members can have different roles (Lead, Member, Support)
- **Assignment Unit**: Teams are assigned to on-call slots as a group

### When to Create Teams

Create separate teams when you have:
- **Different Specializations**: Network Team vs. Hardware Team
- **Geographic Areas**: North Region Team vs. South Region Team
- **Shift Patterns**: Day Shift Team vs. Night Shift Team
- **Skill Levels**: Junior Team vs. Senior Team
- **Customer Types**: Enterprise Team vs. Small Business Team

---

## Creating a New Team

### Step-by-Step: Create Your First Team

#### Step 1: Navigate to Teams

1. Open the Field Services workspace
2. Click on **"Teams"** under the Teams section
3. Click the **"+ New"** button (top right)

#### Step 2: Enter Team Details

**Team Name** (Required)
- Enter a unique, descriptive name
- Examples: "Emergency Response Team", "Installation Team Alpha", "Red Team"
- Must be unique across all teams
- **Best Practice**: Use consistent naming convention

**Is Active** (Optional)
- Checkbox to activate/deactivate team
- Default: Active
- Inactive teams cannot be assigned to new slots

**Team Lead** (Optional)
- Select an employee to lead the team
- Must be an existing ERPNext employee
- Typically a senior technician or supervisor

**Specialization** (Optional)
- Describe team's expertise
- Examples: "Network Infrastructure", "Emergency Repairs", "Installations"
- Helps in assigning appropriate teams to projects

**Description** (Optional)
- Free-text field for additional details
- Document team purpose, coverage area, etc.

#### Step 3: Add Team Members

In the **"Members"** table:

1. Click **"Add Row"**
2. **Employee**: Select from dropdown (links to ERPNext Employee)
3. **Employee Name**: Auto-filled from employee record
4. **Role in Team**: Choose from:
   - **Member**: Standard team member
   - **Lead**: Primary team leader
   - **Support**: Backup/support role
5. Repeat for each team member

**Important**: Each employee can only appear once in a team (system prevents duplicates)

#### Step 4: Save the Team

1. Click **"Save"** button
2. System validates:
   - Team name is unique
   - No duplicate employees in member list
   - All required fields completed
3. Team is now created and ready for assignments

---

## Managing Team Members

### Adding Members to Existing Team

1. Open the team record
2. Scroll to "Members" table
3. Click "Add Row"
4. Select employee and role
5. Click "Save"

### Removing Members

1. Open the team record
2. In "Members" table, click the **X** icon on the row
3. Click "Save"
4. **Warning**: Check if member has upcoming assignments

### Changing Member Roles

1. Open the team record
2. In "Members" table, click the role dropdown
3. Select new role (Member/Lead/Support)
4. Click "Save"

### Auto-Fetch Employee Name

When you select an employee, their name automatically fills in from the Employee record. This ensures consistency and reduces data entry.

---

## Team Configuration Best Practices

### Optimal Team Size

**Small Teams** (2-4 members)
- **Pros**: Flexible, easy to schedule, specialized
- **Cons**: Limited coverage, vacation impacts
- **Best For**: Specialized skills, small organizations

**Medium Teams** (5-8 members)
- **Pros**: Good coverage, backup available, balanced
- **Cons**: Coordination needed
- **Best For**: Most organizations, balanced workload

**Large Teams** (9+ members)
- **Pros**: Maximum coverage, many backups
- **Cons**: Harder to manage, diluted specialization
- **Best For**: 24/7 operations, large service areas

### Naming Conventions

**By Specialization**:
- "Network Team"
- "Hardware Installation Team"
- "Emergency Response Team"

**By Identifier**:
- "Team Alpha", "Team Bravo", "Team Charlie"
- "Red Team", "Blue Team", "Green Team"

**By Shift**:
- "Day Shift Team"
- "Night Shift Team"
- "Weekend Team"

**By Region**:
- "North Region Team"
- "South Region Team"
- "Central Coverage Team"

**Recommendation**: Choose ONE convention and stick to it organization-wide

### Role Assignment Guidelines

**Team Lead**:
- Most experienced member
- Responsible for team coordination
- Decision-maker in field
- Usually only one per team

**Members**:
- Standard technicians
- Execute field work
- Report to team lead
- Majority of team

**Support**:
- Junior technicians
- Learning/training role
- Assist other members
- May have limited authority

---

## Advanced Team Management

### Checking Team Availability

From the Team form:

1. Click **"Check Availability"** button (custom button)
2. Enter date range
3. System shows:
   - Existing assignments
   - Free periods
   - Conflicting schedules
4. Helps in planning new assignments

### Viewing Team Schedule

1. From Team form, click **"View Schedule"** button
2. Opens calendar filtered to this team
3. Shows all on-call slots assigned to team
4. Color-coded by status

### Team Member Cross-Reference

To see all teams an employee belongs to:

1. Go to **Employee** doctype
2. Open employee record
3. Look for **"Current Team"** field (custom field)
4. Shows primary team membership

**Note**: An employee can be in multiple teams, but "Current Team" shows their primary assignment

---

## Practical Examples

### Example 1: Creating an Emergency Response Team

**Scenario**: Company needs 24/7 emergency coverage

**Team Setup**:
```
Team Name: Emergency Response Team
Is Active: ✓
Team Lead: John Smith (Senior Technician)
Specialization: Emergency Repairs & Critical Issues

Members:
1. John Smith - Lead
2. Mary Johnson - Member
3. Robert Chen - Member
4. Sarah Williams - Member
5. David Brown - Support
```

**Why This Works**:
- 5 members provide good coverage
- Mix of experience levels
- Clear leadership (John as Lead)
- Support role for training

### Example 2: Regional Installation Teams

**Scenario**: Company operates in 3 regions, needs installation specialists

**Team Setup**:

**Team 1**:
```
Team Name: North Region Installation Team
Specialization: Equipment Installation - Northern Territory
Members: 4 technicians based in northern offices
```

**Team 2**:
```
Team Name: Central Region Installation Team
Specialization: Equipment Installation - Central Territory
Members: 5 technicians based in central offices
```

**Team 3**:
```
Team Name: South Region Installation Team
Specialization: Equipment Installation - Southern Territory
Members: 3 technicians based in southern offices
```

**Why This Works**:
- Geographic alignment reduces travel
- Specialization in installations
- Clear regional boundaries
- Can schedule by customer location

### Example 3: Skill-Based Teams

**Scenario**: Different projects require different skill sets

**Team Setup**:

**Team 1**:
```
Team Name: Network Infrastructure Team
Specialization: Networking, Routing, Switches, Firewalls
Team Lead: Network Architect
Members: 6 certified network engineers
```

**Team 2**:
```
Team Name: Server & Storage Team
Specialization: Servers, Databases, Storage Systems
Team Lead: Systems Architect
Members: 5 server specialists
```

**Team 3**:
```
Team Name: Desktop Support Team
Specialization: Workstations, Peripherals, User Support
Members: 8 desktop support technicians
```

**Why This Works**:
- Match team skills to project needs
- Efficient resource utilization
- Clear expertise boundaries
- Quality assurance through specialization

---

## Common Issues and Solutions

### Issue 1: Duplicate Employee Error

**Error Message**: "An employee cannot be added to a team multiple times"

**Cause**: Same employee added twice in members table

**Solution**:
1. Review members table
2. Find duplicate employee entry
3. Delete one instance
4. Save

### Issue 2: Cannot Find Employee

**Symptom**: Employee name doesn't appear in dropdown

**Possible Causes**:
- Employee marked as inactive in HR
- Employee record not yet created
- User doesn't have permission to view Employee

**Solution**:
1. Go to Employee list
2. Verify employee exists and is active
3. Check "Status" field = Active
4. If missing, create employee first

### Issue 3: Team Name Already Exists

**Error Message**: "Team name must be unique"

**Cause**: Trying to create team with duplicate name

**Solution**:
- Choose a different team name
- Or: If duplicating old team, consider:
  - "Team Alpha - North"
  - "Team Alpha v2"
  - "Team Alpha 2025"

### Issue 4: Cannot Delete Team

**Symptom**: Delete button greyed out or error on delete

**Cause**: Team has existing assignments or linked projects

**Solution**:
1. Check on-call slots assigned to this team
2. Reassign slots to different team
3. Or: Deactivate team instead of deleting (preserves history)

---

## Hands-On Exercise

### Exercise 1: Create a Test Team

**Task**: Create a new technical team

1. Navigate to Teams list
2. Click "+ New"
3. Enter:
   - Team Name: "[Your Name] Test Team"
   - Is Active: Checked
   - Specialization: "Training Exercise"
4. Add 2-3 team members from available employees
5. Assign roles (at least one Lead)
6. Save the team
7. Verify team appears in list

### Exercise 2: Modify Team Membership

**Task**: Update an existing team

1. Open the team you just created
2. Add one more member
3. Change one member's role
4. Update specialization text
5. Save
6. View the change log (if enabled)

### Exercise 3: Team Validation

**Task**: Test the duplicate prevention

1. Open your test team
2. Try adding the same employee twice
3. Observe the validation error
4. Remove the duplicate
5. Save successfully

---

## Knowledge Check

### Question 1
Can an employee be in multiple teams?
- A) No, each employee can only be in one team
- B) Yes, but they must have the same role in each
- C) Yes, employees can be members of multiple teams ✓
- D) Only if they are marked as Support role

### Question 2
What happens when you mark a team as "Inactive"?
- A) All members are removed
- B) Existing assignments are cancelled
- C) The team cannot be assigned to new slots ✓
- D) The team is permanently deleted

### Question 3
Which field is required when creating a team?
- A) Team Lead
- B) Specialization
- C) Description
- D) Team Name ✓

### Question 4
What does the "Role in Team" field control?
- A) System permissions
- B) Pay rate
- C) Member's function within the team ✓
- D) Scheduling priority

### Question 5
True or False: Employee Name is manually entered for each team member.
- False ✓ (It's auto-fetched from the Employee record)

---

## Summary

In this module, you learned:

- ✓ How to create and configure technical teams
- ✓ How to add employees as team members
- ✓ Best practices for team organization
- ✓ How to manage team membership
- ✓ Common issues and their solutions

### Key Takeaways

1. **Teams are the foundation** of Field Services scheduling
2. **Employee records** are the source of truth for team members
3. **Consistent naming** makes teams easier to manage
4. **Team size** should balance coverage and manageability
5. **Specialization** helps match teams to appropriate work

---

## What's Next?

Now that you can create and manage teams, you're ready to learn about scheduling them for on-call coverage.

**Proceed to:** [Module 3: On-Call Slot Management](03-on-call-slots.md)

---

## Additional Resources

- **Video Tutorial**: "Creating and Managing Teams" (15 minutes)
- **Quick Reference**: Team Setup Checklist
- **Template**: Team Structure Planning Worksheet
- **FAQ**: Common team management questions

---

**Module Completion**: ✓ You've completed Module 2!

*Estimated time to complete: 30 minutes*
*Hands-on exercises: 3 practical tasks*
