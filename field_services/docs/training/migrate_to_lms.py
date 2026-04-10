#!/usr/bin/env python3
"""
Migrate Field Services Training Content to Frappe LMS

This script creates an LMS Course with Chapters and Lessons
based on the markdown training materials.
"""

import frappe
from frappe import _

def create_field_services_course():
    """Create the main Field Services Training course"""

    # Check if course already exists
    if frappe.db.exists("LMS Course", "Field Services Training"):
        print("Course already exists. Deleting and recreating...")
        course = frappe.get_doc("LMS Course", "Field Services Training")
        course.delete()
        frappe.db.commit()

    # Get current user as instructor
    current_user = frappe.session.user

    # Create the course
    course = frappe.get_doc({
        "doctype": "LMS Course",
        "title": "Field Services Training",
        "short_introduction": "Learn how to manage technical teams, on-call scheduling, and project assignments using the Field Services application in ERPNext.",
        "description": """<h2>About This Course</h2>
        <p>This comprehensive training course teaches you how to effectively use the Field Services application to manage technical teams, schedule on-call coverage, and integrate with project management.</p>

        <h3>What You'll Learn</h3>
        <ul>
            <li>Create and manage technical teams</li>
            <li>Schedule on-call coverage using calendar views</li>
            <li>Handle team assignments and resolve conflicts</li>
            <li>Integrate field services with projects</li>
            <li>Configure notifications and permissions</li>
            <li>Generate reports and analyze utilization</li>
        </ul>

        <h3>Course Duration</h3>
        <p>Approximately 4 hours of self-paced learning</p>

        <h3>Prerequisites</h3>
        <ul>
            <li>Basic ERPNext knowledge</li>
            <li>Understanding of field service operations</li>
            <li>Appropriate user permissions</li>
        </ul>
        """,
        "published": 1,
        "featured": 1,
        "upcoming": 0,
        "paid_course": 0,
        "enable_certification": 1,
        "disable_self_learning": 0,
        "status": "Approved",
        "instructors": [
            {
                "instructor": current_user
            }
        ]
    })

    course.insert()
    frappe.db.commit()
    print(f"✓ Created course: {course.name}")

    return course.name

def create_chapters_and_lessons(course_name):
    """Create chapters and lessons for the course"""

    modules = [
        {
            "chapter_title": "Getting Started",
            "lessons": [
                {
                    "title": "Introduction to Field Services",
                    "content": get_introduction_content(),
                    "include_in_preview": 1
                }
            ]
        },
        {
            "chapter_title": "Team Management",
            "lessons": [
                {
                    "title": "Managing Technical Teams",
                    "content": get_teams_content()
                }
            ]
        },
        {
            "chapter_title": "Scheduling",
            "lessons": [
                {
                    "title": "On-Call Slot Management",
                    "content": get_slots_content()
                },
                {
                    "title": "Recurring Slots and Templates",
                    "content": get_recurring_content()
                }
            ]
        },
        {
            "chapter_title": "Advanced Features",
            "lessons": [
                {
                    "title": "Team Assignments and Conflicts",
                    "content": get_assignments_content()
                },
                {
                    "title": "Project Integration",
                    "content": get_project_integration_content()
                }
            ]
        },
        {
            "chapter_title": "Administration",
            "lessons": [
                {
                    "title": "Administration and Configuration",
                    "content": get_admin_content()
                }
            ]
        }
    ]

    for idx, module in enumerate(modules, 1):
        # Create chapter
        chapter = frappe.get_doc({
            "doctype": "Course Chapter",
            "course": course_name,
            "title": module["chapter_title"]
        })
        chapter.insert()
        frappe.db.commit()
        print(f"✓ Created chapter {idx}: {chapter.title}")

        # Create lessons for this chapter
        for lesson_idx, lesson_data in enumerate(module["lessons"], 1):
            lesson = frappe.get_doc({
                "doctype": "Course Lesson",
                "chapter": chapter.name,
                "title": lesson_data["title"],
                "body": lesson_data["content"],
                "include_in_preview": lesson_data.get("include_in_preview", 0)
            })
            lesson.insert()
            frappe.db.commit()
            print(f"  ✓ Created lesson {idx}.{lesson_idx}: {lesson.title}")

