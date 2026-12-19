# Careerflow Project Plan

## 1. Product goal

Help job seekers tailor a resume and cover letter to each role using their genuine experience, while keeping every application organized. Careerflow should reduce repetitive work while leaving the user in control of every claim and every application.

### Intended first user

An individual job seeker applying to several roles at once, with a CV and job descriptions they can provide. The first version is a responsive web app for individual use; team, recruiter, and university workflows are out of scope.

## 2. User problem and product promise

Job seekers lose track of roles, repeat the same tailoring work, and may have trouble distinguishing a real qualification gap from a weakly worded CV bullet.

**Product promise:** Add a role and a base CV, understand the fit, and create an editable, role-specific resume and cover letter without making up experience.

## 3. MVP scope

### Included

1. **CV upload and profile**
   - Upload a PDF or DOCX CV, extract readable text, and show the extracted content for review.
   - Save a current CV and allow replacement or deletion.
   - Support pasted CV text if a document cannot be parsed.

2. **Job tracker**
   - Add a role with title, company, job description, source URL (optional), location (optional), date added, and notes.
   - View roles in a list or simple status board; search and filter by status.
   - Set and update application status: Saved, Preparing, Applied, Interviewing, Offer, Rejected, Withdrawn.
   - Record application date and next follow-up date, and show upcoming follow-ups in the tracker.

3. **AI CV-to-role analysis**
   - Extract and organize requirements from a job description.
   - Match requirements to specific CV evidence, with an explanation and confidence label.
   - Separate demonstrated matches, partial/unclear evidence, and experience gaps.
   - Suggest edits that improve clarity and relevance while preserving the underlying facts.
   - Let the user inspect and edit suggestions before using them.
   - Prepare an editable, role-specific resume draft for each application from the user’s base CV. Reorder and rephrase supported details; never add unsupported experience.

4. **Cover letter drafting**
   - Generate a role-specific first draft from the job description and user-approved CV evidence.
   - Avoid asserting skills, results, qualifications, or interest that the user has not supplied.
   - Show which CV details support the draft; make the draft editable and copyable.
   - Allow regeneration with user-provided guidance, without losing the current draft.
   - Save each tailored resume and cover letter draft with its application so the user can revise them independently for different roles.

5. **Application detail and activity**
   - Keep the job description, analysis, cover letter, status, dates, and notes together for each role.
   - Record status changes and key dates so the user can see the history of an application.

### Explicitly out of MVP

- Automatic application submission, email sending, or contacting employers.
- Export into polished, formatted CV templates (role-specific editable resume drafts are included; document styling/export can follow).
- Interview question generation (planned follow-on feature).
- Email/calendar integrations and automatic follow-up notifications.
- Job-board scraping, browser extension, team accounts, recruiter tools, or paid plans.
- Multiple CV versions and automatic selection of the best CV for each job.

## 4. Main user journey

1. The user creates an account and uploads a CV or pastes its text.
2. Careerflow extracts the text and asks the user to confirm it looks right.
3. The first signed-in page asks the user to choose a CV, paste a job description, and add the role title and company.
4. After the user confirms AI processing, Careerflow maps requirements to CV evidence and creates editable role-specific resume and cover letter drafts.
5. The user reviews and edits the drafts; the role, analysis, and materials are saved to the tracker.
6. The user updates the application status and dates as they apply and hear back.
7. The tracker surfaces upcoming follow-up dates.

## 5. Key screens

- **Dashboard:** application counts by status, upcoming follow-ups, and recently updated roles.
- **Applications:** searchable/filterable list or board with status and next action visible.
- **Add application:** title/company, job description, optional URL/location/notes.
- **Application detail:** job description, analysis, cover letter, status/date controls, notes, and activity history.
- **My CV:** upload, extracted-text review, replace, and delete controls.

## 6. AI behavior and trust requirements

- Treat the user-confirmed CV and supplied job description as the source of truth.
- Never turn an unsupported requirement into a claim about the user.
- For every match, cite the relevant CV passage or mark the evidence as missing/unclear.
- Label suggestions as wording improvements, missing evidence, or a genuine gap; do not blur those categories.
- Use cautious confidence labels and let users correct the extracted requirements and evidence.
- Keep generated content as a draft. The user reviews and chooses what to copy or use.
- If a CV or job description is too short, unreadable, or ambiguous, say so and ask for correction instead of guessing.

