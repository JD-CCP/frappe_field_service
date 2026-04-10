# Module 3: On-Call Slot Management

**Duration:** 45 minutes
**Level:** Intermediate

## Learning Objectives

By the end of this module, you will:
- Create one-time on-call slots
- Use the calendar interface effectively
- Filter and search slots
- Edit and manage slot status
- Perform bulk operations
- Understand slot lifecycle

---

## Understanding On-Call Slots

### What is an On-Call Slot?

An **On-Call Slot** represents a specific time period during which a team (or individual) may be available for field service work.

### Key Concepts

- **Time-Bounded**: Every slot has a start and end datetime
- **Status-Driven**: Slots progress through lifecycle stages
- **Assignment-Ready**: Slots can be assigned to teams
- **Project-Linkable**: Projects can book slots for coverage
- **Visual**: Display in calendar for easy planning

### Slot vs. Assignment

**Important Distinction**:
- **Slot** = The time period (e.g., "Monday 9 AM - 5 PM")
- **Assignment** = Linking a team to that slot

You create slots first, then assign teams to them.

---

## Creating On-Call Slots

### Method 1: From List View

#### Step 1: Navigate to On-Call Slots

1. Open Field Services workspace
2. Click **"On Call Slot"** (under Scheduling section)
3. Click **"+ New"** button

#### Step 2: Enter Slot Details

**Slot Name** (Required)
- Descriptive name for the slot
- Examples: "Monday Day Shift", "Emergency Coverage Jan 15", "Weekend On-Call"
- Must be unique
- **Tip**: Include date/time reference in name

**From Datetime** (Required)
- Start date and time
- Format: YYYY-MM-DD HH:MM:SS
- Use date picker or type manually
- **Best Practice**: Set to shift start time

**To Datetime** (Required)
- End date and time
- Must be after "From Datetime"
- System validates this automatically
- **Best Practice**: Set to shift end time

**Slot Type** (Select)
- **One-Time**: Single occurrence (this module)
- **Recurring**: Generated from template (Module 4)
- Default: One-Time

**Status** (Select)
- **Planned**: Slot created, not yet started
- **Active**: Slot is currently in progress
- **Completed**: Slot has ended
- **Cancelled**: Slot was cancelled
- Default: Planned
- **Note**: Status can be auto-updated by scheduled jobs

**Description** (Optional)
- Rich text field for additional details
- Use for special instructions, requirements, notes
- Supports formatting

