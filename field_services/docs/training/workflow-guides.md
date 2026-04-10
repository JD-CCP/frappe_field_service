# Field Services Workflow Guides

## Quick Start Workflows

### Workflow 1: Setting Up Your First Team

**Goal**: Create a team and get it ready for scheduling

```
┌─────────────────────────────────────────┐
│ Step 1: Navigate to Teams               │
│ Field Services → Teams → + New          │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 2: Enter Team Information          │
│ • Team Name: [Descriptive Name]         │
│ • Is Active: ✓                          │
│ • Specialization: [Skills]              │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 3: Add Team Members                │
│ • Click "Add Row"                       │
│ • Select Employee                       │
│ • Choose Role (Lead/Member/Support)     │
│ • Repeat for each member                │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 4: Save and Verify                 │
│ • Click Save                            │
│ • Check no validation errors            │
│ • Team ready for assignments            │
└─────────────────────────────────────────┘
```

**Time Required**: 5 minutes
**Result**: Team ready to be assigned to on-call slots

---

### Workflow 2: Creating a Week of On-Call Coverage

**Goal**: Set up Monday-Friday coverage for a team

```
┌─────────────────────────────────────────┐
│ Option A: Manual Creation               │
│ 1. Field Services → On-Call Calendar    │
│ 2. Click Monday date                    │
│ 3. Enter slot details                   │
│ 4. Save                                 │
│ 5. Repeat for Tue-Fri                   │
└─────────────────────────────────────────┘
                    OR
┌─────────────────────────────────────────┐
│ Option B: Recurring Template            │
│ 1. Create template (one time)           │
│ 2. Set pattern: Weekly, Mon-Fri         │
│ 3. Set times: 8 AM - 5 PM              │
│ 4. Generate slots for date range        │
│ 5. Auto-creates all slots               │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Assign Team to Slots                    │
│ 1. Open each slot                       │
│ 2. Add Assignment row                   │
│ 3. Select Team                          │
│ 4. Save                                 │
│ (Or bulk assign from template)          │
└─────────────────────────────────────────┘
```

**Time Required**: 15 minutes (manual), 5 minutes (template)
**Result**: Week of coverage scheduled

---

### Workflow 3: Handling an Emergency Call

**Goal**: Quickly schedule coverage for unexpected situation

```
┌─────────────────────────────────────────┐
│ Step 1: Create Emergency Slot           │
│ • Go to On-Call Calendar                │
│ • Click TODAY                           │
│ • Name: "Emergency - [Customer]"        │
│ • From: NOW                             │
│ • To: +4 hours (estimate)               │
│ • Color: RED                            │
│ • Save                                  │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 2: Check Team Availability         │
│ • Review calendar for available team    │
│ • Or use "Check Availability" tool      │
│ • Identify team with no conflicts       │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 3: Assign Available Team           │
│ • Open emergency slot                   │
│ • Add Assignment                        │
│ • Select available team                 │
│ • Priority: High                        │
│ • Status: Confirmed                     │
│ • Save                                  │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 4: Notify Team                     │
│ • System sends auto-notification        │
│ • Or manually call team lead            │
│ • Provide emergency details             │
│ • Confirm they're en route              │
└─────────────────────────────────────────┘
```

**Time Required**: 5 minutes
**Result**: Emergency coverage assigned and team notified

---

### Workflow 4: Booking a Project with On-Call Coverage

**Goal**: Ensure team is available before starting project

