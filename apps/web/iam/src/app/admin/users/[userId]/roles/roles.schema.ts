import { z } from 'zod';

export const setUserRolesSchema = z.object({
  admin: z.boolean(),
  dataManager: z.boolean(),
});

export type SetUserRolesValues = z.infer<typeof setUserRolesSchema>;
