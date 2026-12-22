# Joy Tribe — AI Engineering Rules

1. **Plan First:** Before writing or editing any code, read `SPEC.md`, list the exact files you will create/modify, explain the data flow, and wait for my approval.
2. **One Slice at a Time:** Only implement the single feature requested in the current prompt. Never add unrequested libraries, auth systems, or V2 features.
3. **Security Defaults:**
   - Validate and sanitize all `req.body` inputs before hitting MongoDB.
   - Protect every `/api/admin/*` route with JWT auth middleware.
   - Never leak raw stack traces in production error responses.
4. **Keep Code Readable:** Prefer simple, explicit Express controllers and Mongoose queries over clever abstractions. Explain any non-obvious logic briefly.
5. **Verify Before Finishing:** After writing a feature, give me exact `curl` / Thunder Client requests or a quick test script to verify both the happy path and one failure case (e.g., invalid input or unauthorized access).