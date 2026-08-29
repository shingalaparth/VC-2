<!-- MY_NEW_BRAND: This audit records former-owner disconnection, rebranding, retained internal identifiers, and owner follow-up work without reproducing secret values. -->

# Rebrand and Disconnect Map

Date completed: 2026-08-30  
Replacement placeholders: `MY_NEW_BRAND` and `MY_DOMAIN`

## Plain-English result

After these changes, no application code or default environment value contacts the former owner. Runtime service defaults point only to localhost or Docker service names. Optional third-party integrations are either disabled until explicitly enabled or require credentials and endpoints supplied in your own environment. Generic UI examples and documentation still contain ordinary public links to open-source projects and third-party vendors; those are not former-owner infrastructure and are not automatic phone-home connections.

Secrets that existed in the purchased files are deliberately not reproduced here. Removing a value from source code does not revoke it, so all previously used credentials must still be rotated by their service owners.

## Discovery inventory (before changes)

Every finding below is assigned to exactly one category.

| Category | Finding | Original locations | Resolution |
|---|---|---|---|
| A. LIVE CONNECTION | Former-owner API domain and public API IP defaults | `.env.sample`, service environment files, web configuration | Replaced with `VITE_SYSTEM_API_BASE_URL`, `SYSTEM_API_PUBLIC_BASE_URL`, and safe localhost/Docker defaults. |
| A. LIVE CONNECTION | Former-owner LiveKit host, webhook, NAT addresses, and embedded server configuration | `.env.sample`, `livekit-server-setup/*`, Pipecat files, LiveKit documentation | Replaced with `LIVEKIT_URL`, `LIVEKIT_WS_URL`, `LIVEKIT_WEBHOOK_URL`, `LIVEKIT_PUBLIC_IP`, and `LIVEKIT_CONFIG`; credentials are required. |
| A. LIVE CONNECTION | Former audio-socket IP and seeded DIDs | default-data migration | Removed with all DID seed records. |
| A. LIVE CONNECTION | Seller Azure Container Registry and unrecognized legacy registry images | `manifests/nonprod/*`, `manifests/prod/*`, legacy ZTG compose | Active images now use fail-closed `REPLACE_WITH_YOUR_REGISTRY/...`; the legacy compose is a redacted `.disabled` reference. |
| A. LIVE CONNECTION | Azure subscription/resource/storage/registry deployment configuration | Azure pipelines, blob-storage Terraform values, Kubernetes helper pipelines | Pipelines disabled and redacted; Terraform values replaced with owner placeholders. |
| A. LIVE CONNECTION | E123 endpoint and HealthSherpa workflow calls | shared API configuration, scheduler, Pipecat handlers | Disabled by default and permitted only with explicit enable flags, endpoints, and credentials. |
| A. LIVE CONNECTION | Git remote, seller CI workflows, and legacy absolute-path cache | `.git`, `.github`, `.dccache` | Removed after verification and after this report recorded their existence. |
| B. BRANDING / cosmetic | ARTI/Arti/Arti-AIO product text, wordmark, Swagger title/tag, page metadata, docs, architecture names, mock/test domains, and spoken examples | web app, system API, docs, readme assets, tests, package metadata, OSV policy | Replaced with `MY_NEW_BRAND` / `MY_DOMAIN`, neutral wording, or renamed assets. |
| B. BRANDING / cosmetic | Minimal/minimals.cc template branding, footer/support/social links, and template sales links | web home, footer, paths, example copy | Removed or pointed to `MY_DOMAIN`; generic framework/example documentation links were retained. |
| B. BRANDING / cosmetic | Former logo and favicon binaries | `apps/web-admin/public/favicon.ico`, `apps/web-admin/public/logo/*` | Removed and replaced by a neutral local `my-new-brand.svg`. |
| C. INTERNAL IDENTIFIER | Linked `arti-*` Docker container, image, network, volume, Kubernetes secret, label, ingress, and database names | `docker-compose.prod.yaml`, `livekit-server-setup/docker-compose.yaml`, `k8s/*`, active manifests | Intentionally retained to avoid breaking coordinated references; every occurrence is annotated `MY_NEW_BRAND: KEEP —`. |
| C. INTERNAL IDENTIFIER | Generic STT/TTS/LLM provider enums and persisted slugs such as `openai` | default-data migration and shared enums | Intentionally retained; they are application logic/data values, not owner branding or network destinations. |
| D. SECURITY issue | Hard-coded internal token fallback and multiple legacy token interfaces | shared access guard/config, Pipecat, manifests, Dockerfiles | Removed; one required `INTERNAL_ACCESS_TOKEN` is used and missing/blank values fail closed. |
| D. SECURITY issue | Hard-coded/default JWT, LiveKit credentials, sample passwords, and credential-bearing Docker build arguments | shared auth config, LiveKit setup, environment files, Dockerfiles | Removed; secrets are blank/required and enter containers only at runtime. |
| D. SECURITY issue | Two fixed seller-domain bootstrap administrators and shared default password | initial migration and tests | Replaced by exactly one required environment-defined super administrator. |
| D. SECURITY issue | Seller tenant seed content: agents, products, phone numbers, functions, DIDs, HealthSherpa, Sunshine, and E123 data | default-data migration | Removed. A new database receives only the bootstrap administrator and generic provider catalogs. |
| E. LEGAL text | Template Terms and Privacy destinations | web sign-up terms and footer | Replaced by `https://MY_DOMAIN/terms` and `/privacy` with comments requiring company-approved legal content. No legal copy was invented. |
| F. EXTERNAL DEPENDENCY | Seller-owned npm or pip package | all package manifests and lockfiles | None found. No seller-owned package was removed or silently replaced. |

