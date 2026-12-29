# Matematika be streso — project instructions

Updated: 20 November 2026. This is the working reference for future website changes.
The user's latest explicit instruction takes precedence. Verify current source and deployment state before changing anything; this document records decisions, not a guarantee that every feature is healthy.

## Purpose and language

A Lithuanian mathematics teaching website with public video lessons, paid remote help, and private teacher/student workspaces. Students typically solve tasks on paper and upload photos. Use natural Lithuanian for interface text, including correct diacritics. Discuss changes with the owner in their chosen language.

## Source and production

- Production: https://matematikabestreso.lt/
- Cloudflare fallback: https://matematika-be-streso.andrej-spilevoj.workers.dev/
- GitHub repository: AndrejSpilevoj/HappyEverAfter
- Website branch: cloudflare-backend
- App directory: matematika-be-streso/source/full-app/
- Cloudflare Worker: matematika-be-streso
- Branch commits trigger Cloudflare builds. Check build results before saying a change is live.
- Do not merge into main or edit the older GitHub Pages copy unless requested.
- Read README.md, CLOUDFLARE-DEPLOYMENT.md and GOOGLE-DRIVE-SETUP.md when relevant. Keep credentials, tokens, passwords and personal student data out of documentation and commits.
- Domain registration is with IV.lt. Changing DNS does not transfer ownership. Verify actual DNS configuration before changing it.

## Design and writing

- Use the approved warm paper, rust and ink palette and illustrated Einstein homepage.
- Use the approved wordmark for the logo and preserve its proportions.
- Keep text readable: interface labels generally at least 18px; body text around 20px. Compact layouts by reducing unnecessary content and padding, not by making text tiny.
- Maintain clear contrast, consistent alignment, visible gaps and mobile wrapping. Avoid dimmed text, squeezed rows and oversized empty cards.
- Write concise, useful copy. Avoid slogans, explanations of internal implementation and repeated descriptive paragraphs.
- Statistics should be compact. Do not restore the removed "Kaip skaičiuojama?" section, metric descriptions or decorative introduction.
- The permanent "Pranešimų nustatymai" button was removed. Keep email sending operational; retain reconnection/recovery controls when a connection actually needs attention.

## Public pages and content decisions

- The homepage presents lessons for grades 7 and 8, links to the catalogue via “Pamokos”, and offers a rotating free question. Keep the existing menu and subpage names.
- On chapter pages, show the chapter title and lesson list without an introductory paragraph. For chapters with published paid lessons, show the full access-code price list, quantity controls and payment button beside the lesson list. Stack the panels on mobile.
- Remove homepage video players, playlists and related copy. Preserve lesson content and publication controls.
- Services live under "Paslaugos". Preserve the current detailed package copy when making unrelated changes.
- Remote help: 20 € buys four help points; a solution check costs one point and a topic explanation costs two. Points do not expire; preserve existing follow-up terms.
- Emphasize: "Patikrinsiu sprendimą ir paaiškinsiu klaidas." and "Paaiškinsiu tai, ko dar nesupranti."
- Do not restore the removed introductory sentence "Už 20 € įsigyji keturis pagalbos taškus. Atsakymus gausi vaizdo įrašu."
- Footer: one "Apie mane" link to the existing LinkedIn account. Do not restore "Matematika be streso · Tavo tempu."
- Social sharing uses a dedicated image rather than the raw logo. Current asset: /social-preview-v2.png, 1200×630, centered logo approximately 75% of the image width. Preserve safe margins and update Open Graph/Twitter metadata together if changing it.

## Lesson assessments

