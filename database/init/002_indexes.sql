-- indexes
CREATE UNIQUE INDEX uq_users_email ON users(email);
CREATE UNIQUE INDEX uq_users_username ON users(username) WHERE username IS NOT NULL;

CREATE UNIQUE INDEX uq_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_user ON sessions(user_id);

-- foreign key
ALTER TABLE sessions
ADD CONSTRAINT fk_sessions_user
FOREIGN KEY (user_id) REFERENCES users(id)
ON DELETE CASCADE;