No seller Discord/Slack webhook, owner analytics identifier, or owner-specific error/LLM-tracing endpoint was found. Sentry packages appearing transitively in the lockfile are ordinary third-party dependencies; no seller DSN or runtime endpoint was found.

## Change ledger

“Redacted” means the report intentionally does not preserve a secret or seller resource identifier.

| File or location | Before | After | Why |
|---|---|---|---|
| `.env` | Seller-derived endpoints/credentials and unsafe sample defaults | Local service URLs; secrets blank; optional integrations disabled | Sanitizes the active root environment without inventing credentials. |
| `../.env` | Workspace-level seller-derived values | Local/blank owner-controlled values | Sanitizes the outer workspace environment used by this checkout. |
| `.env.sample` | Former domain/IP, embedded defaults, passwords, provider keys | Short compatibility pointer to `.env.example` | Prevents an obsolete sample from reintroducing unsafe values. |
| `.env.example` | Missing | Complete standalone environment contract | Documents all service URLs, required secrets, flags, provider credentials, and local defaults. |
| `.gitignore` | Former-branded environment filenames | `my-new-brand-prod.env`, `my-new-brand-nonprod.env` | Removes cosmetic seller naming. |
| `.prettierignore` | Obsolete Minimal template application path | Removed, with explanatory comment | Removes a remaining template-brand path. |
| `.vscode/settings.json` | Former name in spelling dictionary | Removed, with JSON metadata comment | Removes editor-level branding. |
| `.git` | Remote and full prior repository metadata | Deleted | Removes the old repository link and history metadata as requested. |
| `.github/workflows/azure-container-webapp.yml` | Runnable Azure seller deployment workflow | Deleted with `.github` | Prevents automatic deployment to inherited infrastructure. |
| `.github/workflows/azure-container-webapp_latest.yml` | Runnable Azure seller deployment/workflow and Key Vault access | Deleted with `.github` | Prevents inherited CI from reading secrets or pushing images. |
| `.dccache` | Legacy absolute path cache containing old project paths | Deleted | Removes seller path metadata. |
| `package.json` | Former app name, force-push sync script, Husky prepare hook | `MY_NEW_BRAND`, sync removed, JSON KEEP metadata | Removes branding and seller Git automation while documenting retained linked IDs. |
| `pnpm-lock.yaml` | Husky root development entry | Root Husky entry removed | Keeps the lock aligned with removal of the Git hook setup. |
| `Dockerfile.job-scheduler-service` | Secrets/endpoints accepted as build arguments | Only non-secret port build argument | Prevents credentials from being baked into image layers. |
| `Dockerfile.pipecat-workflow` | LiveKit/provider/internal credentials and phone values baked at build time | Runtime-only configuration | Prevents credential recovery from image history. |
| `apps/job-scheduler-service/.env.sample` | Obsolete service sample | Replaced by `.env.example` | Establishes one documented, safe interface. |
| `apps/job-scheduler-service/.env.example` | Missing | Scheduler URLs, required token, E123 disabled/blank | Documents every consumed scheduler value. |
| `apps/job-scheduler-service/src/scheduler/tasks/e123/e123-check-signature-status-task.provider.ts` | E123 task could run when legacy credentials existed | Explicit `E123_ENABLED=true` plus complete configuration required | Makes the outbound integration opt-in. |
| `apps/job-scheduler-service/src/scheduler/tasks/e123/e123-complete-enrolment-task.provider.ts` | E123 completion could run from inherited configuration | Explicit enablement and configuration required | Makes the outbound integration opt-in. |
| `apps/pipecat-workflow/.env.example` | Missing | Local LiveKit/system URLs, required tokens, disabled integrations, blank provider keys | Documents standalone Pipecat configuration. |
| `apps/pipecat-workflow/bot.py` | Inherited LiveKit defaults/credentials and ungated integrations | Local URL; required LiveKit credentials; opt-in integrations | Fails closed and avoids inherited endpoints. |
| `apps/pipecat-workflow/server.py` | Inherited LiveKit values and implicit outbound setup | Required credentials and local standalone defaults | Prevents startup with seller-known credentials. |
| `apps/pipecat-workflow/src/handlers/api.py` | Legacy service token variable and HealthSherpa request path | Required `INTERNAL_ACCESS_TOKEN`; `HEALTHSHERPA_ENABLED=false` by default | Standardizes auth and gates outbound requests. |
| `apps/pipecat-workflow/src/handlers/redis.py` | Former internal Redis default | Linked internal value retained and annotated | Keeps the deployed network reference working without creating an external connection. |
| `apps/pipecat-workflow/src/utils/call_status.py` | Legacy service token interface | Required `INTERNAL_ACCESS_TOKEN` | Removes seller-known/default authentication behavior. |
| `apps/py-api/.env.sample` | Obsolete service sample | Replaced by `.env.example` | Establishes a safe documented interface. |
| `apps/py-api/.env.example` | Missing | Blank URL/provider values and local Selenium default | Documents owner-controlled Python service settings. |
| `apps/system-api-v2/.env` | Seller-derived active values | Local URLs and blank required secrets | Sanitizes the active service environment. |
| `apps/system-api-v2/.env.sample` | Obsolete former-branded database/sample values | Replaced by `.env.example` | Avoids unsafe fallback examples. |
| `apps/system-api-v2/.env.example` | Missing | Full system API service contract | Documents bootstrap admin, auth, database, service, LiveKit, and integration variables. |
| `apps/system-api-v2/.env.test` | Former-branded database/test identities | Neutral local test configuration | Removes seller branding from test data. |
| `apps/system-api-v2/src/auth/auth.controller.spec.ts` | Seller-domain test accounts | `MY_DOMAIN` test accounts | Rebrands test fixtures. |
| `apps/system-api-v2/src/config/config.service.spec.ts` | Former-branded database expectations | Neutral internal test database values | Keeps tests aligned with sanitized env. |
| `apps/system-api-v2/src/config/config.service.ts` | LiveKit default/key handling inherited from old setup | Local URL and required credential reads | Makes LiveKit configuration owner-controlled. |
| `apps/system-api-v2/src/main.ts` | `ARTI: System API` and `arti` Swagger tag | Environment brand title and neutral `system` tag | Rebrands API documentation. |
| `apps/system-api-v2/src/user/user.controller.spec.ts` | Former-domain static test email | `MY_DOMAIN` test email | Rebrands test fixtures. |
| `apps/web-admin/.env` | Seller API/default branding values | Local API and placeholder branding/domain | Sanitizes the active browser environment. |
| `apps/web-admin/.env.development` | Inherited API/branding defaults | Local API plus `MY_NEW_BRAND` / `MY_DOMAIN` | Safe local development defaults. |
| `apps/web-admin/.env.example` | Missing | Browser branding/domain/API contract | Shows exactly what the web app consumes. |
| `apps/web-admin/index.html` | Former title/social metadata/favicon | `MY_NEW_BRAND`, `MY_DOMAIN`, local SVG favicon | Rebrands browser and social metadata without remote assets. |
| `apps/web-admin/public/favicon.ico` | Former binary favicon | Deleted | Removes uneditable seller artwork. |
| `apps/web-admin/public/logo/logo-full.png` | Former binary full logo | Deleted | Removes seller artwork. |
| `apps/web-admin/public/logo/logo-full.svg` | Former full logo | Deleted | Removes seller artwork. |
| `apps/web-admin/public/logo/logo-single.png` | Former binary mark | Deleted | Removes seller artwork. |
| `apps/web-admin/public/logo/logo-single.svg` | Former mark | Deleted | Removes seller artwork. |
| `apps/web-admin/public/my-new-brand.svg` | Missing | Neutral local placeholder mark | Provides a standalone favicon/logo until professional assets are supplied. |
| `apps/web-admin/src/_mock/_others.ts` | Template/seller-domain mock contact | `MY_DOMAIN` placeholder | Rebrands user-visible demo data. |
| `apps/web-admin/src/auth/components/sign-up-terms.tsx` | Template legal links | `MY_DOMAIN` Terms/Privacy links plus legal-review comments | Avoids invented legal copy and flags required review. |
| `apps/web-admin/src/auth/context/jwt/utils.ts` | Inherited auth error branding | Neutral brand-aware wording | Removes seller-visible text. |
| `apps/web-admin/src/auth/hooks/use-mocked-user.ts` | Template/seller mock identity | `MY_DOMAIN` placeholder identity | Rebrands mock data. |
| `apps/web-admin/src/components/logo/logo.tsx` | Large inherited SVG and ARTI wordmark | Neutral environment-driven wordmark using local SVG | Removes seller/template artwork. |
| `apps/web-admin/src/layouts/main/footer.tsx` | Minimal credit, support/social/template links | `MY_NEW_BRAND`, `MY_DOMAIN`, legal placeholders | Removes template and seller destinations. |
| `apps/web-admin/src/layouts/main/layout.tsx` | Minimal naming | Neutral brand naming | Removes template branding. |
| `apps/web-admin/src/layouts/main/nav/mobile/nav-mobile.tsx` | Minimal naming | Neutral brand naming | Removes template branding. |
| `apps/web-admin/src/pages/home.tsx` | Minimal page component | Brand page component | Removes template branding. |
| `apps/web-admin/src/provider/app-config/app-config-provider.ts` | Template app-name default | `VITE_APP_NAME` / `MY_NEW_BRAND` | Makes the display brand owner-configurable. |
| `apps/web-admin/src/routes/paths.ts` | Template vendor/store/docs links | `MY_DOMAIN` placeholders | Stops users being sent to inherited template destinations. |
| `apps/web-admin/src/sections/_examples/extra/animate-view/inview/container.tsx` | Template brand example | `MY_NEW_BRAND` example | Rebrands visible sample copy. |
| `apps/web-admin/src/sections/_examples/extra/utilities-view/gradient.tsx` | Template brand example | `MY_NEW_BRAND` example | Rebrands visible sample copy. |
| `apps/web-admin/src/sections/_examples/mui/picker-view/picker-date-range.tsx` | Template brand example | Neutral example | Removes template branding. |
| `apps/web-admin/src/sections/_examples/mui/textfield-view/textfield.tsx` | Template brand example | Neutral example | Removes template branding. |
| `apps/web-admin/src/sections/about/about-team.tsx` | Template company/team copy | `MY_NEW_BRAND` placeholder copy | Rebrands visible content. |
| `apps/web-admin/src/sections/about/about-what.tsx` | Template company copy | `MY_NEW_BRAND` placeholder copy | Rebrands visible content. |
| `apps/web-admin/src/sections/home/components/hero-svg.tsx` | Template label | Neutral brand label | Removes template branding. |
| `apps/web-admin/src/sections/home/home-advertisement.tsx` | Template promotion/link | `MY_NEW_BRAND` / `MY_DOMAIN` | Removes inherited sales destination. |
| `apps/web-admin/src/sections/home/home-faqs.tsx` | Template support/product links and copy | `MY_DOMAIN` docs and neutral copy | Removes inherited support destination. |
| `apps/web-admin/src/sections/home/home-hero.tsx` | Template product copy | `MY_NEW_BRAND` copy | Rebrands landing content. |
| `apps/web-admin/src/sections/home/home-minimal.tsx` | Template-named component | Renamed to `home-brand.tsx` | Removes template branding from code and display. |
| `apps/web-admin/src/sections/home/home-brand.tsx` | Missing | Brand-neutral replacement component | Keeps the page working after the rename. |
| `apps/web-admin/src/sections/home/home-pricing.tsx` | Template product copy | `MY_NEW_BRAND` copy | Rebrands visible pricing samples. |
| `apps/web-admin/src/sections/home/home-testimonials.tsx` | Template testimonials | Neutral brand placeholder testimonials | Removes template branding. |
| `apps/web-admin/src/sections/home/view/home-view.tsx` | Import/use of Minimal component | Import/use of Brand component | Completes the safe component rename. |
| `apps/web-admin/src/sections/invoice/invoice-details.tsx` | Template support identity/link | `MY_DOMAIN` placeholder | Removes inherited support destination. |
| `apps/web-admin/src/sections/invoice/invoice-pdf.tsx` | Template support identity/link | `MY_DOMAIN` placeholder | Rebrands exported invoice content. |
| `docker-compose.dev-web-admin.yaml` | Inherited browser API behavior | `SYSTEM_API_PUBLIC_BASE_URL` with localhost default | Keeps browser development local. |
| `docker-compose.prod.yaml` | Inherited secret/token interfaces and unannotated linked IDs | Required standardized secrets, disabled integrations, local services, KEEP annotations | Makes the production stack standalone without breaking linked identifiers. |
| `apply-k8s.sh.yaml` | Runnable inherited Kubernetes helper | `apply-k8s.sh.yaml.disabled`, fully commented/redacted | Keeps only non-runnable reference material. |
| `cleanup-k8s.sh.yaml` | Runnable inherited cleanup helper | `cleanup-k8s.sh.yaml.disabled`, fully commented/redacted | Prevents accidental action against seller infrastructure. |
| `azure-pipeline.yaml` | Runnable Azure build/deploy pipeline | `azure-pipeline.yaml.disabled`, fully commented/redacted | Disables seller cloud deployment. |
| `azure-pipeline-storage.yaml` | Runnable Azure storage pipeline | `azure-pipeline-storage.yaml.disabled`, fully commented/redacted | Disables seller cloud deployment. |
| `coredns-custom.yaml` | Seller/IP-specific CoreDNS override | `coredns-custom.yaml.disabled`, fully commented/redacted | Removes inherited DNS routing. |
| `docker-compose.ztg-azure-images.yaml` | Legacy registry compose | `docker-compose.ztg-azure-images.yaml.disabled`, fully commented/redacted | Removes unsafe registry pulls. |
| `infra/blob-storage/README.md` | Seller Azure resource examples | Owner placeholders and setup guidance | Prevents copy/paste deployment to inherited resources. |
| `infra/blob-storage/environments/nonprod.tfvars` | Seller subscription/resource/storage identifiers | `REPLACE_WITH_YOUR_*` placeholders | Makes Terraform fail visibly until owner values are supplied. |
| `infra/blob-storage/environments/prod.tfvars` | Seller subscription/resource/storage identifiers | `REPLACE_WITH_YOUR_*` placeholders | Makes Terraform fail visibly until owner values are supplied. |
| `k8s/campaign-worker.deployment.yaml` | Linked `arti-*` identifiers without explanation | Same internal values with per-occurrence KEEP comments | Avoids breaking Kubernetes references while making retention explicit. |
| `k8s/system-api.deployment.yaml` | Linked `arti-*` identifiers without explanation | Same internal values with per-occurrence KEEP comments | Avoids breaking Kubernetes references while making retention explicit. |
| `livekit-server-setup/.env.example` | Missing | LiveKit keys, public IP, webhook, SIP, and generated config contract | Documents self-hosted LiveKit inputs. |
| `livekit-server-setup/env.example` | Hard-coded/inherited values | Compatibility safe template | Prevents reintroduction of seller credentials. |
| `livekit-server-setup/docker-compose.yaml` | Embedded keys, webhook, and NAT IP | `LIVEKIT_CONFIG` assembled from required environment values | Makes LiveKit self-hosting owner-controlled. |
| `livekit-server-setup/livekit.yaml` | Runnable static config containing inherited values | Non-runnable explanatory reference | Prevents static credentials or endpoints from taking precedence. |
| `manifests/nonprod/ingress.yaml` | Inherited ingress/linked names | Owner placeholder routing plus KEEP annotations | Removes seller destination while preserving linked names. |
| `manifests/nonprod/job-scheduler-service-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/nonprod/pipecat-workflow-deployment.yaml` | Seller registry and legacy token name | Fail-closed registry plus `INTERNAL_ACCESS_TOKEN` and KEEP annotations | Prevents seller pulls and standardizes auth. |
| `manifests/nonprod/py-api-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/nonprod/redis-db-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/nonprod/selenium-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/nonprod/system-api-v2-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/nonprod/system-api-v2-worker-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/nonprod/web-admin-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/prod/ingress.yaml` | Inherited ingress/linked names | Owner placeholder routing plus KEEP annotations | Removes seller destination while preserving linked names. |
| `manifests/prod/job-scheduler-service-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/prod/pipecat-workflow-deployment.yaml` | Seller registry and legacy token name | Fail-closed registry plus `INTERNAL_ACCESS_TOKEN` and KEEP annotations | Prevents seller pulls and standardizes auth. |
| `manifests/prod/py-api-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/prod/redis-db-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/prod/selenium-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/prod/system-api-v2-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/prod/system-api-v2-worker-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `manifests/prod/web-admin-deployment.yaml` | Seller registry image | Fail-closed registry placeholder plus KEEP annotations | Prevents seller registry pulls. |
| `docs/INITIATE_CALL_MOBILE_NAME_REASON_AND_TRANSCRIPTS.md` | Former product/example branding | `MY_NEW_BRAND` examples | Rebrands documentation. |
| `docs/LIVEKIT_SAVE_AUDIO_TO_LOCAL_STORAGE.md` | Embedded LiveKit key example and static-config wording | Environment key/secret variables and local URL guidance | Prevents copying inherited credentials. |
| `osv-scanner.toml` | Former product policy title | `MY_NEW_BRAND` title | Rebrands security tooling metadata. |
| `packages/api/src/modules/config/config.provider.ts` | `q123` fallback, localhost-only internal defaults, inherited E123 endpoint | Required token, Docker local defaults, opt-in E123 endpoint/credentials | Fails closed and prevents implicit outbound requests. |
| `packages/shared/src/database/migrations/1735566989838-initial.ts` | Two fixed `@arti.ai` admins using a shared password variable | One required `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` super admin | Removes seller access and shared defaults. |
| `packages/shared/src/database/migrations/1738685663304-import-default-data.ts` | Seller agents, DIDs, IPs, products, functions, tenant content, phone numbers | Generic STT/TTS/LLM catalogs only; provider slugs retained with KEEP comments | Produces a clean database without breaking generic provider logic. |
| `packages/shared/src/database/migrations/test/1735641499971-test-users.ts` | Seller-domain test emails | `MY_DOMAIN` test emails | Rebrands test seed data. |
| `packages/shared/src/database/services/auth/auth-service.module.ts` | JWT secret could be missing/defaulted | Required non-blank `JWT_SECRET` | Fails closed. |
| `packages/shared/src/guards/access-token.guard.ts` | Legacy/fallback internal token behavior | Required non-blank `INTERNAL_ACCESS_TOKEN` | Fails closed. |
| `readme/ArtiArch.md` | Former-branded architecture filename/content | `readme/MY_NEW_BRAND-ARCHITECTURE.md` | Rebrands architecture documentation. |
| `readme/ArtiArch.jpeg` | Former-branded architecture asset filename | `readme/MY_NEW_BRAND-ARCHITECTURE.jpeg` | Removes former naming where inline comments are impossible. |

## Live connections rerouted or disabled

| Purpose | New interface | Safe default / behavior |
|---|---|---|
| Browser to system API | `VITE_SYSTEM_API_BASE_URL` | `http://localhost:7022` |
| Internal system API | `SYSTEM_API_INTERNAL_BASE_URL` | `http://system-api-v2:7022` |
| Public system API | `SYSTEM_API_PUBLIC_BASE_URL` | `http://localhost:7022` |
| Internal scheduler | `JOB_SCHEDULER_INTERNAL_BASE_URL` | `http://job-scheduler-service:7024` |
| Public scheduler | `JOB_SCHEDULER_PUBLIC_BASE_URL` | `http://localhost:7024` |
| Pipecat | `PIPECAT_BASE_URL` / `SYSTEM_API_BASE_URL` where consumed | `http://pipecat-workflow:8084` / internal system API |
| LiveKit HTTP | `LIVEKIT_URL` | `http://livekit:1124` |
| LiveKit WebSocket | `LIVEKIT_WS_URL` | `ws://livekit:1124` |
| LiveKit webhook | `LIVEKIT_WEBHOOK_URL` | `http://pipecat-workflow:8084/livekit/webhook` |
| LiveKit NAT/public address | `LIVEKIT_PUBLIC_IP` | `127.0.0.1` for local development |
| LiveKit server configuration | `LIVEKIT_CONFIG` composed from environment | Required key/secret; no static inherited config |
| E123 | `E123_ENABLED`, `E123_ADMIN_ENDPOINT`, `E123_USERNAME`, `E123_PASSWORD` | Disabled; endpoint/credentials blank |
| HealthSherpa | `HEALTHSHERPA_ENABLED` plus owner endpoint/credentials | Disabled and blank |
| Python automation API | `PY_API_URL` and related Python variables | Blank until configured |
| OpenAI-compatible catalog | `OPENAI_API_BASE_URL`, `OPENAI_API_KEY` | Blank until configured |
| Azure OpenAI/storage | `AZURE_OPENAI_ENDPOINT`, `AZURE_STORAGE_ACCOUNT`, `AZURE_STORAGE_KEY` | Blank until configured |
| Container registry | Image field in each active manifest | `REPLACE_WITH_YOUR_REGISTRY/...` fails visibly until replaced |
| Azure/Kubernetes helper deployment | `.disabled` references | Non-runnable, commented, and redacted |
| Internal service authentication | `INTERNAL_ACCESS_TOKEN` | Required; missing/blank fails closed |

