import type { User } from 'src/entities/user';

/** The logged-in user as stored in the JWT, which only holds the username. */
export type AuthUser = Pick<User, 'username'>;
