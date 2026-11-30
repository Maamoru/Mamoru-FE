export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

export interface AuthSession {
  user: AuthUser;
  session: {
    id: string;
    expiresAt: string;
  };
}

export interface AuthCapabilities {
  emailPassword: boolean;
  googleOAuth: boolean;
}
