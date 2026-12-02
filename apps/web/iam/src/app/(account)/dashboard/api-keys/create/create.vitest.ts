import type { CreateApiKeyValues } from './create.schema';

export type CreateApiKeyResult =
  | { ok: true; id: string; name: string; secret: string }
  | { ok: false; error: string };

type CreateMock = (values: CreateApiKeyValues) => Promise<CreateApiKeyResult>;

const defaultCreateMock: CreateMock = async () => ({
  ok: false,
  error: 'Create is not available in component tests.',
});

let createMock: CreateMock = defaultCreateMock;

export function setCreateApiKeyActionMock(mock: CreateMock): void {
  createMock = mock;
}

export function resetCreateApiKeyActionMock(): void {
  createMock = defaultCreateMock;
}

export async function createApiKeyAction(
  values: CreateApiKeyValues,
): Promise<CreateApiKeyResult> {
  return createMock(values);
}

export function vitestPlugins() {
  return [
    {
      name: 'resolve-create-api-key-action-mock',
      enforce: 'pre' as const,
      resolveId(source: string, importer?: string) {
        if (!importer) {
          return null;
        }
        const normalizedImporter = importer.replaceAll('\\', '/');
        if (!normalizedImporter.includes('/api-keys/create/')) {
          return null;
        }
        if (
          source !== './create.action' &&
          !source.replaceAll('\\', '/').endsWith('/api-keys/create/create.action')
        ) {
          return null;
        }
        const separator = importer.includes('\\') ? '\\' : '/';
        const dir = importer.slice(0, importer.lastIndexOf(separator) + 1);
        return `${dir}create.vitest.ts`;
      },
    },
  ];
}