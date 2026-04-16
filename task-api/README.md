# Task Manager API – Assignment Submission

## Overview

This repository contains my solution for the Task Manager API assignment.
The work includes bug identification, fixes, testing, and feature implementation.

---

## Features Implemented

* Fixed incorrect pagination logic
* Added unit and integration tests
* Implemented missing endpoint: `PATCH /tasks/:id/assign`
* Improved validation and API behavior

---

## Bug Report

A detailed list of identified issues is documented in:

📄 `BUG.md`

This includes:

* Incorrect status filtering
* Pagination bugs
* Validation issues
* API design inconsistencies
* Data integrity problems

---

## Tech Stack

* Node.js
* Express.js
* JavaScript
* Jest (for testing)

---

## How to Run

```bash
npm install
npm start
```

---

## Running Tests

```bash
npm test
```

---

## API Endpoints

### Get Tasks

```
GET /tasks
```

### Filter Tasks

```
GET /tasks?status=todo
```

### Paginated Tasks

```
GET /tasks?page=1&limit=10
```

### Assign Task

```
PATCH /tasks/:id/assign
```

---

## Notes

* Pagination logic fixed to prevent skipping records
* Validation improved to handle edge cases
* Tests added to ensure correctness

---

## Author

Nafisa Khatoon

## Screenshot

![App Screenshot](assets/test.png)
![App Screenshot](assets/coverage.png)