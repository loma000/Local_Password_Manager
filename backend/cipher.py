import os, base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


class Cipher:
    def __init__(self, key):
        self.aesgcm = AESGCM(key)
        self.aad = b"header"

    def encrypt(self, message):
        nonce = os.urandom(12)
        ct = self.aesgcm.encrypt(nonce, message.encode(), self.aad)
        blob = nonce + ct
        return base64.b64encode(blob).decode(), nonce

    def decrypt(self, cipher):
        secret = base64.b64decode(cipher)
        nonce = secret[:12]
        ct = secret[12:]
        pt = self.aesgcm.decrypt(nonce, ct, self.aad)
        return pt.decode()
