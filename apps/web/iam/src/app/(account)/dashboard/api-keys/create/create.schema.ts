import * as z from 'zod';

const API_KEY_NAME_MAX_LENGTH = 64;

/** Expiration choices for new API keys (dashboard create form). */
export const API_KEY_EXPIRATION_OPTIONS = [
  { value: 'never', label: 'No expiration' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: '1y', label: '1 year' },
] as const;

export type ApiKeyExpirationPreset = (typeof API_KEY_EXPIRATION_OPTIONS)[number]['value'];

const expirationPresetValues = API_KEY_EXPIRATION_OPTIONS.map((option) => option.value) as [
  ApiKeyExpirationPreset,
  ...ApiKeyExpirationPreset[],
];

const expirationPresetSchema = z.enum(expirationPresetValues);

export const createApiKeySchema = z.object({
  name: z
    .string()
    .transform((value) => value.trim())
    .pipe(
      z
        .string()
        .min(1, 'Key name is required.')
        .max(
          API_KEY_NAME_MAX_LENGTH,
          `Key name must be at most ${API_KEY_NAME_MAX_LENGTH} characters.`,
        ),
    ),
  expiration: expirationPresetSchema,
});

export type CreateApiKeyValues = z.infer<typeof createApiKeySchema>;

export function isApiKeyExpirationPreset(value: string): value is ApiKeyExpirationPreset {
  return expirationPresetSchema.safeParse(value).success;
}

const SECONDS_PER_DAY = 86_400;

const PRESET_EXPIRES_IN_SECONDS: Record<Exclude<ApiKeyExpirationPreset, 'never'>, number> = {
  '7d': 7 * SECONDS_PER_DAY,
  '30d': 30 * SECONDS_PER_DAY,
  '90d': 90 * SECONDS_PER_DAY,
  '1y': 365 * SECONDS_PER_DAY,
};

/** Better Auth `expiresIn` (seconds from now). `never` omits expiration on the key. */
export function expirationPresetToExpiresInSeconds(
  preset: ApiKeyExpirationPreset,
): number | undefined {
  if (preset === 'never') {
    return undefined;
  }
  return PRESET_EXPIRES_IN_SECONDS[preset];
}