## Intentionally retained internal identifiers

These are Category C, are not URLs, and do not contact the former owner.

- `arti-aio-net`, `arti-aio-vol`, `arti-*` container/image names, database names, Kubernetes secret/config-map/label/ingress names: `docker-compose.prod.yaml`, `livekit-server-setup/docker-compose.yaml`, `k8s/*.yaml`, and `manifests/{nonprod,prod}/*.yaml`. Every occurrence has a `MY_NEW_BRAND: KEEP —` comment. Rename them only as a coordinated migration across every reference and any deployed resources.
- Persisted STT/TTS/LLM provider enums and slugs, including `openai`: `packages/shared/src/database/migrations/1738685663304-import-default-data.ts` and the shared enum/model code. They are generic vendor/logic values and are annotated where seeded.

## Database result

The local Mongo and Redis data directories were inspected and were empty, matching the implementation assumption. The migrations now create:

1. Exactly one environment-defined `SUPER_ADMIN` from `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD`.
2. Generic STT, TTS, and LLM provider catalogs.

They no longer create former agents, DIDs, phone numbers, products, enrollment functions, tenant prompts, or fixed administrator accounts. This was verified by source inspection and TypeScript compilation. A live migration was not run because no database service was started during this work.

## Verification performed

- Case-insensitive whole-tree searches for former spellings/domains, joined forms, registries, known IPs, DIDs/admin addresses, fixed tokens, legacy token variable names, webhook hosts, analytics/error-tracing endpoints, and credentials: no actionable former-owner reference remains.
- Retained `arti-*` audit: only Category C linked internal identifiers remain; each is tagged `MY_NEW_BRAND: KEEP —`. “Eternal Sunshine of the Spotless Mind” and medical “intra-articular” text are unrelated dictionary matches.
- Disabled-file audit: every `.disabled` file contains comments/blank lines only and no seller registry, domain, IP, resource identifier, or secret.
- `git diff --check`: passed before repository metadata deletion.
- TypeScript: `packages/core`, `packages/shared`, and `packages/api` compiled; system API and scheduler Nest builds passed; web TypeScript `tsc -b` passed.
- Python: `python -m compileall -q apps/pipecat-workflow apps/py-api` passed.
- Docker Compose: root production compose and LiveKit compose passed `docker compose ... config -q` with temporary non-secret test values.
- Web production bundle: Vite reached bundling but failed because the existing workspace override resolves `esbuild` 0.28.2 with Vite 5.4.14, which rejects an existing transform target. This dependency-policy mismatch was not caused by the rebrand and was not changed silently.
- Jest: both the full suite and a targeted three-spec run stalled without test output and were stopped; no passing/failing Jest result can be claimed.
- `.git`, `.github`, and `.dccache`: removed after the above checks and verified absent.

