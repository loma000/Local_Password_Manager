import sqlite3
import json
import os


class Database:
    def __init__(self, path):
        self.path = path

    def connect(self):
        conn = sqlite3.connect(self.path)
        conn.row_factory = sqlite3.Row
        return conn

    def create(self):
        with self.connect() as conn:

            conn.executescript("""
CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    username    VARCHAR(50) NOT NULL UNIQUE,
    kdf_salt    BLOB NOT NULL,
    kdf_params  TEXT NOT NULL,
    key_nonce     BLOB NOT NULL,    
    enc  BLOB NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS entries (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    nonce       BLOB NOT NULL,
    ciphertext  BLOB NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS logs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER,
    entry_id    INTEGER,
    action      VARCHAR(30) NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)  REFERENCES users(id)   ON DELETE SET NULL,
    FOREIGN KEY (entry_id) REFERENCES entries(id) ON DELETE SET NULL
);
""")
            conn.execute("PRAGMA foreign_keys = ON")

    def store_user(self, username, kdf_salt, kdf_params, key_nonce, enc):
        with self.connect() as conn:
            conn.execute(
                """ INSERT INTO users (username,kdf_salt,kdf_params,key_nonce,enc) VALUES (?,?,?,?,?)
                         """,
                (username, kdf_salt, json.dumps(kdf_params), key_nonce, enc),
            )
            return conn.execute(
                """SELECT id FROM  users WHERE  username = ?""", (username,)
            ).fetchone()

    def store_password(self, ciphertext, nonce, user_id):
        with self.connect() as conn:
            conn.execute(
                """ INSERT INTO entries (user_id,ciphertext,nonce) VALUES (?,?,?)
                         """,
                (user_id, ciphertext, nonce),
            )
            return conn.execute(
                """SELECT id FROM entries WHERE user_id = ? AND ciphertext = ?""",
                (
                    user_id,
                    ciphertext,
                ),
            ).fetchone()

    def update_password(self, user_id, id, ciphertext, nonce):
        with self.connect() as conn:
            curr = conn.execute(
                """UPDATE entries SET ciphertext = ?,nonce = ? WHERE user_id = ? AND id = ?""",
                (
                    ciphertext,
                    nonce,
                    user_id,
                    id,
                ),
            )
            if curr.rowcount == 0:
                raise KeyError("entry not found")

    def logging(self, user_id, entry_id,   action):
        with self.connect() as conn:
            conn.execute(
                """ INSERT INTO logs (user_id,entry_id ,action) VALUES (?,?,?)
                                 """,
                (user_id, entry_id,  action,),
            )

    def fetch_ciphertext(self, id):
        with self.connect() as conn:
            return conn.execute(
                """SELECT entries.id,ciphertext,nonce from users 
                         JOIN entries 
                         ON users.id = entries.user_id
                         WHERE users.id = ?
                         """,
                (id,),
            ).fetchall()

    def delete_ciphertext(self, user_id, id):
        with self.connect() as conn:
            cur = conn.execute(
                """DELETE FROM entries WHERE user_id= ? AND id = ?""",
                (
                    user_id,
                    id,
                ),
            )
            if cur.rowcount == 0:
                raise KeyError("entry not found")

    def fetch_users(self, username):
        with self.connect() as conn:
            return conn.execute(
                """SELECT  id, username , kdf_salt,kdf_params,key_nonce,  enc from users
                                 WHERE users.username = ?
                                 """,
                (username,),
            ).fetchone()
