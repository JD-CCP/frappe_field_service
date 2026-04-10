# Field Services - Quick Reference Guide

## One-Page Cheat Sheet

### Common Tasks

#### Create a Team
1. Field Services → Teams → + New
2. Enter Team Name
3. Add Members (select employees)
4. Save

#### Create On-Call Slot
1. Field Services → On-Call Calendar
2. Click on date/time
3. Enter Slot Name, dates
4. Save

#### Assign Team to Slot
1. Open On Call Slot
2. In Assignments table → Add Row
3. Assignment Type: Team
4. Select Team
5. Save

#### Check Team Availability
1. From Team or Project form
2. Click "Check Availability" button
3. Enter date range
4. View conflicts (if any)

#### Book Project with On-Call Slot
1. Open Project
2. Check "Requires On-Call Team"
3. Select Team
4. Click "Book On-Call Slot"
5. Confirm slot details
6. Save

---

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| New Record | `Ctrl + K` → Type doctype name |
| Save | `Ctrl + S` |
| Submit | `Ctrl + Shift + S` |
| Close | `Esc` |
| Search | `Ctrl + G` |
| Global Search | `Ctrl + K` |

---

## Status Values

### On Call Slot Status
- **Planned** - Slot created, not yet started
- **Active** - Currently in progress
- **Completed** - Ended
- **Cancelled** - No longer needed

### Assignment Status
- **Assigned** - Team assigned, not confirmed
- **Confirmed** - Team acknowledged
- **In Progress** - Slot is active, team on duty
- **Completed** - Slot finished

### Conflict Status
- **Open** - New conflict detected
- **Acknowledged** - Aware, working on resolution
- **Resolved** - Conflict fixed
- **Ignored** - Accepted/overridden

---

## Common Filters

### View This Week's Slots
```
From Datetime >= Start of Week
To Datetime <= End of Week
```

### View My Team's Schedule
```
Team = [Your Team Name]
Status != Cancelled
```

### View Active Slots Only
```
Status = Active
```

### View Unassigned Slots
```
Assignments = Empty
Status = Planned
```

---

## Color Coding Recommendations

| Color | Use For |
|-------|---------|
| 🟢 Green | Standard shifts |
| 🔴 Red | Emergency coverage |
| 🔵 Blue | Project-specific |
| 🟡 Yellow | Training/development |
| 🟠 Orange | Backup coverage |
| 🟣 Purple | Special events |

---

## Formulas

### Calculate Coverage Hours
```
Total Hours = (To Datetime - From Datetime) / 3600
```

### Team Utilization
```
Utilization % = (Assigned Hours / Available Hours) × 100
```

---

## Important Links

- [Full User Manual](../user-manual.md)
- [Video Tutorials](../videos/)
- [FAQ](../faq.md)
- [Support](mailto:support@example.com)

---

## Emergency Contacts

| Role | Contact |
|------|---------|
| Field Services Manager | [Name] - [Phone] |
| System Admin | [Name] - [Email] |
| Help Desk | [Extension] |

---

## Tips & Tricks

### Tip 1: Duplicate Slots Quickly
After creating a slot, use Menu → Duplicate to create similar slots faster

### Tip 2: Use Description Templates
Save common descriptions (e.g., "Standard day shift, no special requirements") for copy-paste

### Tip 3: Set Default Filters
Save frequently-used filters to load them with one click

### Tip 4: Bulk Status Update
Select multiple slots → Actions → Set Status for batch updates

### Tip 5: Export for External Calendar
Export slots to CSV, import into Outlook/Google Calendar

---

## Common Error Messages

| Error | Meaning | Solution |
|-------|---------|----------|
| "Employee cannot be added twice" | Duplicate in team | Remove duplicate row |
| "End time must be after start" | Invalid date range | Check dates/times |
| "Team unavailable" | Conflict detected | Check assignments, resolve conflict |
| "Slot name must be unique" | Duplicate name | Change slot name |

---

## Best Practices

1. ✓ Name slots consistently (include dates)
2. ✓ Use recurring templates for patterns
3. ✓ Check conflicts before saving
4. ✓ Cancel (don't delete) historical slots
5. ✓ Color-code for visual clarity
6. ✓ Add descriptions for special requirements
7. ✓ Review schedule weekly
8. ✓ Confirm assignments with teams
9. ✓ Document conflict resolutions
10. ✓ Backup schedule data regularly

---

*Print this page for quick reference at your desk!*

**Last Updated**: December 2025
**Version**: 1.0
