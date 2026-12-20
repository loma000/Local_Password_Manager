# \# Loma Vault

# 

# A desktop password manager that runs entirely on your own computer. Every entry is encrypted with

# \*\*AES-256-GCM\*\* under a key derived from your master password with \*\*Argon2id\*\*, and the master

# password itself is never stored.

# 

# Built as a learning project to practise applied cryptography, secure API design and threat modelling.

# 

# <!-- TODO(Loma): take screenshots of the running app and put them in docs/ -->

# !\[Vault screen](docs/vault.png)

# 

# | Sign in | Add entry with password generator |

# |---|---|

# | !\[Sign in](docs/login.png) | !\[Add entry](docs/entry.png) |

# 

# \## Features

# 

# \- Separate encrypted vault per user, each with their own master password

# \- Add, edit, delete and search entries (`Ctrl+K`)

# \- Password generator using the browser CSPRNG (`crypto.getRandomValues`, rejection sampling to avoid modulo bias)

# \- Password strength meter

# \- Copy to clipboard, overwritten automatically after 20 seconds

# \- Auto-lock after 5 minutes of inactivity in the UI, plus a 15-minute server-side session timeout

# \- Audit log of logins, failed logins, logouts and changes, with no secrets in it

# \- Runs as a desktop window (pywebview), no browser or internet needed

# 

# \## Architecture

# 

# ```

# ┌──────────── pywebview desktop window ────────────┐

# │  React + Mantine UI (built to frontend/dist)     │

# └───────────────┬──────────────────────────────────┘

# &#x20;               │ HTTP, 127.0.0.1:5123 only, Bearer token

# ┌───────────────▼──────────────────────────────────┐

# │  Flask API   Argon2id KDF · AES-256-GCM          │

# │              in-memory sessions (key never saved)│

# └───────────────┬──────────────────────────────────┘

# &#x20;               │ ciphertext + nonces only

# &#x20;          SQLite (vault.db)

# ```

# 

# The UI does no cryptography. It sends the master password to the local API once at login. The API

# derives the key, keeps it in memory for that session only, and encrypts or decrypts entries on request.

# 

# \## Security design

# 

# ```

# master password ──Argon2id(16-byte salt, m=64 MiB, t=3, p=4)──► 256-bit key (memory only)

# &#x20;                                                                   │

# &#x20;  {site, username, password} as JSON ──AES-256-GCM(key, random 96-bit nonce)──► entries.ciphertext

# ```

# 

# | Decision | Why |

# |---|---|

# | \*\*Argon2id\*\* (`argon2-cffi`, 64 MiB, 3 passes, 4 lanes) | Memory-hard, so guessing master passwords on GPUs is slow and expensive. Parameters are stored per user in `kdf\_params`, so they can be raised later without breaking old vaults. |

# | \*\*Random 16-byte salt per user\*\* (`os.urandom`) | Same password on two accounts gives two different keys; precomputed tables are useless. |

# | \*\*AES-256-GCM\*\* (`cryptography`) | Authenticated encryption: confidentiality and integrity. A modified ciphertext raises `InvalidTag` instead of decrypting to garbage. |

# | \*\*Fresh random nonce on every write\*\* | Nonce reuse under one key breaks GCM, so every create and update generates a new one. |

# | \*\*Whole entry encrypted, including the site name\*\* | The database does not reveal which sites a user has accounts on. |

# | \*\*Master password never stored, not even as a hash\*\* | At sign-up a random 32-byte value is encrypted with the derived key. Login succeeds only if it decrypts. |

# | \*\*Key kept only in server memory\*\* | Each session stores the key next to a random 256-bit token (`secrets.token\_urlsafe(32)`). Logout or expiry removes it. |

# | \*\*Sliding 15-minute session expiry\*\* | A forgotten, unlocked session does not stay usable forever. |

# | \*\*Same error message for unknown user and wrong password\*\* | The response text does not say which one was wrong. |

# | \*\*Every request body validated with Pydantic\*\* | Malformed input is rejected with `400` before it reaches crypto or the database. |

# | \*\*API bound to `127.0.0.1`, CORS limited to the dev server\*\* | The vault is not reachable from the network or from other websites. |

# | \*\*Entries scoped by `user\_id` from the session\*\* | A user cannot read, update or delete another user's entries by guessing ids. |

# 

# \### Database schema

# 

# ER diagram: \[PasswordManager on FigJam](https://www.figma.com/board/iirQEqXCC8YVFW33UbJUzm/PasswordManager?node-id=0-1)

# 

# ```