**Color** (Color Picker)
- Calendar display color
- Default: Green (#4CAF50)
- Use color coding for slot types:
  - Green: Standard shifts
  - Red: Emergency coverage
  - Blue: Project-specific
  - Yellow: Training/backup

**Total Hours** (Read-Only)
- Auto-calculated from From/To datetimes
- Updates automatically when dates change
- Displayed in decimal format (e.g., 8.5 hours)

#### Step 3: Save the Slot

1. Click **"Save"**
2. System validates:
   - End time after start time
   - Slot name is unique
   - Required fields completed
3. Slot is created and appears in calendar
4. Ready for team assignment (Module 5)

---

### Method 2: From Calendar View

The calendar interface provides a visual way to create slots.

#### Step 1: Open Calendar

1. Field Services workspace
2. Click **"On-Call Calendar"**
3. Calendar displays existing slots

#### Step 2: Create Slot by Clicking

**Option A: Single-Click Create**
1. Click on a date in calendar
2. Quick-create dialog appears
3. Enter slot name
4. Times default to day boundaries
5. Click "Create"

**Option B: Drag to Create**
1. Click and drag across time period
2. Dialog appears with start/end pre-filled
3. Enter slot name
4. Click "Create"

#### Step 3: Adjust Details

1. Click on newly created slot
2. Form opens
3. Add description, change color, etc.
4. Save

---

## Calendar Interface

### Calendar Views

#### Month View
- **Purpose**: High-level overview
- **Shows**: All slots in month
- **Best For**: Planning, identifying gaps
- **Navigation**: Click arrows or month/year at top

#### Week View
- **Purpose**: Detailed weekly schedule
- **Shows**: Hour-by-hour breakdown
- **Best For**: Daily operations, shift planning
- **Navigation**: Click week arrows

#### Day View
- **Purpose**: Single day details
- **Shows**: All slots for one day
- **Best For**: Daily coordination
- **Navigation**: Click day arrows

### Calendar Controls

**View Toggle**
- Buttons: Month | Week | Day
- Switches between view modes
- Preserves current date focus

**Today Button**
- Jumps to current date
- Useful after navigating to past/future
- Highlights today in all views

**Date Navigator**
- Left/Right arrows
- Jump by month, week, or day (depends on view)
- Month/Year dropdown for quick jumps

**Refresh Button**
- Reloads calendar data
- Use after making changes elsewhere
- Ensures up-to-date display

---

## Filtering and Searching Slots

### Using Filters

In List View, apply filters to narrow results:

#### Filter by Team
1. Click **"Add Filter"**
2. Select "Team"
3. Choose team name
4. Shows only slots assigned to that team

#### Filter by Status
1. Click **"Add Filter"**
2. Select "Status"
3. Choose status (Planned/Active/Completed/Cancelled)
4. Shows slots in that status

#### Filter by Date Range
1. Click **"Add Filter"**
2. Select "From Datetime"
3. Choose operator (e.g., ">=")
4. Enter start date
5. Add second filter for "To Datetime" with "<="
6. Shows slots in date range

#### Filter by Employee
1. Click **"Add Filter"**
2. Select "Employee" (searches assignments)
3. Choose employee name
4. Shows slots where that employee is assigned

### Search Functionality

**Quick Search**:
1. Use search box at top of list
2. Enter slot name or part of name
3. Results update instantly
4. Case-insensitive

**Advanced Search**:
1. Click funnel icon
2. Build complex filter expressions
3. Save filters for reuse
4. Export filtered results

---

## Managing Slot Status

### Status Lifecycle

```
PLANNED → ACTIVE → COMPLETED
           ↓
        CANCELLED
```

### Changing Status Manually

#### Method 1: From Form
1. Open slot record
2. Change "Status" dropdown
3. Save

#### Method 2: Bulk Update
1. In list view, select multiple slots (checkboxes)
2. Click "Actions" dropdown
3. Select "Set Status"
4. Choose new status
5. Confirm

### Automated Status Updates

**Via Scheduled Jobs** (if configured):

- **Activate Slots**: Automatically changes "Planned" → "Active" when start time reached
- **Complete Slots**: Automatically changes "Active" → "Completed" when end time passed
- **Runs**: Hourly (typically)

**Manual Override**: You can manually change status regardless of dates

---

## Editing Existing Slots

### Modifying Slot Details

1. Open slot from list or calendar
2. Edit fields as needed
3. **Important**: Changing dates may create conflicts
4. System re-validates assignments
5. Conflict warnings appear if issues detected
6. Save changes

### Changing Slot Times

**Scenario**: Extend shift by 2 hours

1. Open slot
2. Update "To Datetime" (add 2 hours)
3. System recalculates "Total Hours"
4. Checks for new conflicts
5. Save

**Scenario**: Move slot to different day

1. Open slot
2. Update both "From" and "To" datetimes
3. Keep duration same, change dates
4. System checks conflicts for new time
5. Save

### Adding/Removing Assignments

Assignments are covered in Module 5, but note:
- Assignments are in child table on slot form
- Can be added/removed from slot form
- Or managed from separate assignment interface

---

## Deleting and Cancelling Slots

### When to Cancel vs. Delete

**Cancel** (Recommended):
- Slot is no longer needed
- Want to preserve history
- Linked to project or has assignments
- For reporting/audit purposes

**Delete**:
- Slot was created in error
- Duplicate slot
- Test/training data
- No historical value

### Cancelling a Slot

1. Open slot
2. Change Status to "Cancelled"
3. Add note in Description (reason for cancellation)
4. Save
5. Slot remains in system but marked cancelled

### Deleting a Slot

1. Open slot
2. Click "Menu" (three dots)
3. Select "Delete"
4. Confirm deletion
5. **Warning**: Cannot be undone

**Restrictions**:
- Cannot delete completed slots (by default)
- Cannot delete if project is linked
- Role permissions may prevent deletion

---

## Bulk Operations

### Scenario: Create Multiple Slots

**Goal**: Create week of day shifts (Monday-Friday, 9 AM - 5 PM)

**Manual Method**:
1. Create Monday slot
2. After saving, click "Menu" → "Duplicate"
3. Change date to Tuesday
4. Repeat for Wed, Thu, Fri

**Better Method**: Use Recurring Templates (Module 4)

### Scenario: Cancel All Future Slots for a Team

1. Go to On Call Slot list
2. Add filters:
   - Team = "Specific Team"
   - Status = "Planned"
   - From Datetime > Today
3. Select all (checkbox at top)
4. Actions → Set Status → "Cancelled"
5. Confirm

### Scenario: Export Slot Schedule

1. Apply desired filters (date range, team, etc.)
2. Click "Menu" (three dots in list view)
3. Select "Export"
4. Choose format (Excel, CSV)
5. Download file

---

## Best Practices

### Naming Conventions

**Include Key Information**:
- Date or date range
- Shift type
- Team (if pre-assigned)

**Good Examples**:
- "2025-01-15 Emergency Shift"
- "Week of 01/20 - Day Coverage"
- "Jan Q1 Weekend On-Call"

**Poor Examples**:
- "Shift 1"
- "Coverage"
- "ABC"

### Time Management

**Buffer Time**:
- Add 15-30 minutes between shifts
- Allows for handoff, travel time
- Reduces back-to-back conflicts

**Consistent Boundaries**:
- Use same start/end times for similar shifts
- E.g., All day shifts: 8:00 AM - 4:00 PM
- Makes patterns recognizable

**Realistic Durations**:
- Don't create slots longer than practical
- Consider breaks, rest requirements
- For 24-hour coverage, use multiple shifts

### Calendar Organization

**Color Coding Strategy**:
- Standard shifts: Green
- Emergency/priority: Red
- Project-specific: Blue
- Training: Yellow
- Backup coverage: Orange

**Consistent Descriptions**:
- Use template format for descriptions
- Include: Purpose, special requirements, contact info
- Makes scanning easier

---

## Common Scenarios

### Scenario 1: Emergency Slot Creation

**Situation**: Unexpected customer emergency requires immediate coverage

**Steps**:
1. Navigate to On-Call Calendar
2. Click on current date
3. Enter:
   - Slot Name: "Emergency - [Customer Name]"
   - From: Current time
   - To: +4 hours (estimated)
   - Color: Red
4. Save
5. Immediately assign available team (Module 5)
6. Link to project when created

### Scenario 2: Scheduled Maintenance Window

**Situation**: Monthly maintenance requires specific coverage

**Steps**:
1. Create slot:
   - Name: "Monthly Maintenance - January"
   - From: 2025-01-15 22:00 (10 PM)
   - To: 2025-01-16 06:00 (6 AM)
   - Description: "Scheduled system maintenance, standby coverage"
   - Color: Blue
2. Save
3. Assign specialized maintenance team
4. Note in description: system access details

### Scenario 3: Holiday Coverage

**Situation**: Need on-call coverage for holiday weekend

**Steps**:
1. Create slot:
   - Name: "Memorial Day Weekend Coverage"
   - From: 2025-05-24 00:00
   - To: 2025-05-27 00:00
   - Description: "Extended holiday weekend, reduced staff"
   - Color: Orange
2. Save
3. Assign volunteer team members
4. Send notification about holiday pay/comp time

---

## Troubleshooting

### Issue: Cannot Save Slot - "End time must be after start time"

**Cause**: To Datetime is before or equal to From Datetime

**Solution**:
1. Check date pickers carefully
2. Ensure AM/PM is correct (if 12-hour format)
3. Verify year is correct (easy typo)
4. End time must be at least 1 minute after start

### Issue: Slot Name Already Exists

**Cause**: Duplicate slot name

**Solution**:
- Add date suffix: "Day Shift - 01/15"
- Add version: "Day Shift v2"
- Add location: "Day Shift - North"
- Or use auto-naming series (configured by admin)

### Issue: Slot Doesn't Appear in Calendar

**Causes**:
- Calendar filters are active
- Slot is far in past/future
- Status is "Cancelled"
- Display issue

**Solution**:
1. Click "Clear Filters" in calendar
2. Click "Today" then navigate to slot date
3. Check slot status is not "Cancelled"
4. Refresh browser
5. Check slot actually saved (view in list)

### Issue: Cannot Delete Slot

**Cause**: Slot has assignments, linked project, or is completed

**Solution**:
- Remove all assignments first
- Unlink from project
- Cancel instead of delete
- Check user permissions

---

## Hands-On Exercises

### Exercise 1: Create a Week of Shifts

**Task**: Create Monday-Friday day shifts

1. Create first shift:
   - Name: "Week 1 Monday Day Shift"
   - From: Next Monday 8:00 AM
   - To: Same day 4:00 PM
   - Status: Planned
2. Save
3. Duplicate for Tuesday (change name and dates)
4. Repeat for Wed, Thu, Fri
5. View in calendar to verify

### Exercise 2: Use Calendar Filters

**Task**: Filter calendar to specific team

1. Open On-Call Calendar
2. Click "Add Filter"
3. Select your test team from Module 2
4. Observe filtered view
5. Clear filter
6. Try filtering by status "Planned"

### Exercise 3: Modify and Cancel

**Task**: Practice slot management

1. Open one of your created slots
2. Change end time to 2 hours later
3. Change color to red
4. Save
5. View in calendar (verify color)
6. Open slot again
7. Change status to "Cancelled"
8. Save
9. Verify in list (should show cancelled)

---

## Knowledge Check

### Question 1
What happens if you try to create a slot where "To Datetime" is before "From Datetime"?
- A) Slot creates successfully
- B) Times are auto-swapped
- C) Validation error prevents saving ✓
- D) Slot saves but with warning