- Keep tests solvable without a calculator. Use numbers students are expected to recognize or work with by hand.
- Begin with accessible tasks and progress through fixed difficulty tiers. Randomize within each tier.
- Increase difficulty through reasoning that students have already learned or that the lesson demonstrates. Keep typed answers, hints, and worked solutions.
- For the introductory square-root test, use only integer perfect-square radicands from 0 through 225. Apply this limit to every evaluated radicand, including intermediate values if nested roots are taught and later assessed.
- For the introductory cube-root test, begin with whole numbers and use cubes of integers from −5 through 5. Use unit fractions with familiar cube denominators and reserve taught applications for the end.
- In lesson 4.7, begin by isolating x in one step. Build up to two-step inequalities, sign reversal, division and brackets. Reserve greatest and smallest solution questions for the final difficulty tier.
- Use the teacher-only question bank below each lesson to manage the complete test pool. The server samples ten enabled questions in difficulty order, withholding answers until submission. Teacher previews use the interactive quiz without storing results.
- Persist the effective bank on the first edit and retain empty banks. Keep initial question content on the server and keep bank changes separate from lesson publication and the five public sample exercises.

## Private workspaces

- Username/password login; teacher creates accounts. Students must only access their own work.
- Preserve password reset and account deletion. The user prefers deleting stale accounts to a disable-only action.
- Teacher manages separate regular-student and remote-help groups.
- Preserve "Užduotys", "Mokiniai" and "Klausimai". Student question action: "Paklausk mokytojo".
- Questions support an attached screenshot/photo and text explaining the difficulty, with teacher replies.
- Teacher can assign text and/or images to one or several students; students send solution photos.
- Task trash actions currently hide tasks from the teacher's list with Undo, preserving student work and stored files. Do not silently turn this into permanent deletion.
- Google Drive uploads use a dedicated folder for each task/test. Student uploads should carry the student's name; preserve the existing naming implementation.
- Email notifications go to the relevant teacher/student. Removing a settings button must not disable notifications or change notification recipients.

## Printing

- Print tasks as clean A4 worksheets with logo, website, task title, readable instructions and restrained image sizes.
- Exclude navigation, dialogs, interface buttons and conversation clutter.
- Preserve space for student name/date and paper working.
- Predominantly black monochrome screenshots are converted to dark writing on white for printing only. White-background images should remain normal. Do not indiscriminately invert every image or change the screen original.
- Check print pagination and image readability when modifying print styles.

## Analytics

- Statistics are private to the teacher: /?area=teacher&view=statistics.
- Include teacher and student visits as well as other visitors. The latest instruction was "Don't exclude anyone"; do not reintroduce role-based exclusions.
- Preserve the visitor's existing analytics choice. Collection currently requires their permission; do not remove that control as a side effect of simplifying the dashboard.
- Unique visitors represent browser identifiers, not verified individual people. Another device or cleared storage can count separately.
- A new session follows 30 minutes of inactivity. Refreshing within the same session should not inflate visits. Show the daily visit count inside each bar in the statistics chart.
- Available views: visits, unique/returning visitors, return rate, daily trend, devices, approximate cities/countries, referral sources and public page visits; date filters and CSV export. A page visit counts at most once per session for the selected period. Keep URLs on a server-side allowlist, without query parameters or private workspace destinations.
- No raw IP storage. Approximate location comes from Cloudflare request metadata; geography can be inaccurate.
- Retention: up to 365 days. Historical visits from before collection cannot be reconstructed from this tracker.
- Age and gender are not available from normal website requests. Do not invent these values or infer them from names, photos or browsing behavior. No demographic collection has been requested or implemented.

## Code map

Paths are relative to the app directory:

| File | Responsibility |
| --- | --- |
| app/MathSite.tsx | Main interface and teacher/student workspaces |
| app/globals.css | Shared responsive and print styles |
| app/VisitorStats.tsx | Private dashboard and public VisitorCounting component |
| lib/visitor-analytics.ts | Analytics storage and aggregation |
| lib/server.ts | API dispatch and server operations |
| worker/index.ts | Cloudflare entry point and trusted request geography |
| app/privacy/page.tsx | Privacy information |

## Workflow for future changes

