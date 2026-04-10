# Module 1: Introduction to Field Services

**Duration:** 15 minutes
**Level:** Beginner

## Learning Objectives

By the end of this module, you will:
- Understand what Field Services is and its purpose
- Know the key features and benefits
- Navigate the Field Services interface
- Understand the basic workflow

---

## What is Field Services?

Field Services is a custom ERPNext application designed to manage technical team scheduling, on-call availability, and project resource booking. It helps organizations ensure that the right team is available at the right time for field work.

### Key Problems It Solves

1. **Scheduling Conflicts**: Prevents double-booking of teams
2. **Availability Visibility**: Shows who is on-call at any time
3. **Project Planning**: Ensures teams are available before projects start
4. **Coverage Gaps**: Identifies periods with no on-call coverage
5. **Resource Optimization**: Maximizes team utilization

### How It Integrates with ERPNext

Field Services is **fully integrated** with your existing ERPNext system:

- **Employees**: Uses your existing HR employee records
- **Projects**: Links directly to project management
- **Permissions**: Leverages ERPNext's role-based security
- **Notifications**: Uses ERPNext's email and alert system
- **Calendar**: Built on ERPNext's calendar framework

**Important**: Field Services does NOT handle:
- Resource/equipment allocation (managed separately)
- Time tracking (use Timesheets)
- Task management (use Project Tasks)
- Payroll or compensation

---

## Key Features Overview

### 1. Technical Team Management

Create and manage teams of field technicians:
- Assign employees from ERPNext
- Designate team leads
- Define specializations
- Track team composition

**Example**: "Red Team" with 5 technicians specialized in network installations

### 2. On-Call Slot Management

Visual calendar-based scheduling:
- Create time periods when teams are on-call
- One-time or recurring schedules
- Drag-and-drop calendar interface
- Status tracking (Planned → Active → Completed)

**Example**: "Monday Night Shift" from 6 PM to 2 AM

### 3. Team Assignment

Link teams to on-call slots:
- Assign entire teams or individual technicians
- Priority levels
- Automatic conflict detection
- Assignment status tracking

**Example**: Assign "Blue Team" to all weekend slots in December

### 4. Recurring Templates

Automate repetitive scheduling:
- Define weekly patterns (e.g., Monday-Friday 9-5)
- Monthly patterns (e.g., first weekend of each month)
- Generate multiple slots from one template
- Auto-generation via scheduled jobs

**Example**: "Business Hours Template" generates slots for next 90 days

### 5. Conflict Detection

Prevents scheduling problems:
- Detects overlapping assignments
- Warns when team members are double-booked
- Creates conflict logs for resolution
- Visual indicators on calendar

**Example**: Alert if same technician assigned to two overlapping slots

### 6. Project Integration

Availability-based project booking:
- Check if team is available for project dates
- Link projects to on-call slots
- Prevent booking when team unavailable
- Automatic validation on project save

**Example**: Project can only start if assigned team has available slot

---

## System Navigation

### Accessing Field Services

1. **From Main Menu**:
   - Click on the **sidebar** (three horizontal lines)
   - Locate **Field Services** module
   - Click to open

2. **Desktop Icon** (if configured):
   - From ERPNext home/desktop
   - Click "Field Services" icon

### Field Services Workspace

The Field Services workspace contains:

#### Teams Section
- **Teams** → List all technical teams
- **Team Members** → (child table, viewed within Team)

#### Scheduling Section
- **On-Call Calendar** → Visual calendar view
- **On Call Slot** → List view of all slots
- **Recurring Slot Template** → Template management

#### Management Section
- **Slot Conflict Log** → View and resolve conflicts
- **Reports** → (if configured)

### Key Interface Elements

#### Calendar View
- **Month/Week/Day Toggle**: Switch between views
- **Today Button**: Jump to current date
- **Filter Panel**: Filter by team, employee, status
- **Color Coding**: Visual status indicators

#### List View
- **Filters**: Narrow down records
- **Search**: Find specific slots/teams
- **Bulk Actions**: Operate on multiple records
- **Sort**: Organize by date, name, etc.

#### Form View
- **Sections**: Organized information blocks
- **Child Tables**: Embedded lists (e.g., team members)
- **Custom Buttons**: Special actions (e.g., "Check Availability")
- **Status Indicators**: Visual workflow state

---

## Basic Workflow Overview

### The Field Services Process

```
1. CREATE TEAM
   ↓
2. CREATE ON-CALL SLOTS
   ↓
3. ASSIGN TEAM TO SLOTS
   ↓
4. SYSTEM CHECKS FOR CONFLICTS
   ↓
5. LINK PROJECTS TO SLOTS
   ↓
6. TEAM WORKS ON PROJECT
   ↓
7. SLOT COMPLETES
```

### Example Scenario: Setting Up Coverage for January

**Step 1**: Create "Emergency Response Team"
- Add 4 technicians from Employee list
- Set team lead

**Step 2**: Create on-call slots for January
- Option A: Create manually for specific dates
- Option B: Use recurring template for pattern

**Step 3**: Assign team to slots
- Select slots in calendar
- Assign "Emergency Response Team"
- System checks for conflicts

**Step 4**: Resolve any conflicts
- Review conflict log
- Adjust assignments as needed

