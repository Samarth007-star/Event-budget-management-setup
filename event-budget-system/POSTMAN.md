# Sample Postman Requests

Base URL: `http://localhost:8080`

For every protected request, set this header:
```
Authorization: Bearer <token-from-login-response>
```

---

## 1. Authentication

### Register
`POST /api/auth/register`
```json
{
  "fullName": "Sample Manager",
  "username": "manager2",
  "email": "manager2@example.com",
  "password": "manager123",
  "role": "MANAGER"
}
```

### Login (use seeded admin)
`POST /api/auth/login`
```json
{
  "username": "admin",
  "password": "admin123"
}
```
Response contains `data.token` — copy it.

---

## 2. Events  *(ADMIN or MANAGER)*

### Create event with category-wise budget
`POST /api/events`
```json
{
  "name": "Annual Tech Summit 2026",
  "description": "Indoor 2-day summit",
  "type": "INDOOR",
  "totalBudget": 500000.00,
  "startDate": "2026-06-01",
  "endDate": "2026-06-02",
  "categories": [
    { "name": "Food",      "allocatedAmount": 150000.00 },
    { "name": "Travel",    "allocatedAmount": 200000.00 },
    { "name": "Equipment", "allocatedAmount": 150000.00 }
  ]
}
```

### List events
`GET /api/events`

### Get one event
`GET /api/events/1`

### Change event status (PLANNING / ACTIVE / COMPLETED)
`PUT /api/events/1/status?status=ACTIVE`

### Delete event *(ADMIN only)*
`DELETE /api/events/1`

---

## 3. Expenses  *(any role)*

### Submit JSON expense (no receipt)
`POST /api/expenses`  *(Content-Type: application/json)*
```json
{
  "eventId": 1,
  "categoryId": 2,
  "title": "Speaker travel",
  "description": "Round-trip flights",
  "amount": 18500.00
}
```

### Submit multipart expense WITH receipt file
`POST /api/expenses`  *(Content-Type: multipart/form-data)*

Form fields:
- `data` (Text):
  ```json
  {"eventId":1,"categoryId":1,"title":"Lunch buffet","amount":42000.00}
  ```
- `receipt` (File): pick any PDF / JPG / PNG

### List all expenses
`GET /api/expenses`

### List by status
`GET /api/expenses?status=PENDING`

### List by event
`GET /api/expenses/event/1`

### Get one
`GET /api/expenses/1`

---

## 4. Approvals  *(multi-level workflow)*

Every new expense starts at `approvalLevel = COORDINATOR`. Each approver must match the current required level. Sequence: **COORDINATOR → MANAGER → ADMIN**.

### Step 1 — Coordinator approves
Login as `coordinator` first, then:
`POST /api/approvals/expense/1`
```json
{ "decision": "APPROVED", "comment": "Looks fine" }
```

### Step 2 — Manager approves
Login as `manager`, then:
`POST /api/approvals/expense/1`
```json
{ "decision": "APPROVED", "comment": "OK from finance" }
```

### Step 3 — Admin gives final approval
Login as `admin`, then:
`POST /api/approvals/expense/1`
```json
{ "decision": "APPROVED", "comment": "Final approved" }
```
After admin approval, the expense `status = APPROVED` and the spent amount is applied to the category. If it pushes the total over the event budget, the event is locked.

### Reject at any level
```json
{ "decision": "REJECTED", "comment": "Out of policy" }
```

### See approval trail for an expense
`GET /api/approvals/expense/1`

### Audit log (full)
`GET /api/approvals/audit`  *(ADMIN/MANAGER)*

### Activity timeline for one entity
`GET /api/approvals/audit/EVENT/1`
`GET /api/approvals/audit/EXPENSE/1`

---

## 5. Budget Tracking

### Live budget summary for an event
`GET /api/budgets/event/1`

Returns `totalBudget`, `totalSpent`, `totalRemaining`, `budgetLocked`, plus per-category allocated / spent / remaining.

---

## 6. Reimbursements

### Request reimbursement (only on APPROVED expenses)
`POST /api/reimbursements`
```json
{
  "expenseId": 1,
  "amount": 18500.00,
  "notes": "Paid out of pocket"
}
```

### Process reimbursement *(ADMIN/MANAGER)*
`PUT /api/reimbursements/1/process`
```json
{ "decision": "APPROVED", "comment": "Paid via bank transfer" }
```

### List all *(ADMIN/MANAGER)*
`GET /api/reimbursements`

### My reimbursements
`GET /api/reimbursements/me`

---

## 7. Receipt downloads
Once uploaded, receipts are served at:
`GET /uploads/<generated-filename>`
(Path is returned in `receiptPath` of the expense response.)