## LEFT FOR YOU TO DO

1. Replace `MY_NEW_BRAND` and `MY_DOMAIN` with your real company name and domain after deciding them.
2. Fill the `.env` files from the provided `.env.example` files. Generate strong unique values for `BOOTSTRAP_ADMIN_PASSWORD`, `JWT_SECRET`, `INTERNAL_ACCESS_TOKEN`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET`.
3. Rotate every credential that ever existed in the purchased code or seller infrastructure: cloud accounts, registries, databases, SIP/telephony, LiveKit, LLM/STT/TTS vendors, storage, E123, HealthSherpa, and any secrets in prior Git history. Nothing was rotated automatically.
4. Configure DNS/TLS and replace all `MY_DOMAIN` URLs with real HTTPS destinations you control.
5. Create your production container registry and replace every `REPLACE_WITH_YOUR_REGISTRY/...` image reference.
6. Have qualified counsel provide and approve real Terms, Privacy, Refund, compliance, and consent content. The placeholders are links only, not legal advice or legal copy.
7. Replace `apps/web-admin/public/my-new-brand.svg` with final professional logo/favicon assets and update social preview images as needed.
8. Add only the provider credentials you intend to use. Keep `E123_ENABLED=false` and `HEALTHSHERPA_ENABLED=false` unless you own and configure those integrations.
9. If you later rename retained internal `arti-*` identifiers, do it as a coordinated deployment/database migration, not a search-and-replace.
10. Resolve the existing Vite/esbuild override mismatch and investigate the Jest runner stall before treating the project as release-ready.

Category F follow-up: no seller-owned npm or pip dependency was found, so there is no package transfer request identified from this repository.