### Question 2
Which status should you use when a slot is no longer needed but you want to keep the record?
- A) Planned
- B) Active
- C) Completed
- D) Cancelled ✓

### Question 3
What does the "Total Hours" field display?
- A) Hours the team worked
- B) Hours billed to customer
- C) Duration between start and end times ✓
- D) Hours remaining until slot starts

### Question 4
Can you create an on-call slot without assigning a team?
- A) No, team is required
- B) Yes, slots and assignments are separate ✓
- C) Only if status is "Planned"
- D) Only for one-time slots

### Question 5
True or False: You can change the dates of an existing slot after it's created.
- True ✓ (But may trigger conflict checks)

---

## Summary

In this module, you learned:

- ✓ How to create on-call slots using forms and calendar
- ✓ Navigate and use the calendar interface
- ✓ Filter and search for specific slots
- ✓ Manage slot status through lifecycle
- ✓ Edit, cancel, and delete slots
- ✓ Perform bulk operations efficiently

### Key Takeaways

1. **Slots define time periods**, assignments link teams to them
2. **Calendar view** provides visual scheduling interface
3. **Status management** tracks slot lifecycle
4. **Filters** help narrow down large slot lists
5. **Bulk operations** improve efficiency for repetitive tasks

---

## What's Next?

Now that you can create and manage on-call slots, you'll learn how to automate recurring schedules using templates.

**Proceed to:** [Module 4: Recurring Slots and Templates](04-recurring-templates.md)

---

## Additional Resources

- **Video Tutorial**: "Creating and Managing On-Call Slots" (20 minutes)
- **Video Tutorial**: "Calendar Interface Masterclass" (10 minutes)
- **Quick Reference**: Slot Management Cheat Sheet
- **Template**: Weekly Shift Schedule Planner
- **FAQ**: Common slot management questions

---

**Module Completion**: ✓ You've completed Module 3!

*Estimated time to complete: 45 minutes*
*Hands-on exercises: 3 practical tasks*