def get_introduction_content():
    """Content for Introduction module"""
    return """# Introduction to Field Services

## What is Field Services?

Field Services is a custom ERPNext application designed to manage technical team scheduling, on-call availability, and project resource booking. It helps organizations ensure that the right team is available at the right time for field work.

### Key Features

1. **Technical Team Management**
   - Create and manage teams of field technicians
   - Assign employees from ERPNext
   - Designate team leads
   - Define specializations

2. **On-Call Slot Management**
   - Visual calendar-based scheduling
   - Create time periods when teams are on-call
   - One-time or recurring schedules
   - Drag-and-drop calendar interface

3. **Team Assignment**
   - Link teams to on-call slots
   - Assign entire teams or individual technicians
   - Automatic conflict detection
   - Priority levels

4. **Project Integration**
   - Check if team is available for project dates
   - Link projects to on-call slots
   - Prevent booking when team unavailable
   - Automatic validation

### System Navigation

Access Field Services from:
- **Main Menu** → Sidebar → Field Services module
- **Desktop** → Field Services icon (if configured)

### User Roles

- **Field Services Manager**: Full administrative control
- **Field Services Coordinator**: Operational management
- **Team Lead**: View team schedule
- **Field Technician**: View own schedule

## Workflow Overview

```
1. CREATE TEAM
2. CREATE ON-CALL SLOTS
3. ASSIGN TEAM TO SLOTS
4. SYSTEM CHECKS FOR CONFLICTS
5. LINK PROJECTS TO SLOTS
6. TEAM WORKS ON PROJECT
7. SLOT COMPLETES
```

## Benefits

- **Prevents double-booking** of teams
- **Improves visibility** into coverage
- **Ensures availability** before projects start
- **Automates scheduling** with recurring templates
- **Tracks utilization** for reporting

---

**Next Lesson:** Learn how to create and manage technical teams
"""

def get_teams_content():
    """Content for Managing Teams module"""
    return """# Managing Technical Teams

## Creating a New Team

### Step-by-Step Process

1. **Navigate to Teams**
   - Field Services → Teams → + New

2. **Enter Team Details**
   - **Team Name**: Unique, descriptive name (e.g., "Red Team", "Emergency Response")
   - **Is Active**: Check to activate team
   - **Team Lead**: Select employee to lead (optional)
   - **Specialization**: Describe expertise (optional)

3. **Add Team Members**
   - Click "Add Row" in Members table
   - Select Employee from dropdown
   - Choose Role: Member, Lead, or Support
   - Repeat for each member

4. **Save**
   - Click Save button
   - System validates (unique name, no duplicates)

## Team Member Roles

- **Lead**: Team leader, most experienced
- **Member**: Standard technicians
- **Support**: Junior technicians, learning

## Best Practices

### Team Size
- **Small (2-4)**: Specialized, flexible
- **Medium (5-8)**: Balanced, recommended
- **Large (9+)**: 24/7 operations

### Naming Conventions
- By Specialization: "Network Team", "Hardware Team"
- By Identifier: "Team Alpha", "Red Team"
- By Shift: "Day Shift Team", "Night Team"
- By Region: "North Team", "South Team"

## Common Tasks

### Adding Members
1. Open team record
2. Scroll to Members table
3. Click "Add Row"
4. Select employee and role
5. Save

### Checking Availability
1. From Team form
2. Click "Check Availability" button
3. Enter date range
4. View conflicts

### Viewing Schedule
1. Click "View Schedule" button
2. Calendar opens filtered to team
3. See all assigned slots

## Exercise

**Create a test team**:
1. Navigate to Teams
2. Click + New
3. Name: "[Your Name] Test Team"
4. Add 2-3 members
5. Assign at least one Lead
6. Save

---

**Next Lesson:** Learn how to create on-call slots
"""

