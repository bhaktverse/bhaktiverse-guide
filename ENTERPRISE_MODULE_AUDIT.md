# BhaktVerse — module-wise enterprise readiness audit

## Conclusion

**Not enterprise-certified.** This audit identifies concrete source-level defects, records priority fixes, and distinguishes live checks from unverified claims. RLS being enabled does not prove every policy is correct. Active cron schedules do not prove jobs succeed. No million-row benchmark or independent astronomical accuracy certification was performed.

## Priority fixes applied

Earlier portions of this request applied database migrations and deployed functions for reward guards, atomic job tokens, festival-job authorization, bounded reward inputs, community counter protection, audit identity protection, and operations retention. The resumed pass additionally fixes identity-keyed admin authorization, auth bootstrap failure recovery, complete-response audio caching, cache-clear cancellation, and sanitized discovery errors.

| Module | Priority finding | Change applied | Verification / remaining gap |
| --- | --- | --- | --- |
| Authentication | Session initialization rejection could leave access verification spinning; old session lookup could overwrite a newer auth event | Resolve loading on failure; ignore stale bootstrap results; prevent state writes after unmount | Source and public-route checks; real signed-in session unavailable |
| Admin access | Previous admin result could survive an identity switch | Bind result to checked user ID and discard cancelled responses | Backend permissions remain required; signed-in identity-switch verification unavailable |
| Gamification | Caller-role guard blocked trusted reward writes; cap admission raced | Use effective execution identity for guards; serialize activity admission per user; bound mantra count; challenge insertion handles conflicts | Database migrations applied earlier; actual authenticated award/readback not verified |
| Community | Owners could set counters and feature flags | Server triggers protect counters, ownership and feature flag; bound post/comment lengths | Moderation approval, spam controls, parent visibility and same-post reply validation still need work |
| Admin mutations | Save/delete handlers ignored returned errors | Palm/comment deletion and admin community/calendar handlers now check errors; community admin actions attempt audit logging | Audit recording is not transactional or comprehensive; no guarantee every admin mutation is logged |
| Jobs / notifications | Festival fanout unauthenticated; one-time tokens replayable concurrently | Festival job requires authorization; cron supplies purpose token; shared helper consumes token atomically | Anonymous festival request returned 401 earlier; run locks and notification deduplication still missing |
| Astrology engine | Sidereal-time seconds were treated as radians; caller supplied chart owner | Correct conversion to degrees; validate calendar/time/coordinates; derive owner from verified JWT | Invalid date rejected and valid chart returned earlier; existing cache invalidation and reference-chart accuracy still need work |
| Kundali | Invalid signs silently coerced to Aries; Tara scores differed between frontend/server | Reject invalid API signs; synchronize integer Tara table; scoring regression tests | Still a sign-based approximation, not natal-Moon/nakshatra Ashta Koot certification |
| Horoscope | Rashi saving fabricated a DOB and ignored save errors | Check writes; use local preference if no real birth profile exists | Device preference restoration and astronomical Moon-rashi detection remain incomplete |
| Tarot | Normal function errors did not trigger fallback | Reject failed/empty interpretation response so stored card meanings appear | General-guide endpoint branch and shuffle quality remain pending |
| Audio / offline | Partial streams could masquerade as full downloads; query identity ignored; clear left another cache intact | Store only HTTP 200; preserve query identity; remove both caches; cancel queued/in-flight application downloads on clear | Focused regression tests added; service-worker update/old-cache migration and byte budgets remain pending |
| Operations | QA/job records accumulate indefinitely | Daily retention introduced for QA results/runs, ingestion runs and expired tokens | Retention behavior and successful schedule execution need operational observation |

## Remaining module gaps — prioritized backlog

### P0 — before sensitive or accuracy-dependent production use

1. **PDF rendering:** caller HTML can contain active content and network resources; enforce renderer isolation, server-side entitlement, actual body limits, and quotas. Removing a URL input alone does not eliminate SSRF.
2. **Palm privacy:** current upload path and owner policy disagree; public community-media storage is inappropriate for biometric images. Introduce private storage, signed retrieval and coordinated image/history deletion without widening access to existing images.
3. **Palm/CV identity:** await CV processing for the exact image being analyzed; first/last-image mismatch and name-only reuse can attach the wrong scan.
4. **Panchang:** replace heuristic lunar arithmetic/fixed sunrise with location/timezone-aware ephemeris output. Do not market synthetic fields as accurate Panchang.
5. **Kundali correctness:** derive sidereal natal Moon longitude/nakshatra from both birth records; validate time/location and use documented authoritative scoring tables.
6. **Rewards evidence:** daily challenges still do not validate actual target progress, and activities are self-attested. Serialization/caps do not prove a chant, visit or donation occurred.
7. **Community authorization:** scope comments/likes to parent-post visibility and validate that reply parent belongs to the same post.

