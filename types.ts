export interface TOTPAccount {
  id: string;
  name: string;
  secret: string;
  createdAt: number;
}

export interface TOTPToken {
  token: string;
  remainingSeconds: number;
}
