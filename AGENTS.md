# Architecture rules

- Use `src/lib/lessonNumbering.ts` for displayed numbers and exercise headings, including administrator answers and exports: the prefix always comes from the module, video positions exclude exercises and publication state, and explicit workbook exercise suffixes take precedence, so all views agree without changing saved IDs.
- Refresh same-user authentication and live content without unmounting the route tree; consume content versions through CourseContext so window-return updates preserve tabs, drafts, players and scroll while real identity changes still gate access.
- Persist admin student-profile tab and scroll in sessionStorage per student, because mobile browsers may reload backgrounded tabs and in-memory state is lost.
- Use uploaded asset pointers resolved to absolute public HTTPS URLs for email images, because email clients cannot load relative paths or unpublished static files.
- Render material answers through the browser-safe materialsResponse formatter using template field metadata; decode structured values only for presentation so exported worksheets remain readable without changing saved responses.
- Publishing a video lesson unlocks its manually locked module (overlay in LiveContentContext), so admins never need a separate module-open step.
- Reuse LibraryUploads in read-only mode for MaterialsPage documents; keep course-scoped database and storage policies so student downloads use the same files without granting anonymous access.
- Resolve self-paced module access from course tier capabilities in CourseContext using enrollment-scoped module copies; central flow gates honor this override without mutating shared content or bypassing lesson publication and enrollment expiry.
- Keep the weekly module release computed from the flow's start date in `src/lib/flows.ts` (one module per week, at 09:00 Europe/Chisinau); a per-flow module count stays a manual administrator override only, so a newly created flow inherits the cadence without any per-flow job or setting.
- Build student invitation and registration links from the canonical public site origin exported by `src/lib/inviteEmail.functions.ts`, never from the origin of the window the administrator is working in, because preview origins are not usable by students.
- Keep ClickUp credentials and task mutations in the server-only sync module; reuse the persisted student task/subtask/comment IDs so exercise saves and briefing regeneration update existing ClickUp records without AI generation or duplicates.

- ClickUp inactivity tags are recomputed by a daily scheduled callback plus an admin button, and cleared on the student's next exercise save, because inactive students emit no events.
- Reuse CuratorUpgrade and its browser-safe contact configuration for the locked START investment module card and direct page; the contact dialog must not grant access or change existing module gates.
- Open Calendar recordings through LiveRecordingDialog and resolve HTTPS provider URLs in liveRecording; allowlisted video providers embed while restricted or unknown providers remain external, so blocked frames never replace the recording action.
- Compose schedule-based module availability with the activation-grandfathered completion gate in `src/lib/moduleProgression.ts`; share template-aware answer validation through `src/lib/exerciseCompletion.ts` so dashboard cards, direct routes and next-module navigation enforce the same state without changing saved content IDs.
- Report unfinished earlier work through the `warning` field of the module access state in `src/lib/moduleProgression.ts` and render it only with `ProgressWarning`, so the non-blocking notice and a later hard gate always list the same items.
- Keep form-fields tables as one DOM that CSS (`.aa-ff` / `.aa-ft` in `src/styles.css`) turns into labelled cards on phones; choice columns use `columnOptions` and still save plain text, so saved answers, exports and completion checks need no second format.
