# Verification evidence

## Mobile usability audit — 7 November 2026

Added `tests/e2e/mobile.spec.ts` to cover the authenticated pages for all four roles, public pages, phone-sized forms, narrow and landscape viewports, scrolling navigation, rotation, long tenant branding/account details, security dialogs and payment review. Fixtures isolate every API request; no real accounts or payments are created. Existing dashboard typography and compact spacing are preserved.

Validation: all 8 mobile audit scenarios and 6 existing role-navigation/System/API Switch regressions passed. All 49 unit/component tests, the production build and ESLint passed. Layout coverage includes 320×568, 390×844, 844×390, 740×360 and a short 390×360 viewport. No page-level horizontal overflow was found in the audited routes after fixes; wide record tables keep their own horizontal scrolling.

Fixed phone form text sizing, 44px header/dialog/button targets, menu height limits on short screens, sidebar background scrolling and rotation cleanup, Escape focus return in tenant navigation, and long tenant-name/account-text wrapping. Screenshots: [tenant dashboard](screenshots/mobile-audit-tenant.png), [payment review](screenshots/mobile-audit-payment.png). Checks emulate browser viewports; physical iOS/Android hardware and a native mobile application are outside this audit.

## Support & Security dropdown — 25 October 2026

Matched the four reference entries, Security/Account sections, colored icons and dark panel. Isolated browser checks passed for Complaints navigation, all three availability dialogs, profile access and dropdown bounds at widths from 320 to 1920 pixels. The existing tenant admin navigation, profile and responsive-shell scenario passed. Frontend build and lint passed. Preview: [desktop](screenshots/support-security-dropdown-desktop.png), [mobile](screenshots/support-security-dropdown-mobile.png).

## Company dropdown — 25 October 2026

Matched all eight reference entries, colored icons, the dark panel and Branding section. Browser checks passed for all four supported links, all four availability dialogs, repeated branding-anchor navigation, preserved domain access and layouts at 1920, 1440, 1024, 768 and 390 pixels without horizontal overflow. The existing tenant admin navigation and tenant website editor scenarios passed (2 scenarios). Frontend build and lint passed. Browser checks used isolated API fixtures. Preview: [desktop](screenshots/company-dropdown-desktop.png), [mobile](screenshots/company-dropdown-mobile.png).

## API Switch dropdown — 25 October 2026

Matched the six reference labels and order with a dark panel and colored icons. BBPS BillPay Switch opens bill-service controls; Provider Wise Switch opens the platform-managed route view. The four unsupported routing features display availability dialogs. Desktop/mobile browser checks passed for all entries, dialogs, repeated anchor navigation and horizontal overflow. Both existing System/API Switch browser tests passed, including settings persistence and failed-save draft preservation. Frontend build and lint passed. Browser checks used isolated API fixtures. Preview: [desktop](screenshots/api-switch-dropdown-desktop.png), [mobile](screenshots/api-switch-dropdown-mobile.png).

## System dropdown — 25 October 2026

Matched all nine reference entries with colored icons, a dark scrollable panel, and More before Circles. Services opens tenant service controls; Operators and Apis open the configured route table. System overview remains accessible from API Switch. Other entries explain their unsupported workflows. Desktop/mobile browser inspection verified the full order, all six availability dialogs, supported links, route-table scrolling and no horizontal overflow. The existing admin navigation and both System/API Switch browser scenarios passed (3 scenarios). Menu closing now happens on selection, preventing suspended page loads from closing a newly opened dropdown. Frontend build and lint passed. Preview: [desktop](screenshots/system-dropdown-desktop.png), [mobile](screenshots/system-dropdown-mobile.png).

## Comi/Fees dropdown — 25 October 2026

Matched the four reference entries, colored icons, dark styling and More heading. Plan links to tenant commission rules; Commission Report links to recorded commissions. Payout/verification fee entries show availability dialogs rather than invent fee configuration. Frontend build and lint passed. Desktop/mobile browser inspection verified menu order, both destinations, both dialogs, no horizontal overflow and no browser runtime errors using isolated fixtures. No fee changes or commission mutations were submitted. Preview: [desktop](screenshots/comi-fees-dropdown-desktop.png), [mobile](screenshots/comi-fees-dropdown-mobile.png).

## Users dropdown — 25 October 2026

Matched the five reference entries, colored icons, dark panel and Agents section. Admin & Staff opens the tenant-admin filter with an explicit supported-role note; Manage Agents opens the existing business network. GST, messaging and KYC display availability dialogs. Frontend build and lint passed. Desktop/mobile browser inspection verified the menu order, admin role filter, agent list navigation, all three dialogs, and absence of horizontal overflow using isolated fixtures; no messages or user mutations were submitted. Preview: [desktop](screenshots/users-dropdown-desktop.png), [mobile](screenshots/users-dropdown-mobile.png).

