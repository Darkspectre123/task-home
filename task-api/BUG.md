### Bug Report — Task Manager API
### Overview

* While writing unit and integration tests for the Task Manager API, several issues were identified across the service layer, routing layer, and validation logic. These bugs were discovered through test failures and manual inspection of the code.

---

### Bug 1: Incorrect Status Filtering
# Location
```bash
src/services/taskService.js → getByStatus
```

# Current Implementation
```bash 
tasks.filter((t) => t.status.includes(status));
```

**Issue**
- The use of .includes() performs partial matching instead of exact matching.

**Example**
- If a task has:
{ "status": "in_progress" }

**Query:**
```bash 
/tasks?status=pro
```
**What does Output represent**
- Incorrectly returns the task.

## Expected Behavior
- Status filtering should match exact values only.

## Fix
tasks.filter((t) => t.status === status);

## How Discovered
- Through unit testing with partial status values.



### Bug 2: Incorrect Pagination Logic
# Location
```bash
src/services/taskService.js → getPaginated
```

# Current Implementation
- const offset = page * limit;

**Issue**
- Incorrect offset calculation skips the first page of results.

**Example**
- For:
page = 1, limit = 10

- offset = 10 → first 10 items skipped ❌

## Expected Behavior
- Page 1 should start from index 0.

## Fix
const offset = (page - 1) * limit;

## How Discovered
- Through pagination test returning unexpected results.

### Bug 3: Task Priority Reset on Completion
# Location
```bash
src/services/taskService.js → completeTask
```

## Current Implementation
priority: 'medium',

**Issue**
Completing a task resets its priority to "medium" regardless of its original value.

# Impact
- Data inconsistency
- Loss of original priority information

## Expected Behavior
- Priority should remain unchanged.

## Fix
Remove the line resetting priority.

## How Discovered

Observed in unit test after completing a high-priority task.

### Bug 4: Filtering and Pagination Cannot Be Combined
# Location
```bash
src/routes/tasks.js → GET /tasks
```

### Current Logic
```bash
if (status) return filteredTasks;
if (page || limit) return paginatedTasks;
```

**Issue**
- Filtering takes precedence, and pagination is ignored when both are provided.

**Example**
```bash
/tasks?status=todo&page=1&limit=5
```
- Returns all filtered tasks, ignoring pagination.

## Expected Behavior

Filtering should be applied first, then pagination.

## Suggested Fix

Chain operations:
```bash
let tasks = taskService.getAll();
if (status) tasks = tasks.filter(...);
if (page && limit) tasks = paginate(...);
```

## How Discovered

Integration test combining query parameters.

### Bug 5: Incorrect Pagination Condition
# Location

src/routes/tasks.js

### Current Code
```bash
if (page !== undefined || limit !== undefined)
```

**Issue**

Using OR leads to inconsistent behavior when only one parameter is provided.

## Impact

Ambiguous API behavior.

## Suggested Fix

Use stricter condition or defaults:
```bash
if (page !== undefined && limit !== undefined)
```

### Bug 6: PUT Endpoint Allows Partial Updates
# Location
```bash
src/routes/tasks.js → PUT /tasks/:id
```

**Issue**

PUT should replace the entire resource, but the current implementation behaves like PATCH.

## Impact

Violates REST semantics and may lead to inconsistent updates.

## Suggested Fix
```bash
Either:
Enforce full object validation
OR
Change method to PATCH
```

### Bug 7: Empty String Validation Bypass
# Location
```bash
src/utils/validators.js
```

**Example**
```bash
if (body.status && !VALID_STATUSES.includes(body.status))
```

**Issue**

Empty string ("") bypasses validation due to falsy check.

## Impact

Invalid values stored in system.

## Fix
```bash
if (body.status !== undefined && !VALID_STATUSES.includes(body.status))
```

## How Discovered

Edge case testing with empty string input.

### Bug 8: Unrestricted Field Updates
# Location
```bash
src/services/taskService.js → update
```

**Issue**

Allows modification of restricted fields such as:
- id
- createdAt
- completedAt

## Impact

Data integrity risk.

## Suggested Fix

Whitelist allowed fields:
```bash
const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate'];
```

### Improvements / Observations
1. No Validation for Unknown Fields
   - Extra fields are silently accepted.
2. Only First Validation Error Returned
   - Could return multiple errors for better UX.
3. Missing /tasks/:id/assign Endpoint
   - Required by assignment but not implemented.


### FIX IMPLEMENTED (REQUIRED)
**Pagination Bug Fix**

# Approach:

- The issue was identified through failing unit and integration tests.
- Pagination logic incorrectly calculates the offset using:
- Instead of adjusting test expectations, the implementation was corrected to follow standard pagination logic where page indexing starts from 1.

**Fix:**
```bash
const offset = (page - 1) * limit;
```

## Impact
- Fix ensures correct data retrieval
- Aligns API with expected pagination behavior
- Prevents data skipping for first page


### Feature Implemented : Assign Task Endpoint
**Endpoint**
```bash
PATCH /tasks/:id/assign
```

### Functionality

Allows assigning a task to a user by adding/updating the assignee field.

## Design Decisions
- Validation
   Ensured assignee is a non-empty string to prevent invalid or meaningless assignments.

- Error Handling
   Returns 400 for invalid input
   Returns 404 if task does not exist

- Data Integrity
   Used immutable update pattern ```bash { ...task, assignee }``` to avoid unintended side effects.

- Edge Cases Considered
   Empty or whitespace-only assignee
   Non-existent task ID
   Reassignment (overwrites previous assignee)