### P1 — reliability, abuse resistance and scale

- Enforce real streamed-body size limits, schemas and signature/dimension checks for vision payloads.
- Extend server-side usage budgets to vision, TTS, translations and rendering. Public paid-provider endpoints need bounded anonymous budgets without breaking public browsing.
- Add deadlines and cancellation to every external fetch, bounded concurrency and job-level run locks.
- Propagate purpose-specific job credentials from ingestion orchestration to each child function; child functions using admin-JWT-only checks are incompatible with cron-token calls.
- Make account deletion transactional/resumable and verify every database/object delete before claiming completion.
- Add moderation approval/rejection workflow, persisted reports and server-side spam limits.
- Add database-driven admin auditing covering roles/settings/calendar/content, tied atomically to mutations.
- Numerology cache keys must include owner, language and model/version; handle unique collisions and return computed output on persistence failure. Non-Latin name mapping needs a documented method.
- Revalidate/clear chart caches computed with the previous sidereal conversion; include engine version and canonical default values in cache identity.
- Add server pagination to audio, scripture, temple, calendar and most admin collections; avoid silent Supabase response-cap truncation.
- Use server aggregates for analytics and active-member counts rather than downloading IDs/timestamps.
- Persist chat messages incrementally instead of rewriting complete conversations; detect save failures.
- Add cursor pagination for palm/Kundali history and comments, preserving all older records.
- Fetch selected scripture chapter content on demand and validate saved reading position.
- Add explicit load-error/retry states for dashboard, library, directories, calendar and leaderboard.
- Offline downloads need byte budgets, quota recovery, accurate usage accounting and supported service-worker background execution; current retry queue runs only while the page is active.
- Provide local/versioned CV assets, bounded initialization retries and serialized MediaPipe requests.
- Await local fonts/image decoding for PDF; restore print-quality structured export rather than raster slices cutting through sections.
- Scope print CSS to report mode; avoid globally hiding non-report content and semantic report headers/footers.

### P2 — usability and operations

- Add accessible names and 44px targets to audio favorite/download controls; verify labels, focus restoration, keyboard navigation and zoom.
- Place an error boundary outside provider initialization and connect sanitized error reporting.
- Observe service-worker registration/update errors and validate offline deep links with a previous version tab.
- Improve leaderboard privacy-safe public identity mapping and actual rank outside top twenty.
- Deduplicate festival/telemetry notifications and add incident cooldowns.
- QA must distinguish expected authentication rejection from a verified functional success; 401/429 should not count as passing protected end-to-end checks.

## Verification limitations

- External user-managed Supabase prevents Lovable from minting signed-in sessions. Admin changes, rewards, private palm/history, premium PDF and personalized AI end-to-end checks are **not verified**; no credentials were requested.
- Earlier live function checks: festival anonymous invocation 401; invalid Kundali rejected; impossible date rejected; valid chart response returned. These establish response behavior, not astrological accuracy or security certification.
- Existing and newly added unit tests cover media-byte health, palm CV helpers, integer Kundali score range/parity, and offline complete-response/cache-clearing behavior; they do not cover every backlog item.
- Platform settings remain outside this session: leaked-password protection and Postgres minor upgrade. SECURITY DEFINER warnings must be evaluated per function, not blindly revoked: some functions are deliberately used by signed-in clients and RLS.
- A safe isolated million-row benchmark environment is still required. Live cardinality is too small to substantiate million-user load claims; no load times are invented.

## Release gate

Do not claim enterprise readiness until P0 issues are resolved, authenticated write/readback tests pass, multilingual PDF layouts are inspected, storage/privacy policies are verified, scheduled jobs are observed succeeding, and a documented isolated load benchmark meets an agreed latency/error budget.

## Resumed verification results

- Harness build output: **build OK** after the resumed fixes.
- Focused Vitest suite: **18 tests passed across 4 files**.
- Browser: homepage, audio library and spiritual calendar rendered; signed-out `/admin` redirected to `/auth`; **no page errors** were captured.
- Catalogue showed **405 confirmed-visible tracks at inspection time**, not a guarantee that all recordings remain reachable indefinitely; no new health sweep was run.
- Discovery functions deployed successfully with sanitized errors.
- Independent code review was not started because the workspace is on the Free plan.