def get_slots_content():
    """Content for On-Call Slots module"""
    return """# On-Call Slot Management

## What is an On-Call Slot?

An **On-Call Slot** represents a specific time period during which a team (or individual) may be available for field service work.

### Key Concepts
- **Time-Bounded**: Every slot has start and end datetime
- **Status-Driven**: Planned → Active → Completed
- **Assignment-Ready**: Can be assigned to teams
- **Project-Linkable**: Projects can book slots

## Creating On-Call Slots

### Method 1: From List View

1. **Navigate**
   - Field Services → On Call Slot → + New

2. **Enter Details**
   - **Slot Name**: Descriptive (include date/time)
   - **From Datetime**: Start date and time
   - **To Datetime**: End date and time
   - **Slot Type**: One-Time or Recurring
   - **Status**: Planned (default)
   - **Description**: Special instructions
   - **Color**: Calendar display color

3. **Save**
   - System validates end > start
   - Calculates total hours automatically

### Method 2: From Calendar

1. Open On-Call Calendar
2. Click on date or drag across time period
3. Quick-create dialog appears
4. Enter slot name and times
5. Click Create

## Calendar Interface

### Views
- **Month View**: High-level overview
- **Week View**: Hour-by-hour breakdown
- **Day View**: Single day details

### Controls
- **View Toggle**: Switch Month/Week/Day
- **Today Button**: Jump to current date
- **Arrows**: Navigate forward/backward
- **Filters**: Narrow by team, status, etc.

## Slot Status Lifecycle

```
PLANNED → ACTIVE → COMPLETED
           ↓
        CANCELLED
```

- **Planned**: Created, not started
- **Active**: Currently in progress
- **Completed**: Ended
- **Cancelled**: No longer needed

## Filtering Slots

### Common Filters

**By Team**:
- Filter → Team → Select team name

**By Status**:
- Filter → Status → Choose status

**By Date Range**:
- Filter → From Datetime >= [start]
- Filter → To Datetime <= [end]

## Best Practices

### Naming
Include key information:
- ✓ "2025-01-15 Emergency Shift"
- ✓ "Week of 01/20 - Day Coverage"
- ✗ "Shift 1" (too vague)

### Time Management
- Add buffer time between shifts
- Use consistent boundaries
- Realistic durations

### Color Coding
- Green: Standard shifts
- Red: Emergency coverage
- Blue: Project-specific
- Yellow: Training

## Exercise

**Create a week of shifts**:
1. Create Monday shift (8 AM - 4 PM)
2. Use Duplicate feature
3. Modify for Tuesday-Friday
4. View in calendar
5. Filter by date range

---

**Next Lesson:** Learn about recurring slot templates
"""

def get_recurring_content():
    """Content for Recurring Templates"""
    return """# Recurring Slots and Templates

## What are Recurring Templates?

**Recurring Slot Templates** automate the creation of multiple on-call slots that follow a predictable pattern (daily, weekly, monthly).

### Benefits
- Save time creating repetitive schedules
- Ensure consistency
- Plan far in advance
- Reduce errors

## Creating a Recurring Template

### Step 1: Navigate
- Field Services → Recurring Slot Template → + New

### Step 2: Template Details

**Template Name**: Descriptive identifier
- Example: "Business Hours Template", "Weekend Coverage"

**Recurrence Pattern**: Choose one
- **Daily**: Every day
- **Weekly**: Specific days of week
- **Monthly**: Specific day of month

### Step 3: Pattern Configuration

**For Weekly Pattern**:
- Check boxes for days: Monday, Tuesday, etc.
- Example: Check Mon-Fri for weekday coverage

**For Monthly Pattern**:
- Enter day number (1-31)
- Example: "1" for first day of month

### Step 4: Time Settings

- **Start Time**: Daily start (e.g., 08:00)
- **End Time**: Daily end (e.g., 17:00)
- **Start Date**: First occurrence
- **End Date**: Last occurrence (optional)

### Step 5: Default Assignment

- **Default Team**: Auto-assign team to generated slots
- Optional but recommended

### Step 6: Save Template

## Generating Slots from Template

### Manual Generation
1. Open template record
2. Click "Generate Slots" button
3. Specify date range
4. System creates all matching slots
5. Review and confirm

### Automatic Generation
- System can auto-generate via scheduled job
- Typically generates next 30-90 days
- Runs daily (if configured)

## Examples

### Example 1: Business Hours Coverage

```
Template Name: Business Hours Mon-Fri
Pattern: Weekly (Mon, Tue, Wed, Thu, Fri)
Start Time: 08:00
End Time: 17:00
Default Team: Day Shift Team
```

Generates: 5 slots per week (Mon-Fri, 8 AM-5 PM)

### Example 2: Weekend Emergency Coverage

```
Template Name: Weekend Emergency
Pattern: Weekly (Sat, Sun)
Start Time: 00:00
End Time: 23:59
Default Team: Emergency Response Team
```

Generates: 2 slots per week (Sat-Sun, 24 hours)

### Example 3: Monthly Maintenance

```
Template Name: Monthly Maintenance Window
Pattern: Monthly (Day 1)
Start Time: 22:00
End Time: 06:00 (next day)
Default Team: Maintenance Team
```

Generates: 1 slot per month (1st day, 10 PM-6 AM)

## Managing Templates

### Editing Templates
- Changes only affect future slots
- Existing slots unchanged
- Regenerate if needed

### Deactivating Templates
- Mark "Is Active" = No
- Stops future generation
- Doesn't delete existing slots

## Best Practices

1. **Plan Pattern First**: Map out schedule on paper
2. **Test with Short Range**: Generate 1-2 weeks initially
3. **Review Generated Slots**: Check before finalizing
4. **Use Descriptive Names**: Include pattern in name
5. **Document Special Cases**: Note exceptions

## Exercise

**Create a recurring template**:
1. Create "Test Weekly Template"
2. Pattern: Weekly (Monday, Wednesday)
3. Time: 9 AM - 12 PM
4. Start Date: Next Monday
5. End Date: 2 weeks from now
6. Generate slots
7. View in calendar

---

**Next Lesson:** Learn how to assign teams and handle conflicts
"""