## 7. Data and privacy baseline

### Core records

| Record | Main fields |
| --- | --- |
| User | id, email, created_at |
| CV | id, user_id, filename, extracted_text, uploaded_at, parse_status |
| Application | id, user_id, title, company, description, source_url, location, status, date_added, applied_at, follow_up_at, notes |
| Analysis | id, application_id, cv_id, requirements, evidence_matches, gaps, suggestions, created_at |
| Cover letter | id, application_id, body, supporting_evidence, updated_at |
| Activity | id, application_id, event_type, old_value, new_value, created_at |

Each user’s records must be isolated. CVs and job-search data are sensitive: disclose what is stored and sent for AI processing, protect files and access, and provide clear deletion controls. Set a retention policy before launch. Do not use user documents to train a model unless the user explicitly opts in.

## 8. Suggested implementation shape

Use a conventional web application with:

- A responsive frontend for the dashboard and application workflows.
- An authenticated backend with a relational data store for users, applications, analyses, and drafts.
- Private file storage for uploaded CVs.
- A document-text extraction step for supported files, plus a manual pasted-text fallback.
- A server-side AI integration that receives only the CV text and job description needed for the requested task, and returns structured analysis and draft content.
- Server-side authorization checks on every read and write; never expose AI credentials in the browser.

The specific framework, database/storage provider, and AI provider should be selected before implementation based on the builder’s preferences, expected budget, and data-processing requirements.

## 9. Delivery plan

### Phase 0 — Confirm product decisions

- Confirm launch region and privacy jurisdiction.
- Choose the development stack and AI provider.
- Decide supported file types, retention/deletion behavior, and what user-facing privacy disclosures are needed.

### Phase 1 — Product foundation

- Build the app shell, email-and-password sign-in, navigation, and responsive layout.
- Implement CV upload/paste, text extraction, extracted-text review, and replacement/deletion.
- Implement application create, read, update, status changes, and basic activity history.

### Phase 2 — AI preparation tools

- Add structured job-requirement extraction and CV evidence mapping.
- Present match/partial/gap categories with source evidence and editable suggestions.
- Add cover letter generation, supporting-evidence display, editing, and copying.
- Handle parsing failures, empty inputs, and AI failures with clear recovery paths.

### Phase 3 — Tracker polish and MVP readiness

- Add search, status filters, dashboard counts, and follow-up dates.
- Review privacy controls, account/data deletion, accessibility, and mobile layouts.
- Run a small usability session with job seekers; fix confusing analysis labels and workflow friction before wider release.

## 10. MVP acceptance criteria

- A user can add a CV, verify extracted text, replace it, and delete it.
- A user can create and edit an application with a job description and move it through the defined statuses.
- The analysis shows requirements and links each claimed match to CV evidence; unsupported requirements remain explicit gaps or unclear items.
- Suggestions do not introduce facts absent from the CV.
- A user can generate, edit, and copy a cover letter for a saved role.
- Application status, dates, and follow-up date remain visible when the user returns.
- A user can delete their account data and uploaded CV according to the published retention policy.

## 11. Product signals

Track whether users can complete the core workflow and find the output useful:

- CV-to-first-application setup completion.
- Share of saved applications that receive an analysis and cover letter draft.
- Time from adding a job to producing a reviewed draft.
- Weekly returning users and applications updated per active user.
- User-reported accuracy/trust in evidence matches and gap labels.

Do not optimize for the number of generated words or applications submitted automatically; the value is useful, accurate preparation and reliable tracking.

## 12. Planning decisions still open

1. Which launch country/region should privacy and job-market assumptions target?

**Confirmed direction:** Build a web app for individual job seekers with Next.js, Supabase, the OpenAI API, and Vercel. Use the attached dashboard image as visual inspiration.
**Authentication decision:** Require email-and-password sign-in in the first release. Each user’s CVs and application records belong to their Supabase Auth user and are protected by row-level security and private file access.

## 13. Confirmed technology and hosting plan

