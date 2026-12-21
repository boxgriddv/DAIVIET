CREATE TABLE IF NOT EXISTS auth_session (
  token_hash TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_session_email ON auth_session(email);
CREATE INDEX IF NOT EXISTS auth_session_expiry ON auth_session(expires_at);
CREATE TABLE IF NOT EXISTS auth_flow (
  state_hash TEXT PRIMARY KEY,
  verifier TEXT NOT NULL,
  nonce TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_flow_expiry ON auth_flow(expires_at);