## Admin Reports dropdown — 25 October 2026

Added the six reference entries between User Reports and Users, with colored icons and the Financial heading before Sales Summary. Recharge Live Reports links to the current recharge view; User Sale Report and Sales Summary open their dashboard sections. Unsupported admin-profit, operator-sale and API-sale reports show availability dialogs. Desktop/mobile browser inspection verified every link and dialog, both summary anchors, and overflow handling. Existing Payment and User Reports browser scenarios passed after sharing the dropdown renderer. Frontend build and lint passed. Preview: [desktop](screenshots/admin-reports-dropdown-desktop.png), [mobile](screenshots/admin-reports-dropdown-mobile.png).

## User Reports dropdown — 25 October 2026

Matched all nine reference entries with colored icons and a dark, scrollable panel. Recharge and BBPS views filter service groups on the backend before pagination/counting. Daybook links to the existing wallet ledger; User-wise Summary scrolls to the dashboard's top-ten seller section. Unsupported payout and tenant log reports display availability dialogs. The new report browser scenario and Payment dropdown regression passed on desktop/mobile, including persistent status filters, all availability dialogs, and the user summary anchor. All 49 backend tests passed, including tenant/user isolation and service-group filtering. Both projects build and pass lint. Preview: [desktop](screenshots/user-reports-dropdown-desktop.png), [mobile](screenshots/user-reports-dropdown-mobile.png).

## Payment dropdown — 25 October 2026

Matched the reference's six Fund Management entries, colored icons, dark panel, rounded corners and expanded-menu indicator. Supported entries link to funding requests, a read-only Add Fund Report, authorized transfers, and the wallet ledger. Bank whitelisting and PG/UPI collection display availability dialogs because the backend does not implement them. Desktop/mobile dropdown navigation and the existing tenant admin navigation scenario passed. The production build passed. Preview: [desktop](screenshots/payment-dropdown-desktop.png), [mobile](screenshots/payment-dropdown-mobile.png).

## Tenant admin dashboard — 24 October 2026

Follow-up: System now includes a dedicated overview, and API Switch includes tenant service switches and operator/provider status. Both projects build and pass lint. All 48 backend tests, 27 focused frontend permission/money tests, and four dashboard/System/API Switch browser scenarios pass. Browser coverage includes desktop/mobile menu access, persistence, failed-save draft preservation, and platform-disabled controls. Backend coverage verifies tenant isolation, owner-only access, safe provider metadata, and disabled-service enforcement for recharge and bill inquiries. Provider selection remains platform-managed; this installation supports the MOCK adapter.

Rebuilt `/admin/dashboard` from the six supplied screenshots as one responsive page. Tenant owners have horizontal navigation, user search, period controls, action counts, sales and commission summaries, role and service charts, user balances, recent payments, and a seven-day collection/sales chart. Dashboard data is aggregated by the backend for the authenticated tenant; unsupported house-profit, KYC, banking and approval metrics display unavailable states.

Validation: 49 frontend unit/component tests and 47 backend tests passed. The backend checks include owner-only access, tenant and downline isolation, literal user search, IST midnight boundaries, and exclusion of failed sales. All 25 relevant browser scenarios passed across the main run and targeted correction reruns, covering role logins, dashboard filters, empty/error states, phone/tablet/desktop widths, tenant navigation and website editing. Builds and lint are checked in both projects. Browser tests use isolated fixtures; no live records were created. The temporary MongoDB test server used D: because C: had insufficient free space.

Preview artifacts: [desktop](screenshots/tenant-dashboard-desktop.png) and [mobile](screenshots/tenant-dashboard-mobile.png). Restart the backend to load the new `/api/reports/admin-overview` route if it is not running in watch mode.

Verified on 10 October 2026 in the supplied Windows workspace.

| Check | Evidence |
| --- | --- |
| TypeScript | Strict `tsc --noEmit` passed; also part of production build |
| ESLint | `npm run lint` passed |
| Unit / component | 49 tests passed across 3 files (Vitest, RTL, MSW) |
| Browser | 17 Chromium flows passed against the development build; all 17 also passed against the final production preview |
| Production | `npm run build` passed, with lazy feature/chart chunks and separate React/validation vendors |
| Dependency audit | `npm audit` reported zero vulnerabilities after upgrading the test toolchain |
| Real backend, read-only | `/api/openapi.json`, `/api/docs/`, and `/ready` responded HTTP 200; ready status confirmed |
| Visual review | Landing/login screenshots at 360, 768, 1024 and 1440px; all four mobile dashboards inspected through browser automation; desktop landing and mobile Retailer screenshot visually reviewed |

