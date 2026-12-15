import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Marks a route that can be opened without logging in. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