# users   (id, username, kdf\_salt, kdf\_params, key\_nonce, enc, created\_at)

# entries (id, ciphertext, nonce, created\_at, updated\_at, user\_id → users)

# logs    (id, message, action, created\_at, entry\_id → entries, user\_id → users)

# ```

# 

# Nothing in the database is readable without the master password: site names, usernames and

# passwords live only inside `entries.ciphertext`.

# 

# \## Threat model

# 

# \*\*Protected against\*\*

# \- Theft of `vault.db` (stolen laptop, backup, cloud sync folder). The attacker gets only

# &#x20; ciphertext and has to brute-force Argon2id.

# \- Tampering with entries in the database. Detected by GCM authentication.

# \- One user of the app reading or changing another user's entries.

# \- Other machines on the network. The API listens on localhost only.

# \- An unattended screen. Passwords are hidden by default, the vault auto-locks and the clipboard is cleared.

# 

# \*\*Not protected against (out of scope)\*\*

# \- Malware or a keylogger on the same computer while the vault is unlocked.

# \- Another program on the same computer that steals a session token while it is valid.

# \- A weak master password. Argon2id slows guessing but cannot save `12345678`.

# \- A forgotten master password. There is no recovery, by design.

# \- Loss of the database file. Keep backups (they are safe because the file is encrypted).

# 

# \## Known limitations

# 

# Being honest about these is part of the threat model:

# 

# \- \*\*No associated data (AAD).\*\* An entry's ciphertext is not bound to its owner, so someone with

# &#x20; write access to the database could copy one user's row into another user's vault. It would still

# &#x20; only decrypt under the right key.

# \- \*\*Python cannot reliably wipe memory.\*\* The key and decrypted strings can stay in memory until

# &#x20; garbage collection.

# \- \*\*Sessions live in process memory\*\*, so restarting the app logs everyone out (intended for a

# &#x20; single-machine app).

# 

# \## Tech stack

# 

# | Layer | Tools |

# |---|---|

# | Frontend | React 19, TypeScript, Mantine 9, Vite |

# | Backend | Python, Flask, Flask-CORS, Pydantic |

# | Crypto | `argon2-cffi` (Argon2id), `cryptography` (AES-256-GCM) |

# | Desktop shell | pywebview |

# | Storage | SQLite |

# | Design | Figma (design tokens + components) |

# 

# \## Getting started

# 

# \### Requirements

# 

# \- Python 3.11+

# \- Node.js 20+ (includes npm)

# \- Linux only: a Qt runtime for the desktop window (installed by `run.sh` through `pywebview\[qt]`)

# 

# \### Project layout

# 

# ```

# loma-vault/

# ├── backend/          Flask API (app.py, cipher.py, database.py, validator.py)

# │   └── requirements.txt

# ├── frontend/         React + Mantine UI (built into frontend/dist)

# ├── run.bat           one-click start for Windows

# └── run.sh            one-click start for macOS and Linux

# ```

# 

# \### Quick start (recommended)

# 

# The scripts build the UI, create a Python virtual environment on the first run, and open the app.

# Later runs skip the install steps.

# 

# \*\*Windows\*\*

# 

# ```bat

# git clone https://github.com/<your-username>/loma-vault.git

# cd loma-vault

# run.bat

# ```

# 

# You can also double-click `run.bat` in File Explorer.

# 

# \*\*macOS\*\*

# 

# ```bash

# git clone https://github.com/<your-username>/loma-vault.git

# cd loma-vault

# chmod +x run.sh

# ./run.sh

# ```

# 

# \*\*Linux (Ubuntu/Debian)\*\*

# 

# ```bash

# sudo apt install python3-venv          # needed once, for python3 -m venv

# git clone https://github.com/<your-username>/loma-vault.git

# cd loma-vault

# chmod +x run.sh

# ./run.sh

# ```

# 

# A desktop window titled \*\*password manager\*\* opens. The vault file `vault.db` is created in

# `backend/` on first start.

# 

# \### Manual setup

# 

# If you prefer to run each step yourself:

# 

# ```bash

# \# 1. Build the UI

# cd frontend

# npm install

# npm run build                      # outputs frontend/dist, served by Flask

# 

# \# 2. Set up the backend

# cd ../backend

# python -m venv .venv               # macOS/Linux: python3

# source .venv/bin/activate          # Windows: .venv\\Scripts\\activate

# pip install -r requirements.txt

# pip install "pywebview\[qt]"        # Linux only

# 

# \# 3. Start

# python app.py                      # desktop window, API on 127.0.0.1:5123

