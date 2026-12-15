import type { User } from 'src/entities/user';

/** The logged-in user, loaded for each request. Never includes the password. */
export type AuthUser = Pick<User, 'id' | 'username' | 'role'>;