1. Inspect current branch, relevant files and any newer instructions; preserve unrelated work.
2. Carry out requested changes through to deployment when website updates are authorized. Do not stop after a plan.
3. Keep changes scoped; preserve authentication, authorization, uploads, notifications and consent behavior.
4. Verify the affected desktop/mobile layout or behavior. For print changes, inspect print output; for data changes, check access boundaries and counting logic.
5. Run relevant repository checks. A successful Cloudflare deployment does not imply TypeScript verification passed.
6. As of 20 November 2026, both the previous commit and the compact-dashboard commit had a failing GitHub "verify" check at "npx tsc --noEmit", while Cloudflare builds succeeded. The exact errors were not diagnosed. Recheck current results; do not assume new failures are pre-existing.
7. Report what changed, deployment status and material verification limits honestly. Do not claim private-page inspection without authenticated access.
8. Update this reference when the owner changes a lasting preference or architecture decision.

## Private Grade 7 drafts

- The teacher can work on textbook transcriptions and separate practice examples in a private editor for eligible unpublished lessons. Keep the five original public lessons excluded even if later hidden. Recheck publication for every read and write.
- Use the regular lesson editor for drafts. Keep the order of drawing IDs in grade7-layout.json stable because uploaded replacements, deletions and widths use one-based slot numbers. Hand-drawn SVGs in lib/grade7-art can carry through to an explicitly approved rewrite. Keep scans confined to the teacher’s reference view and keep older releases unchanged.
- Preserve the original teaching text for comparison within each draft. Keep imports separate from lesson overrides, publication state, existing purchases and question banks. A draft can never be served to a pupil by the lesson route. Replace the old catalogue publication button for these drafts with a previous-version link.
- Do not commit the teacher’s HTML package, book pages, transcriptions, private exports or database files. Test with synthetic data or in isolated in-memory storage.

## Grade 8, Part II

- The four Part II topics use the same section editor, numbered image slots, private references and explicit rewrite approval as Grade 7. The existing inline7 storage prefix is shared. Keep grade-specific import routes separate and retain the g8- prefix for drawing and layout IDs.
- Preserve the original teaching text in editable paragraphs and the corresponding redrawn figures in replaceable image slots. Keep textbook pages and transcriptions exclusively in private storage. Do not include them in Git or public previews.
- Check both scripts/check-grade7-drafts.mjs and scripts/check-grade8-drafts.mjs before deploying changes to shared drafts.
- Keep Part II practice aligned with the corresponding lesson. Use small numbers, familiar situations and clear worked solutions in Lithuanian. Show the method and result immediately after a wrong answer, with retry available. Preserve 50 questions per lesson and 10 per round.

## Grade 7 and 8 practice

- Start every lesson test with direct examples. Progress to small applications using the same skill and manageable arithmetic. Vary the method and the context as well as the numbers. Keep the 10-question rotation, worked solutions and retries.
- Use ordinary keyboard answers. Never require ≤, ≥, <= or >= in a quiz answer. These signs may appear in prompts with numeric or interval answers. Offer tap controls for <, > and intervals. Accept decimal commas and points. Keep the homepage within the first three difficulty levels of published lessons.
- Take the five public examples from the same graded practice as the full test. Keep teacher overrides private. Check the home quiz, free samples and full rounds when changing answer handling.

## Private study

- Keep the Grade 9 chapter, exercises, diagrams, answers and reader addresses in private storage only. Never commit imports or personal data. Grade 9 has no public catalogue, sitemap, payment or quiz entries.
- Only the owner can import or manage readers at /api/mokausi. Separate verified Google study sessions allow reading published and hidden lessons and attempting tests. They do not grant editing, publication, textbook references, student records, submissions or teacher access.
- Follow the book’s lesson boundaries, exercise numbering and order. Support paper practice, with an independent answer reveal and retry for each exercise or part. Run the draft checks and the Google integration checks after access changes.
- A teacher can issue a shared seven-day class code for /api/mokausi/klase. There is no student cap. All devices share one expiry. It opens the Grade 9 chapter and all currently published lessons and tests, with no other unpublished material or editing rights. Keep the two family accounts separate.
- Keep Grade 9 lesson titles regular and slightly tighter than the body text.