| Area | Choice | Responsibility |
| --- | --- | --- |
| Frontend | Next.js | Responsive dashboard and application workflows |
| Backend | Node.js through Next.js API route handlers | Authenticated application operations and server-side AI orchestration |
| Database | Supabase PostgreSQL | User profiles, CV metadata, jobs, analyses, drafts, and activity |
| Authentication | Supabase Auth | Sign-in and user identity |
| AI | OpenAI API | Requirement extraction, evidence-based analysis, and cover letter drafts |
| File storage | Supabase Storage | Private CV uploads |
| Agent orchestration | Tool-calling workflow | Bounded steps for extracting, analyzing, and drafting; user reviews all results |
| Deployment | Vercel | Next.js application and server-side route handlers |

No VPS is needed. Vercel runs the web application and its API routes; Supabase provides managed authentication, PostgreSQL, and file storage. Keep OpenAI credentials on the server. Apply per-user authorization in API routes and Supabase row-level security to user-owned database records; keep CV storage private and authorize file access.

### AI request flow

1. The signed-in user requests analysis or a draft for a saved application.
2. A Next.js API route verifies the session and ownership of the selected CV and application.
3. The route retrieves only the text needed for that task and sends it to the OpenAI API.
4. A bounded tool-calling workflow extracts requirements, maps them to CV evidence, or drafts a letter from approved evidence.
5. The server validates the returned structure, stores the result under the user’s account, and returns it for review.

The workflow must not submit applications, contact employers, or change application status on the user’s behalf. Keep file parsing and AI requests within serverless request limits; if later use requires longer processing, add managed background processing rather than a VPS.

## 14. Visual direction from the reference

Use the screenshots as inspiration for the blue palette, spacious marketing layout, and application board, not as a requirement to reproduce every claim or feature:

- Use a cool royal-blue/indigo primary accent, pale blue-lavender section backgrounds, white cards, and dark navy text. Reserve green, amber, and red for match, partial-evidence, and gap states.
- Keep the public page light, spacious, and centered, with a short welcome message and clear sign-in/sign-up calls to action.
- Give the signed-in product its own application shell with a persistent left navigation rail, profile controls, dashboard summary, and a kanban-style application board.
- Make the job analysis view card-based and easy to scan, with evidence, gaps, and suggested wording visible together.
- Adapt both the public page and product workspace for mobile layouts.

For the MVP, use a transparent match summary with visible requirement-level evidence instead of presenting a single percentage as an objective hiring probability. Defer complex sentiment charts, experience timelines, ATS scoring, report sharing, and annotated PDF export until their value and accuracy are validated.

Because the first release is for a close group, omit public testimonials, success rates, feature marketing sections, and other promotional sections. Do not present a match percentage as a prediction of hiring success. Features shown in the reference, such as automatic job-posting snapshots, job recommendations, and a named “Time Machine,” are not MVP commitments.

### Public landing page and product experience

These are two connected but distinct parts of the first release:

1. **Public landing page (`/`)**
   - Show a brief welcome message explaining that Careerflow helps users organize their job search.
   - Provide clear email/password sign-in and account-creation actions.
   - Skip testimonials, success rates, feature grids, and other promotional sections for the close-group release.

2. **Authenticated product (`/tailor` and app routes)**
   - After sign-in, take users directly to the role-tailoring workspace, the core job the product helps with.
   - Let users choose an extracted CV, paste a job description, review evidence-based fit and genuine gaps, then edit a tailored resume and cover letter.
   - Save each role and its drafts to the user's application tracker; selecting a saved role reopens the drafts.
   - Keep the dashboard and kanban-inspired application board available as supporting workspace pages, with application counts and follow-ups.
   - Keep CV files and user-specific records behind authentication and authorization.

### Public and signed-in navigation

- Public: Home, Log in, Sign up.
- Signed in: Tailor for a role, Dashboard, Applications, My CV, Settings.
- Sign-up and login use email and password. Users who are already signed in should go directly to the product workspace.

### MVP navigation proposal

- Tailor for a role (first signed-in page)
- Dashboard
- Applications
- My CV
- Settings

The image’s “Analysis” view can be an application detail tab or section in the MVP. Reports and separate job-posting libraries can be added later if user feedback calls for them.

## 15. Next planning step

Set the launch-region choice, then break Phase 1 into page-by-page requirements and a Supabase schema/policy plan. The authentication, tech stack, web-first scope, and dashboard visual direction are set.