# ```

# 

# \### Development mode

# 

# For hot reload while editing the UI, start the backend (`python app.py`) and in a second terminal:

# 

# ```bash

# cd frontend

# npm run dev                        # http://localhost:5173

# ```

# 

# The UI reads the API address from `VITE\_API\_URL`:

# 

# | File | Value | Used by |

# |---|---|---|

# | `frontend/.env.development` | `VITE\_API\_URL=http://127.0.0.1:5123` | `npm run dev` (CORS allows only `http://localhost:5173`) |

# | `frontend/.env.production` | `VITE\_API\_URL=` (empty) | `npm run build`, same origin as Flask |

# 

# \## How to use

# 

# 1\. \*\*Create an account.\*\* On the first screen choose \*Sign up\*, pick a username and a strong

# &#x20;  master password. Write the master password down somewhere safe: it cannot be recovered or reset.

# 2\. \*\*Log in\*\* with the same username and master password. The app derives your key and unlocks

# &#x20;  your vault.

# 3\. \*\*Add an entry.\*\* Click \*Add\*, fill in site, username and password, then save. To create a

# &#x20;  password, open the generator, choose the length and character types (A–Z, a–z, 0–9, symbols)

# &#x20;  and click generate. The strength meter shows how strong it is.

# 4\. \*\*Find an entry.\*\* Type in the search box, or press `Ctrl+K` to jump to it.

# 5\. \*\*Copy a password.\*\* Click the copy icon on a row. The clipboard is overwritten after 20 seconds.

# 6\. \*\*Show a password.\*\* Passwords are hidden by default; click the eye icon to reveal one.

# 7\. \*\*Edit an entry.\*\* Click the edit icon, change the fields and save. The entry is re-encrypted

# &#x20;  with a new nonce.

# 8\. \*\*Delete an entry.\*\* Click the delete icon and confirm. This cannot be undone.

# 9\. \*\*Lock.\*\* Click \*Lock\* in the sidebar when you leave the computer. The vault also locks by itself:

# &#x20;  - after \*\*5 minutes\*\* without mouse or keyboard activity (countdown shown in the sidebar)

# &#x20;  - when the server session has not been used for \*\*15 minutes\*\*

# 

# &#x20;  After locking, log in again with your master password.

# 

# \*\*Back up\*\* by copying `backend/vault.db` while the app is closed. The file is encrypted, so the

# backup is safe to keep in the cloud, but it is useless without your master password.

# 

# \### API

# 

# All routes except `/signup` and `/login` need `Authorization: Bearer <token>`.

# 

# | Method | Path | Body | Purpose |

# |---|---|---|---|

# | POST | `/signup` | `username`, `password` | Create a user: salt, KDF params and encrypted key check |

# | POST | `/login` | `username`, `password` | Derive key, verify it, return `token` and `expire\_time` |

# | POST | `/logout` | | Delete the session and its key from memory |

# | GET | `/passwords` | | List and decrypt the user's entries |

# | POST | `/password` | `site`, `username`, `password` | Encrypt and store an entry |

# | PUT | `/password` | `entry\_id`, `new\_site`, `new\_username`, `new\_password` | Re-encrypt an entry with a new nonce |

# | DELETE | `/password` | `entry\_id` | Delete an entry |

# 

# \## Testing

# 

# <!-- TODO(Loma): list the tests you actually wrote, or delete this section -->

# ```bash

# cd backend

# pytest

# ```

# 

# \## What I learned

# 

# <!-- TODO(Loma): rewrite in your own words; interviewers often ask about this section -->

# \- Why a password manager needs a slow, memory-hard KDF instead of a plain hash like SHA-256

# \- How authenticated encryption (GCM) detects tampering, and why a nonce must never repeat

# \- Verifying a password without storing it, by encrypting a known random value

# \- Designing session handling so the key exists only in memory and expires

# \- Writing a threat model: deciding what is in scope and what is not

# 

# \## Future work

# 

# \- Fix username enumeration: same status code, and a dummy Argon2id run for unknown users

# \- Bind each entry to its owner with AES-GCM associated data (`AAD = user id`)

# \- Change master password (re-encrypt every entry under a new key)

# \- Breached-password check with the Have I Been Pwned k-anonymity API

# \- Encrypted export and import, and TOTP (2FA code) storage

# 

# \## Disclaimer

# 

# This is an educational project and has not been independently audited. Do not use it to store

# real passwords.

# 

# \## License

# 

# MIT <!-- TODO(Loma): add a LICENSE file, or pick another license -->



