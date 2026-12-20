from flask import Flask, jsonify, request, g
from flask_cors import CORS
from cipher import Cipher
from database import Database
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag
from argon2.low_level import hash_secret_raw, Type
import json, os, secrets, time
from validator import SignupBody, SecretBody, DeleteSecretBody, PutSecretBody
from pydantic import ValidationError

app = Flask(__name__, static_folder="../frontend/dist", static_url_path="")
cors = CORS(app, origins="http://localhost:5173")
db = Database("vault.db")
db.create()
sessions = {}


@app.get("/")
def index():
    return app.send_static_file("index.html")


@app.post("/signup")
def sign_up():
    try:
        body = SignupBody.model_validate(request.get_json(silent=True))
    except ValidationError:
        return jsonify({"error": "validation error"}), 400
    if db.fetch_users(body.username):
        return jsonify({"error": "username already use"}),400
    kdf_salt = os.urandom(16)
    key_nonce = os.urandom(12)
    params = {"t": 3, "m": 65536, "p": 4}
    master_key = hash_secret_raw(
        secret=body.password.encode(),
        salt=kdf_salt,
        time_cost=params["t"],
        memory_cost=params["m"],
        parallelism=params["p"],
        hash_len=32,
        type=Type.ID,
    )
    secret = os.urandom(32)
    enc = AESGCM(master_key).encrypt(key_nonce, secret, None)
    id = db.store_user(body.username, kdf_salt, params, key_nonce, enc)["id"]
    db.logging(id, None, "user signup successfully" )
    return jsonify({"status": "ok", "message": "signup successfully"}), 200


@app.post("/login")
def login():
    try:
        body = SignupBody.model_validate(request.get_json(silent=True))
    except ValidationError:
        return jsonify({"error": "validation error"}), 400
    user = db.fetch_users(body.username)
    if not user:
        db.logging(None, None, "user login fail username not found" )
        return jsonify({"error": "invalid password or username"}), 400
    p = json.loads(user["kdf_params"])
    master_key = hash_secret_raw(
        secret=body.password.encode(),
        salt=user["kdf_salt"],
        time_cost=p["t"],
        memory_cost=p["m"],
        parallelism=p["p"],
        hash_len=32,
        type=Type.ID,
    )
    try:
        AESGCM(master_key).decrypt(user["key_nonce"], user["enc"], None)
    except InvalidTag:
        db.logging(user["id"], None, "user login fail wrong password" )
        return jsonify({"error": "invalid password or username"}), 400

    token = secrets.token_urlsafe(32)
    sessions[token] = {
        "user_id": user["id"],
        "vault_key": master_key,
        "expire_time": time.time() + 900,
    }
    db.logging(user["id"], None, "user login successfully" )
    return jsonify({"token": token, "expire_time": sessions[token]["expire_time"]}), 200


@app.before_request
def check_token():
    if request.endpoint in ("index", "static", "sign_up", "login"):
        return
    if request.method == "OPTIONS":
        return
    token = request.headers.get("Authorization", "").removeprefix("Bearer ")
    if not token:
        return jsonify({"error": "token not found"}), 400
    s = sessions.get(token)
    if not s:
        db.logging(None, None, "session not found" )
        return jsonify({"error": "session not found"}), 400

    if s["expire_time"] < time.time():
        sessions.pop(token, None)
        db.logging(None, None, "token expired" )
        return jsonify({"error": "token expired"}), 401
    s["expire_time"] = time.time() + 900
    g.session = s


@app.post("/logout")
def logout():
    token = request.headers.get("Authorization", "").removeprefix("Bearer ")
    db.logging(g.session["user_id"], None, "user logout" )
    sessions.pop(token, None)
    return jsonify({"status": "ok", "message": "logout successfully"})


@app.get("/passwords")
def fetch_passwords():
    cipher_texts = db.fetch_ciphertext(g.session["user_id"])
    c = []
    cipher = Cipher(g.session["vault_key"])
    for cipher_text in cipher_texts:
        c.append(
            {
                "id": cipher_text["id"],
                "ciphertext": json.loads(cipher.decrypt(cipher_text["ciphertext"])),
            }
        )
    db.logging(g.session["user_id"], None, "user fetch passwords" )
    return jsonify(c), 200


@app.post("/password")
def store_password():
    try:
        body = SecretBody.model_validate(request.get_json(silent=True))
    except ValidationError:
        return jsonify({"error": "validation error"}), 400
    secret = json.dumps(
        {"site": body.site, "username": body.username, "password": body.password}
    )
    cipher = Cipher(g.session["vault_key"])
    cipher_text, nonce = cipher.encrypt(secret)
    id = db.store_password(cipher_text, nonce, g.session["user_id"])["id"]
    db.logging(g.session["user_id"], id, "store secret" )
    return jsonify({"status": "ok"}), 200


@app.delete("/password")
def delete_password():
    try:
        body = DeleteSecretBody.model_validate(request.get_json(silent=True))
    except ValidationError:
        return jsonify({"error": "validation error"}), 400

    try:
        db.delete_ciphertext(g.session["user_id"], body.entry_id)
        db.logging(g.session["user_id"], body.entry_id, "delete secret" )
        return jsonify({"status": "ok", "message": "delete successfully"}), 200
    except KeyError:
        db.logging(
            g.session["user_id"],
            body.entry_id,
            "delete secret unsuccessfully"
             
        )
        return jsonify({"error": "delete unsuccessfully"}), 400


@app.put("/password")
def update_password():
    try:
        body = PutSecretBody.model_validate(request.get_json(silent=True))
    except ValidationError:
        return jsonify({"error": "validation error"}), 400
    cipher = Cipher(g.session["vault_key"])
    ciphertext, nonce = cipher.encrypt(
        json.dumps(
            {
                "site": body.new_site,
                "username": body.new_username,
                "password": body.new_password,
            }
        )
    )
    try:
        db.update_password(g.session["user_id"], body.entry_id, ciphertext, nonce)
        db.logging(
            g.session["user_id"], body.entry_id, "update secret successfully" 
        )
        return jsonify({"status": "ok", "message": "update successfully"}), 200
    except KeyError:
        db.logging(
            g.session["user_id"],
            body.entry_id,
            "delete secret unsuccessfully" 
            
        )
        return jsonify({"error": "update unsuccessfully"}), 400


PORT = 5123
if __name__ == "__main__":
    import threading, webview

    threading.Thread(
        target=lambda: app.run(host="127.0.0.1", port=PORT), daemon=True
    ).start()
    webview.create_window(
        "password manager", f"http://127.0.0.1:{PORT}", width=1000, height=700
    )
    webview.start()
