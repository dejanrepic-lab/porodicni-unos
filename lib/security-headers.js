const path = require('path');

// Shared Repko browser protection baseline (homelab APP_STANDARD.md, section 9),
// plus long-lived caching for assets whose URL carries their content hash.
function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (req.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  next();
}

// A versioned URL (?v=<hash of the file>) never changes meaning: a changed file
// gets a new URL, so the phone may keep this copy without asking again.
function immutableVersionedAssets(versionOf) {
  return (req, res, next) => {
    const version = req.query && req.query.v;
    const file = path.posix.basename(req.path);
    if ((req.method === 'GET' || req.method === 'HEAD') && typeof version === 'string' && /^\/[a-zA-Z0-9_-]+\.(?:css|js)$/.test(req.path) && version === versionOf(file)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
    next();
  };
}

module.exports = { securityHeaders, immutableVersionedAssets };