```
┌─────────────────────────────────────────┐
│ Step 1: Open/Create Project             │
│ • Go to Project doctype                 │
│ • Open existing or create new           │
│ • Enter project details                 │
│ • Set Expected Start/End Dates          │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 2: Enable Field Services           │
│ • Find "Field Services" section         │
│ • Check "Requires On-Call Team"         │
│ • Select "Assigned Team" from dropdown  │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 3: Check Availability              │
│ • Click "Check Team Availability"       │
│ • System shows conflicts (if any)       │
│ • View alternative dates if unavailable │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│ Step 4: Book Slot (if available)            │
│ Option A: Link Existing                     │
│ • Select existing on-call slot from list    │
│ • Link to project                           │
│                                              │
│ Option B: Create New                        │
│ • Click "Book On-Call Slot"                 │
│ • Dialog shows project dates                │
│ • Confirm and create slot                   │
│ • Auto-assigns team                         │
│ • Auto-links to project                     │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 5: Save Project                    │
│ • System validates team availability    │
│ • If available: Saves successfully      │
│ • If conflict: Shows error, adjust      │
│ • "Availability Verified" ✓ shows       │
└─────────────────────────────────────────┘
```

**Time Required**: 10 minutes
**Result**: Project booked with verified team availability

---

### Workflow 5: Resolving a Scheduling Conflict

**Goal**: Fix overlapping team assignments

```
┌─────────────────────────────────────────┐
│ Step 1: Identify Conflict               │
│ • Conflict indicator on slot form       │
│ • Or notification/email alert           │
│ • Or review Slot Conflict Log           │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 2: Analyze Conflict                │
│ • Open Slot Conflict Log entry          │
│ • Review conflicting resources:         │
│   - Which team/employee?                │
│   - Which slots overlap?                │
│   - Time period of overlap              │
│ • Click links to view conflicting slots │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│ Step 3: Choose Resolution Strategy          │
│                                              │
│ Option A: Adjust Slot Times                 │
│ • Change one slot's start/end time          │
│ • Eliminate overlap                         │
│                                              │
│ Option B: Reassign Team                     │
│ • Remove assignment from one slot           │
│ • Assign different team                     │
│                                              │
│ Option C: Reassign Individual               │
│ • Remove specific employee from team        │
│ • Assign individual to one slot only        │
│                                              │
│ Option D: Accept Conflict                   │
│ • Override if intentional (rare)            │
│ • Document reason in notes                  │
│ • Requires Manager permission               │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 4: Implement Solution              │
│ • Make chosen changes                   │
│ • Save affected slots                   │
│ • System re-validates                   │
│ • Verify conflict indicator gone        │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 5: Update Conflict Log             │
│ • Open Slot Conflict Log entry          │
│ • Status: Resolved                      │
│ • Resolution Notes: Explain what done   │
│ • Save                                  │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│ Step 6: Communicate Changes             │
│ • Notify affected teams                 │
│ • Update any linked projects            │
│ • Document in team communication log    │
└─────────────────────────────────────────┘
```

**Time Required**: 15 minutes
**Result**: Conflict resolved and documented

---

## Monthly Workflow Checklist

### Beginning of Month

- [ ] Review last month's utilization
- [ ] Generate recurring slots for upcoming month
- [ ] Assign teams to new slots
- [ ] Check for coverage gaps
- [ ] Resolve any scheduling conflicts
- [ ] Communicate schedules to teams
- [ ] Update any PTO/vacation conflicts

### Mid-Month

- [ ] Review active slot status
- [ ] Adjust coverage as needed
- [ ] Address any conflict logs
- [ ] Confirm upcoming assignments
- [ ] Update project linkages

### End of Month

- [ ] Mark completed slots
- [ ] Generate utilization reports
- [ ] Document lessons learned
- [ ] Plan next month's coverage
- [ ] Archive conflict logs

---

## Daily Operations Checklist

### Morning (Start of Day)

- [ ] Review today's on-call assignments
- [ ] Check for overnight conflicts
- [ ] Verify all teams are confirmed
- [ ] Address urgent slot changes
- [ ] Review project schedules

### Mid-Day

- [ ] Monitor active slots
- [ ] Respond to emergency requests
- [ ] Update slot status as needed
- [ ] Check team communications

### End of Day

