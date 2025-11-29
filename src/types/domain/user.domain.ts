export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
}

export interface SessionContext {
  user: AuthenticatedUser;
  sessionId: string;
}
