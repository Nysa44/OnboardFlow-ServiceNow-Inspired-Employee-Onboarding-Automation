# OnboardFlow — Employee Onboarding & IT Provisioning Automation

A lightweight, runnable enterprise workflow application demonstrating employee onboarding requests, manager approvals, automatic IT task generation, SLA dates, notifications, task tracking and an audit trail.

> **Important:** This is a ServiceNow-inspired local portfolio prototype. It is not a live ServiceNow application, does not connect to a ServiceNow instance, and does not perform real account/device provisioning. Use it to demonstrate transferable workflow and JavaScript skills. Do not describe it as ServiceNow platform experience unless you separately implement it in a ServiceNow developer instance.

## Requirements
- Node.js 18 or newer
- No npm packages or external database required

## Run locally
1. Extract the ZIP.
2. Open a terminal in the `OnboardFlow` folder.
3. Run:
   ```bash
   node server.js
   ```
4. Open http://localhost:3000

The first run creates `data.json` with two demo requests. All changes are saved to that file. To reset the demo, stop the server, delete `data.json`, and restart.

## Main workflow
1. Create an onboarding request from **New onboarding request**.
2. Open the request from the requests table.
3. Approve or reject it. Approval automatically generates four provisioning tasks.
4. Go to **Provisioning tasks** and update task statuses.
5. When every task is completed, OnboardFlow automatically marks the employee onboarding as completed.
6. Review **Activity log** for the audit trail.

## Features
- Employee request form with required-field and email validation
- Manager approval/rejection flow
- Automatic task generation for hardware, identity/access, application support and HR
- Task assignment and status updates (open, in progress, blocked, completed)
- Due dates and overdue task indicator
- Dashboard KPIs and request/task search and filters
- In-app notifications
- Audit history for request and task events
- JSON file persistence; no third-party dependencies

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/dashboard` | Dashboard KPIs and notifications |
| GET | `/api/requests` | List onboarding requests |
| GET | `/api/requests/:id` | Request, tasks and audit detail |
| POST | `/api/requests` | Create request |
| POST | `/api/requests/:id/decision` | Approve/reject request |
| PATCH | `/api/tasks/:id` | Update task status/assignee |
| POST | `/api/notifications/read` | Mark notifications read |

## Suggested ServiceNow mapping (for a separate developer-instance build)
| OnboardFlow concept | ServiceNow implementation to learn/build |
|---|---|
| Onboarding request | Service Catalog item / Record Producer |
| Request data | Custom table extending Task or a scoped application table |
| Manager approval | Flow Designer approval action |
| IT provisioning tasks | Flow Designer Create Record actions / Catalog Tasks |
| Conditional routing | Flow Designer conditions and decision logic |
| Field validation | Client Scripts and UI Policies |
| Server-side validation | Business Rules / Script Includes |
| External integration | REST Message / IntegrationHub (where available) |
| Request history | Activity stream / audit history |
| Operational reporting | Reports and dashboards |

## Suggested portfolio description (only after you have run and tested it)
**OnboardFlow: Employee Onboarding & IT Provisioning Automation | JavaScript, Node.js, REST APIs, HTML, CSS**
- Built an employee onboarding workflow portal with request submission, manager approvals and automatically generated IT provisioning tasks.
- Implemented REST endpoints, task-state transitions, SLA due dates, notifications and an audit trail with persistent data storage.

## Suggested demo talking points
- Why onboarding requires coordination between HR, managers, identity/access, hardware and application support.
- How approval gates prevent provisioning tasks from starting before authorization.
- How task completion rolls up to the parent onboarding request.
- How the audit trail improves traceability and troubleshooting.
- What would change when implementing this workflow natively in ServiceNow.

## Limitations / production hardening
This is a learning prototype, not a production HR system. It has no authentication/authorization, role-based access control, email delivery, encryption, database migrations, CSRF protection, or integration with corporate identity/device-management systems. The demo data is fictional. Add security and real integrations before any real-world deployment.