- [ ] Review completed slots
- [ ] Prepare tomorrow's schedule
- [ ] Log any issues encountered
- [ ] Update conflict resolutions
- [ ] Send overnight handoff notes

---

## Troubleshooting Decision Tree

### "Team is Not Available" Error on Project Save

```
Is the team assigned to overlapping slot?
├─ YES → Review conflicting slot
│         └─ Can you adjust project dates?
│            ├─ YES → Change dates, try again
│            └─ NO → Reassign different team
│                     or create new slot
│
└─ NO → Is team inactive?
        ├─ YES → Activate team or choose different
        └─ NO → Clear cache, try again
                 or contact system admin
```

### Cannot Save Slot

```
What error message appears?
├─ "End time before start time"
│  └─ Check date pickers, verify AM/PM
│
├─ "Slot name already exists"
│  └─ Add date/suffix to make unique
│
├─ "Conflict detected"
│  └─ Review assignments, resolve conflict
│
└─ Other error
   └─ Check required fields, contact support
```

---

## Role-Specific Daily Workflows

### Field Services Manager - Daily Tasks

**Morning** (15 min)
1. Review Slot Conflict Log
2. Approve/override conflicts as needed
3. Check coverage for upcoming week
4. Address escalated issues

**As Needed**
5. Create emergency slots
6. Adjust team assignments
7. Run utilization reports
8. Train coordinators

### Field Services Coordinator - Daily Tasks

**Morning** (20 min)
1. Review today's assignments
2. Confirm all slots are staffed
3. Check for conflicts
4. Verify project linkages

**Ongoing**
5. Create/edit slots as requested
6. Assign teams to coverage
7. Respond to availability checks
8. Update slot status

**End of Day** (10 min)
9. Mark completed slots
10. Prepare tomorrow's handoff

### Team Lead - Daily Tasks

**Morning** (10 min)
1. Review team's schedule for today
2. Check upcoming assignments
3. Note any special requirements
4. Brief team on day's coverage

**As Needed**
5. Update assignment status
6. Report issues to coordinator
7. Confirm team availability

---

## Integration Workflows

### HR Integration: Adding New Employee to Team

```
1. HR creates Employee record
2. Employee activated in system
   ↓
3. Field Services Coordinator notified
4. Add employee to appropriate team
   ↓
5. Update team skills/specialization
6. Assign employee to future slots
   ↓
7. Brief employee on schedule
8. Add to team communication channels
```

### Project Integration: From Lead to Delivery

```
1. Sales creates Project (lead)
2. Estimated dates entered
   ↓
3. Project Manager checks team availability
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

---

## Quick Decision Guides

### "Should I Create a New Team?"

**YES if**:
- ✓ Different geographic coverage area
- ✓ Specialized skills not shared by other teams
- ✓ Distinct shift pattern (e.g., night team)
- ✓ Customer-specific requirements
- ✓ More than 8-10 members in existing team

**NO if**:
- ✗ Just one or two different members
- ✗ Temporary/project-based grouping
- ✗ Can use individual assignments instead
- ✗ Would create scheduling complexity

### "Should I Use Recurring Template or Manual?"

**Recurring Template if**:
- ✓ Regular, predictable pattern (daily/weekly/monthly)
- ✓ Need coverage for extended period (>2 weeks)
- ✓ Same time windows repeat
- ✓ Want automation

**Manual Creation if**:
- ✓ One-time or irregular coverage
- ✓ Each slot has unique requirements
- ✓ Dates/times vary significantly
- ✓ Emergency or ad-hoc needs

### "Should I Override Conflict?"

**ONLY override if**:
- Manager or authorized role
- Valid business reason documented
- Team/employee explicitly agreed
- Temporary/one-time situation
- No alternative solution

**DO NOT override if**:
- Creating excessive workload
- Safety/compliance risk
- Permanent scheduling solution
- Team has not consented

---

*These workflow guides are living documents. Share feedback and suggest improvements!*

**Last Updated**: December 2025
