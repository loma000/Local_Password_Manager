export interface sessions {
  token: string;
  expire_time: string;
}

export interface secret {
  site: string;
  username: string;
  password: string;
}
export interface plaintext {
  id: number;
  cipher_text: secret[];
}