def get_assignments_content():
    """Content for Assignments and Conflicts"""
    return """# Team Assignments and Conflicts

## Understanding Assignments

An **Assignment** links a team (or individual employee) to an on-call slot.

### Assignment vs Slot
- **Slot**: The time period (e.g., "Monday 9-5")
- **Assignment**: Team/person covering that slot

## Creating Assignments

### Method 1: From Slot Form

1. Open On Call Slot
2. Scroll to "Assignments" table
3. Click "Add Row"
4. Choose:
   - **Assignment Type**: Team or Individual
   - **Team**: Select team (if Team type)
   - **Employee**: Select employee (if Individual)
   - **Priority**: 1 (high) to 10 (low)
   - **Status**: Assigned (default)
5. Save

### Assignment Types

**Team Assignment**:
- Entire team covers slot
- All members notified
- Any member can respond
- Most common approach

**Individual Assignment**:
- Single employee covers slot
- Only that person notified
- Use for specific expertise
- Or when team unavailable

## Conflict Detection

### What is a Conflict?

A **conflict** occurs when:
- Team assigned to overlapping slots
- Employee in two places at once
- Employee assigned individually + as part of team

### How System Detects Conflicts

When you save a slot with assignments, system:
1. Checks all overlapping time periods
2. Identifies resource overlaps
3. Creates Slot Conflict Log entry
4. Shows warning on form

### Conflict Indicators

- ⚠️ Warning icon on slot form
- "Has Conflict" checkbox checked
- "Conflict Details" field populated
- Conflict Log entry created

## Resolving Conflicts

### Strategy 1: Adjust Slot Times

1. Open one of the conflicting slots
2. Change From/To datetime
3. Eliminate overlap
4. Save
5. Conflict auto-resolved

### Strategy 2: Reassign Team

1. Open one slot
2. Remove conflicting team assignment
3. Assign different team
4. Save
5. Check conflict cleared

### Strategy 3: Individual Assignment

1. Identify which employee creates conflict
2. Remove them from team for one slot
3. Or assign different individual
4. Save

### Strategy 4: Override (Rare)

1. Document business reason
2. Obtain manager approval
3. Update conflict log: Status = Ignored
4. Add resolution notes
5. Save

**Note**: Only managers can override

## Conflict Log Management

### Viewing Conflicts

1. Field Services → Slot Conflict Log
2. Filter by Status = Open
3. Review each conflict
4. Click slot links to investigate

### Updating Conflict Status

- **Open**: New, unresolved
- **Acknowledged**: Working on it
- **Resolved**: Fixed
- **Ignored**: Accepted/overridden

### Resolution Documentation

1. Open conflict log entry
2. Change Status to Resolved
3. Enter Resolution Notes (explain fix)
4. Save for audit trail

## Assignment Status Tracking

### Status Values

- **Assigned**: Team assigned, not confirmed
- **Confirmed**: Team acknowledged
- **In Progress**: Slot active, team on duty
- **Completed**: Slot finished

### Updating Status

1. Open On Call Slot
2. In Assignments table
3. Change Status dropdown
4. Save

## Best Practices

1. **Assign Early**: Don't wait until last minute
2. **Confirm with Teams**: Ensure awareness
3. **Balance Workload**: Distribute fairly
4. **Check Conflicts Daily**: Review conflict log
5. **Document Resolutions**: Maintain audit trail
6. **Communicate Changes**: Notify affected teams

## Exercise

**Practice assignment and conflict resolution**:
1. Create two overlapping slots (same day, same time)
2. Assign same team to both
3. Observe conflict detection
4. View Slot Conflict Log entry
5. Resolve by changing one slot's time
6. Verify conflict cleared
7. Update conflict log status to Resolved

---

**Next Lesson:** Learn how to integrate with projects
"""

