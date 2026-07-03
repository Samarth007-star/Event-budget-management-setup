# Event Budget Management System

A complete Spring Boot 3 + MySQL backend for managing event budgets with multi-level role-based approval, JWT authentication, receipt uploads, audit logs, and reimbursements.

## Tech Stack
- Java 17
- Spring Boot 3.2.5 (Web, Data JPA, Security, Validation)
- MySQL 8 (auto-creates `event_budget_db`)
- Hibernate / JPA
- Maven
- Lombok
- JWT (jjwt 0.11.5)

## Roles
- `ADMIN` — full access, final approver, can delete events
- `MANAGER` — second-level approver, creates events, processes reimbursements
- `COORDINATOR` — first-level approver, creates expenses

## Default Seed Users (created on first run)
| Username      | Password     | Role        |
|---------------|--------------|-------------|
| `admin`       | `admin123`   | ADMIN       |
| `manager`     | `manager123` | MANAGER     |
| `coordinator` | `coord123`   | COORDINATOR |

## Multi-level Approval Workflow
Every expense begins at `COORDINATOR` level and must be approved by:
**COORDINATOR → MANAGER → ADMIN**
Any level can REJECT (terminates) or APPROVE (advances). Final ADMIN approval applies the spend to the category. If total spent exceeds the event budget, the event's `budgetLocked` flag is set and no further expenses can be submitted.

## Run in Eclipse — see SETUP.md
## Sample Postman requests — see POSTMAN.md