**Step 5**: Link project when customer calls
- Create/open project
- Check team availability
- Book on-call slot
- Team notified automatically

---

## User Roles and Permissions

### Field Services Manager
**Access Level**: Full administrative control

**Can Do**:
- Create/edit/delete all records
- Override conflict warnings
- Configure templates
- View all reports
- Manage user permissions

**Typical Users**: Operations Manager, Service Director

### Field Services Coordinator
**Access Level**: Operational management

**Can Do**:
- Create/edit teams and slots
- Assign teams to slots
- View conflicts (cannot override)
- Link projects to slots
- Generate recurring slots

**Cannot Do**:
- Delete completed slots
- Override system conflicts
- Change permissions

**Typical Users**: Scheduling Coordinator, Operations Staff

### Team Lead
**Access Level**: View team schedule

**Can Do**:
- View their team's schedule
- Update assignment status
- Check team availability
- View conflict logs for their team

**Cannot Do**:
- Create/edit slots
- Assign other teams
- Access other team schedules

**Typical Users**: Senior Technicians, Team Supervisors

### Field Technician
**Access Level**: View own schedule only

**Can Do**:
- View their personal on-call schedule
- See upcoming assignments
- View project details for their assignments

**Cannot Do**:
- Edit any records
- See other technician schedules
- Create slots or assignments

**Typical Users**: Field Technicians, Service Engineers

---

## Benefits and Use Cases

### For Management
- **Visibility**: See coverage at a glance
- **Planning**: Prevent scheduling conflicts
- **Optimization**: Identify under-utilized resources
- **Compliance**: Ensure adequate coverage

### For Coordinators
- **Efficiency**: Schedule multiple slots quickly
- **Accuracy**: Automatic conflict detection
- **Flexibility**: Easy to adjust schedules
- **Tracking**: Monitor assignment status

### For Technicians
- **Clarity**: Know when they're on-call
- **Preparation**: See upcoming assignments
- **Communication**: Automatic notifications
- **Fairness**: Transparent scheduling

### Use Case Examples

**Scenario 1: 24/7 IT Support**
- Company needs round-the-clock coverage
- Three teams rotate: Day/Evening/Night
- Recurring template generates shifts automatically
- Projects scheduled during appropriate team hours

**Scenario 2: Emergency Response**
- On-call team needed for urgent service calls
- Specific technicians available different days
- Calendar shows who to call when emergency arises
- Projects tagged with on-call team for accountability

**Scenario 3: Seasonal Projects**
- Busy season requires extra coverage
- Temporarily expand team assignments
- Book projects only during available periods
- Track utilization for staffing decisions

---

## Common Terminology

| Term | Definition |
|------|------------|
| **On-Call Slot** | A specific time period when a team may be assigned for field work |
| **Assignment** | Linking a team or individual to an on-call slot |
| **Conflict** | When a team/person is assigned to overlapping slots |
| **Recurring Template** | Pattern for generating multiple slots automatically |
| **Team Member** | An employee who belongs to a technical team |
| **Availability** | Whether a team is free during a specific time period |
| **Booking** | Reserving an on-call slot for a specific project |

---

## Exercise: Explore the Interface

### Task 1: Navigate to Field Services
1. Log into your ERPNext instance
2. Open the sidebar menu
3. Find and click on "Field Services"
4. Familiarize yourself with the workspace layout

### Task 2: View Existing Data (if any)
1. Click on "Teams" → See if any teams exist
2. Click on "On-Call Calendar" → View the calendar
3. Try switching between Month, Week, and Day views
4. Click the "Today" button to return to current date

### Task 3: Understand Your Role
1. Check what buttons/actions are available to you
2. Try creating a new record (if permitted) and explore the form
3. Note which fields are required vs. optional
4. Close without saving

---

## Knowledge Check

### Question 1
What is the primary purpose of Field Services?
- A) Track employee time and attendance
- B) Manage equipment inventory
- C) Schedule team availability and prevent conflicts ✓
- D) Process payroll for technicians

### Question 2
Field Services integrates with which ERPNext modules? (Select all that apply)
- A) HR (Employee) ✓
- B) Projects ✓
- C) Manufacturing
- D) Accounting

### Question 3
What does an "on-call slot" represent?
- A) A physical location for field work
- B) A time period when a team may be available ✓
- C) A specific customer requirement
- D) An equipment checkout period

### Question 4
Who can override conflict warnings?
- A) All users
- B) Field Technicians
- C) Team Leads
- D) Field Services Manager ✓

### Question 5
True or False: Field Services handles equipment/resource allocation.
- False ✓ (This is explicitly out of scope)

---

## What's Next?

Now that you understand the basics of Field Services, you're ready to learn about creating and managing teams.

**Proceed to:** [Module 2: Managing Technical Teams](02-managing-teams.md)

---

## Additional Resources

- **Video Tutorial**: "Field Services Overview" (12 minutes)
- **Quick Start Guide**: One-page workflow diagram
- **FAQ**: Common questions about Field Services
- **Support**: Contact your system administrator

---

**Module Completion**: ✓ You've completed Module 1!

*Estimated time to complete: 15 minutes*
*Questions or feedback? Contact your training coordinator*