def get_project_integration_content():
    """Content for Project Integration"""
    return """# Project Integration and Booking

## Overview

Field Services integrates with ERPNext Projects to ensure teams are available before projects start.

### Integration Benefits

- Verify team availability before committing
- Link projects to on-call coverage
- Prevent scheduling conflicts
- Automatic validation

## Enabling Field Services for a Project

### Step 1: Open/Create Project

1. Go to Project doctype
2. Open existing or create new project
3. Enter project details
4. Set Expected Start/End Dates

### Step 2: Enable Field Services

1. Find "Field Services" section (may be collapsed)
2. Check **"Requires On-Call Team"**
3. Additional fields appear

### Step 3: Select Team

1. **Assigned Team**: Choose from dropdown
2. Team must exist in Field Services
3. Save (may show availability warning)

## Checking Team Availability

### Automatic Check

When you save project with dates and team:
- System automatically checks availability
- Shows warning if conflicts exist
- **Availability Checked** field updates

### Manual Check

1. Click **"Check Team Availability"** button
2. System scans on-call slots
3. Shows results dialog:
   - ✓ Available: Team free for entire period
   - ⚠️ Conflicts: Overlapping assignments shown
   - 📅 Alternative dates suggested

## Booking On-Call Slots

### Method 1: Link Existing Slot

1. **On-Call Slot** field appears
2. Click dropdown
3. Select existing slot that covers project dates
4. Save

**Note**: Slot must already exist and match dates

### Method 2: Create New Slot (Booking)

1. Click **"Book On-Call Slot"** button
2. Dialog appears with:
   - Slot Name: Pre-filled with project name
   - From: Project start date
   - To: Project end date
   - Team: Already selected
3. Confirm details
4. Click "Create Slot"
5. System:
   - Creates on-call slot
   - Assigns team automatically
   - Links to project
   - Sets "Availability Verified" ✓

## Validation Rules

System prevents saving if:

❌ Team not available for project dates
❌ Project dates changed but slot not updated
❌ Team removed but project still requires coverage

✓ Saves successfully if team available

## Project Workflow Integration

### Standard Workflow

```
1. Sales creates Project (lead)
2. Project Manager estimates dates
   ↓
3. PM checks team availability
4. Books on-call slot if available
   ↓
5. Project assigned to field team
6. Team receives notification
   ↓
7. Team performs work during slot
8. Updates project status
   ↓
9. Slot completes automatically
10. Project work documented
```

## Example Scenarios

### Scenario 1: Emergency Service Call

**Situation**: Customer emergency, need immediate coverage

**Steps**:
1. Create Project
   - Name: "Emergency - ABC Corp Network Down"
   - Start: Today, 2 PM
   - End: Today, 6 PM
2. Check "Requires On-Call Team"
3. Select "Emergency Response Team"
4. Click "Book On-Call Slot"
5. Confirm and create
6. Team automatically notified

**Result**: Project linked to slot, team dispatched

### Scenario 2: Planned Installation

**Situation**: Scheduled equipment installation next month

**Steps**:
1. Create Project
   - Name: "ABC Corp Server Installation"
   - Start: 2025-02-15 09:00
   - End: 2025-02-15 17:00
2. Enable Field Services
3. Select "Installation Team Alpha"
4. Check Availability
5. See conflict: Team already assigned that day
6. Try alternative date: 2025-02-16
7. Available ✓
8. Book slot for Feb 16
9. Notify customer of confirmed date

**Result**: Conflict avoided, proper date scheduled

## Monitoring Project Coverage

### From Project View

- **Field Services Section** shows:
  - Assigned Team
  - Linked On-Call Slot
  - Availability Status
  - Booking Status

### From Calendar View

- Projects linked to slots appear
- Color-coded differently
- Click to view project details

## Best Practices

1. **Check Early**: Verify availability before quoting
2. **Book Soon**: Don't wait until last minute
3. **Update Promptly**: Change slot if project dates shift
4. **Communicate**: Notify team of project details
5. **Document**: Link project to slot for accountability

## Troubleshooting

### "Team Unavailable" Error

**Check**:
1. Is team assigned to overlapping slot?
2. Are project dates correct?
3. Is team active?

**Solutions**:
- Adjust project dates
- Select different team
- Resolve conflicting slot

### Slot Not Appearing in Dropdown

**Check**:
1. Does slot exist for those dates?
2. Is slot status Planned or Active?
3. Is slot assigned to selected team?

**Solutions**:
- Create new slot
- Adjust existing slot dates
- Use "Book On-Call Slot" instead

## Exercise

**Practice project booking**:
1. Create test project
   - Name: "Test Installation"
   - Dates: Tomorrow, 9 AM - 5 PM
2. Enable Field Services
3. Select your test team
4. Check availability
5. Book on-call slot
6. View in calendar
7. Verify linkage

---

**Next Lesson:** Learn about administration and advanced features
"""