Screenshots are in [screenshots](screenshots). The running backend's public contract is preserved in [backend-openapi.json](backend-openapi.json). Tests never replace production API calls: MSW exists only in test imports, and browser interception is installed only by Playwright fixtures. Unexpected fixture paths and cross-scope platform/tenant calls fail the browser tests.

## Covered behaviors

- Login email/password validation, password visibility, keyboard submission, no minimum new-account complexity at login, platform/tenant prefix selection, four role redirects and forbidden routes.
- Unknown/unverified, suspended, inactive-subscription and disallowed-origin states fail closed.
- Single refresh flight, late old-token responses, bounded retry, revoked sessions, refresh failure, reload requiring login, logout failure/local cleanup, and cross-tab sign-out.
- Cache clearing on sign-out and preventing financial replay with another user's replacement credentials.
- Exact rupee/paise conversion, safe-integer boundary, invalid decimals and percentages/basis points.
- User creation matrix, authorized direct Retailer management, nested tenant owner input and selected plan.
- Duplicate-submit lock, immutable financial payloads and preserved idempotency reference after uncertain network failure.
- 202 acceptance versus definitive SUCCESS/FAILED/REFUNDED receipts; backend bill amount/reference submitted exactly; inquiry expiry/consumption validation.
- Funding self-approval restrictions; explicit attestation, confirmation focus management, and server field issues/support IDs.
- Array versus paginated normalization without invented totals, responsive navigation and no page-level overflow.

## Integration limits

No permitted real account credentials or isolated authenticated backend were supplied. Authenticated browser tests use contract fixtures; they do **not** demonstrate real refresh-cookie rotation, DNS verification, MongoDB/BullMQ settlement, banking evidence, external reset delivery, or live provider integration. Those require controlled accounts and deployment configuration. Real backend reads prove reachability and contract availability only.

Initial concurrent checks exhausted available host memory. Sequential checks and single-worker tests succeeded. An unrelated application already used localhost's IPv6 port 5173, so this frontend uses **5179**. Initial browser fixtures also matched a source module path containing `/api/`; interception was corrected to match only API pathname prefixes. Component tests caught and verified the fix for dialog focus restoration. Dependency annotation comments in the installed Zod build produce harmless Rollup warnings; the build succeeds and no chunk exceeds the configured 500 kB warning threshold.

Production preview browser result: **17/17 passed** against the final built artifacts. Docker/nginx packaging is supplied as a deployment example and was not executed in this frontend verification.

## Public website content update

Both repositories passed production builds and ESLint. Backend integration: **40 tests passed** against an isolated MongoDB replica set. Frontend unit/component: **49 tests passed**. The final complete browser run passed 37 of 38 scenarios; the remaining navigation test measured a temporarily hidden header during lazy loading. Its measurement now waits for a visible bounding box. The targeted navigation and website suite then passed **5/5**, completing verification of all 38 scenarios.

New checks cover backend defaults, persisted branding/content, simultaneous edits, stale revisions, tenant and platform isolation, owner permissions, unknown fields, unsafe image/navigation URLs, legacy settings synchronization, safe plain-text rendering, shared logos/support details, mobile overflow, successful publishing, draft retention after conflicts, and keeping public content mounted during login. Logout notices remain correct after private cache cleanup.

Browser checks use isolated API fixtures; backend integration tests exercise the real Express routes and MongoDB transactions. No production records were written. The frontend dev server remains on port 5179; its configured API target on port 3000 was not running during this update. Start the backend with its configured MongoDB/Redis services to use the editor outside tests. See [backend website setup](../../day_recharge_backend/docs/PUBLIC_WEBSITE.md).

## Website editor usability and API verification — 12 October 2026

The editor now uses 220 readable field definitions from the backend, grouped by their location on public pages, with writing guidance and examples. Page tabs, destination options, field search, save state, and validation messages use descriptive names. Terms and Privacy each have one date input; the backend keeps their displayed dates synchronized automatically. One shared logo and scoped S3 upload controls are retained.

Backend: **44 tests passed**, including real Express/MongoDB saves for public-page content, field metadata, effective dates, tenant isolation, conflicts, and upload authorization. Browser: **8 website scenarios passed** for Developer and Super Admin workflows, publishing, validation, search, responsive layout, upload success/failure, and conflicts. The layout scenario was rerun successfully with screenshots captured after CSS transitions settled. Browser API/S3 responses use isolated fixtures; no live account credentials or website records were modified.

The live frontend proxy returned HTTP 200 for public website content and HTTP 401 for unauthenticated editor/upload requests. S3 environment settings remain empty; real bucket uploads await configuration. Desktop (1440 px) and mobile (390 px) were visually inspected with no horizontal overflow: [desktop](screenshots/website-editor-desktop.png), [mobile](screenshots/website-editor-mobile.png).
