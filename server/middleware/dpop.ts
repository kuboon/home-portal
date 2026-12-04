/**
 * DPoP middleware — verifies RFC 9449 DPoP proofs on incoming requests and
 * exposes the session via `context.get(DpopSession)`.
 *
 * Thin wrapper over `@scope/remix-dpop-session-middleware` so controllers can
 * import a pre-configured middleware + re-export the context key from one
 * place. Sessions are persisted in the KV table (D1) with a 30-day TTL.
 *
 * The TTL is fixed at the last `/api/users/sync` (an unchanged session is not
 * re-saved), so it must outlast a long-open chat tab. A long one is safe: the
 * session is keyed by a DPoP key the browser cannot export, and the real
 * sign-in lives at the IdP — the client re-syncs from it on a 401.
 */

import { dpopSession } from "@scope/remix-dpop-session-middleware";
import { createKvSessionStorage } from "@scope/session-storage-kv";
import type { Session } from "@remix-run/session";
import { kvRepo } from "../kv.ts";

export { DpopSession } from "@scope/remix-dpop-session-middleware";

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const sessionStorage = createKvSessionStorage(
  kvRepo<Session["data"]>(["dpop-session"], { expireIn: SESSION_TTL_MS }),
);

export const dpop = dpopSession({ sessionStorage });