def get_admin_content():
    """Content for Administration"""
    return """# Administration and Configuration

## System Administration

### User Roles and Permissions

#### Role Structure

**Field Services Manager**
- Full access to all doctypes
- Can override conflicts
- Manage users and permissions
- View all reports

**Field Services Coordinator**
- Create/edit teams and slots
- Assign teams to slots
- Cannot delete completed slots
- Cannot override conflicts

**Team Lead**
- View team schedule (filtered)
- Update assignment status
- View conflicts for team

**Field Technician**
- View own schedule only
- Read-only access

#### Assigning Roles

1. Go to User doctype
2. Open user record
3. Scroll to Roles section
4. Add appropriate Field Services role
5. Save

### Permission Configuration

#### Row-Level Permissions

**Implement filtering**:
- Team Leads see only their team
- Technicians see only own assignments

**Configuration**:
1. Implement `get_permission_query_conditions`
2. In `field_services/permissions.py`
3. Filter based on user role
4. Return SQL conditions

#### Field-Level Permissions

Use Permission Level for sensitive fields

## Notification Configuration

### Email Alerts

Create via Notification doctype:

**New Assignment Notification**:
- DocType: On Call Slot
- Event: Save
- Condition: `doc.assignments`
- Recipients: Team members
- Subject: "New On-Call Assignment"

**Conflict Alert**:
- DocType: Slot Conflict Log
- Event: New
- Recipients: Field Services Manager role
- Subject: "Scheduling Conflict Detected"

**Shift Reminder**:
- DocType: On Call Slot
- Event: Days Before = 1
- Condition: `doc.status == 'Planned'`
- Recipients: Assigned team
- Subject: "On-Call Shift Tomorrow"

### Customizing Templates

1. Go to Notification
2. Edit message body
3. Use Jinja2 syntax
4. Reference doc fields: `{{ doc.slot_name }}`

## Scheduled Tasks

### Auto-Status Updates

**Configure in hooks.py**:

```python
scheduler_events = {
    "daily": [
        "field_services.tasks.generate_recurring_slots",
        "field_services.tasks.activate_upcoming_slots",
        "field_services.tasks.complete_past_slots"
    ],
    "hourly": [
        "field_services.tasks.send_shift_reminders"
    ]
}
```

### Manual Scheduling

Run from bench:
```bash
bench execute field_services.tasks.generate_recurring_slots
```

## Reports and Analytics

### Standard Reports

**Team Utilization**:
- Shows hours assigned vs available
- Filters by team, date range
- Export to Excel

**Slot Coverage**:
- Identifies coverage gaps
- Shows unassigned slots
- Highlights conflicts

**Conflict Summary**:
- All open conflicts
- Resolution status
- Aging analysis

### Creating Custom Reports

1. Report Builder or Query Report
2. Use On Call Slot, Assignment tables
3. Add calculations
4. Save and share

## Data Management

### Backup Strategy

**What to Backup**:
- Teams
- On Call Slots
- Recurring Templates
- Conflict Logs

**Frequency**:
- Daily database backup
- Weekly export to Excel
- Monthly archive

### Data Cleanup

**Mark Completed**:
- Slots older than 90 days
- Update status to Completed

**Archive Conflicts**:
- Resolved conflicts older than 6 months
- Export before deleting

## System Optimization

### Performance Tips

1. **Index Key Fields**:
   - from_datetime, to_datetime
   - team, employee
   - status

2. **Limit Calendar Range**:
   - Don't load > 90 days
   - Use filters

3. **Clean Old Data**:
   - Archive completed slots
   - Delete test records

### Troubleshooting

**Slow Calendar Loading**:
- Reduce date range
- Clear browser cache
- Check database indexes

**Conflicts Not Detecting**:
- Verify validation hooks
- Check permissions
- Review code logic

## Advanced Configuration

### Custom Fields

Add organization-specific fields:

1. Customize Form for On Call Slot
2. Add custom fields (e.g., "Cost Center")
3. Update forms and reports

### Workflow Automation

Create custom scripts:

**Auto-Assign Based on Skills**:
```javascript
// Client script
frappe.ui.form.on('On Call Slot', {
    from_datetime: function(frm) {
        // Auto-suggest teams
    }
});
```

### Integration Points

**With Other Modules**:
- **Timesheet**: Link on-call hours
- **Sales Order**: Check availability before quoting
- **Leave Application**: Update team availability

## Best Practices

1. **Regular Audits**: Review permissions quarterly
2. **Monitor Conflicts**: Daily conflict log check
3. **Train Users**: Ongoing training program
4. **Document Changes**: Maintain change log
5. **Test Updates**: Use dev environment first

## Security Considerations

**Access Control**:
- Least privilege principle
- Regular permission reviews
- Audit trail enabled

**Data Privacy**:
- Limit employee data exposure
- Secure API endpoints
- Encrypt sensitive data

## Support and Maintenance

### Getting Help

- **User Manual**: This documentation
- **Help Desk**: Submit tickets
- **Community**: User forum
- **Developer**: GitHub issues

### Staying Updated

- Subscribe to release notes
- Attend webinars
- Join user group
- Review changelog

---

## Course Completion

**Congratulations!** You've completed the Field Services Training course.

### You've Learned

✓ Creating and managing teams
✓ Scheduling on-call coverage
✓ Handling assignments and conflicts
✓ Integrating with projects
✓ Administering the system

### Next Steps

1. Practice in training environment
2. Take final assessment
3. Receive certification
4. Apply to production
5. Share knowledge with team

### Continuous Learning

- Review quick reference guide
- Explore advanced features
- Share best practices
- Provide feedback

**Thank you for completing this course!**
"""

def main():
    """Main migration function"""
    print("\n" + "="*60)
    print("Field Services Training - LMS Migration")
    print("="*60 + "\n")

    try:
        # Create course
        course_name = create_field_services_course()

        # Create chapters and lessons
        create_chapters_and_lessons(course_name)

        print("\n" + "="*60)
        print("✓ Migration Complete!")
        print("="*60)
        print(f"\nCourse created: {course_name}")
        print("\nAccess the course:")
        print("- Navigate to LMS → Courses")
        print("- Or visit: /lms/courses")
        print("\n")

    except Exception as e:
        print(f"\n✗ Error during migration: {str(e)}")
        import traceback
        traceback.print_exc()
        frappe.db.rollback()

if __name__ == "__main__":
    # Run with: bench execute field_services.docs.training.migrate_to_lms.main
    main()
