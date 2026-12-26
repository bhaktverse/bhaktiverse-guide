# Project architecture rules

- Keep audio URL verification in the shared server-side audio helper used by health checks and repairs, so catalogue visibility depends on one consistent HTTPS, host, MIME, and file-signature standard.
- Scope cached authorization results to the verified user ID and ignore stale asynchronous replies so identity changes never reuse admin access.
- Consume scheduled-job tokens through the service-only atomic database operation so parallel requests cannot replay a token.
- Cache only complete audio responses and cancel queued writes during cache clearing so offline controls reflect durable state.
