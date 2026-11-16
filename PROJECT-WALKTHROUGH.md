# Project walkthrough and interview preparation

## Business problem
Employee onboarding is a cross-functional process. HR collects employee details, managers approve requests, and multiple IT teams prepare devices, accounts and software. Email-driven coordination can create delays, duplicated work and poor visibility.

## Proposed solution
OnboardFlow provides one request record and coordinates approval and fulfilment tasks. The manager approval is a gate: no provisioning tasks are created until approval. Each task has a team, assignee, due date and state. When every task reaches Completed, the parent request is automatically completed.

## Architecture
- Browser UI: HTML, CSS and vanilla JavaScript
- Application server: Node.js built-in HTTP server
- API: JSON REST-style endpoints
- Persistence: local JSON file (`data.json`)
- Workflow logic: request approval, task generation, task state transitions, completion roll-up, notifications and audit events

## Test scenarios
1. Submit a valid request and verify it appears as Awaiting approval.
2. Submit with a missing required field and verify validation blocks it.
3. Approve a request and verify four tasks are generated.
4. Reject a pending request and verify no tasks are generated.
5. Change a task from Open to In progress and then Completed.
6. Complete all tasks and verify the parent request becomes Completed.
7. Refresh the browser and verify records remain because they are persisted in `data.json`.
8. Review the audit log and verify the actor and timestamp are recorded.

## Honest interview explanation
“I built a small employee onboarding and IT provisioning workflow prototype to understand how enterprise service-management processes can be automated. It captures a request, routes it through an approval gate, generates fulfilment tasks for different teams, tracks due dates and status, and maintains an audit history. I implemented the prototype with JavaScript and Node.js. I understand that a native ServiceNow implementation would use Service Catalog, Flow Designer, approvals, Business Rules, Client Scripts and platform tables; this local prototype is not itself a ServiceNow instance.”

## Next learning step
Create a Personal Developer Instance through ServiceNow's official developer program (subject to availability), then rebuild the request/approval/task flow using native platform features. Keep screenshots and a short implementation note as evidence of the actual ServiceNow work.
