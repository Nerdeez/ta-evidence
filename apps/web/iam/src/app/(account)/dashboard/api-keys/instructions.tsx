import {
  API_KEY_HEADER,
  API_KEY_PLACEHOLDER,
  formatApiKeyCurlExample,
  formatApiKeyEnvLine,
} from './utils';

export type ApiKeysInstructionsProps = {
  /** Secret or placeholder inserted into env/curl snippets. */
  apiKeyForSnippets?: string;
  variant?: 'active' | 'expired';
};

export function ApiKeysInstructions({
  apiKeyForSnippets = API_KEY_PLACEHOLDER,
  variant = 'active',
}: ApiKeysInstructionsProps) {
  const envLine = formatApiKeyEnvLine(apiKeyForSnippets);
  const curlExample = formatApiKeyCurlExample({ key: apiKeyForSnippets });

  return (
    <div className="min-w-0 max-w-full space-y-4 text-sm">
      <p className="text-muted-foreground">
        Send each request with the{' '}
        <code className="rounded bg-muted px-1 font-mono text-xs">{API_KEY_HEADER}</code> header.
        Store the key in your server environment only — never in frontend code.
      </p>
      {variant === 'expired' ? (
        <p className="text-muted-foreground">
          This key has expired and no longer authenticates API requests. The examples below are for
          reference only.
        </p>
      ) : null}
      {apiKeyForSnippets === API_KEY_PLACEHOLDER ? (
        <p className="text-muted-foreground">
          The full secret is only shown when you create a key. Replace{' '}
          <code className="rounded bg-muted px-1 font-mono text-xs">{API_KEY_PLACEHOLDER}</code>{' '}
          with the value you saved at creation.
        </p>
      ) : null}
      <div className="space-y-2">
        <p className="font-medium text-foreground">Environment variable</p>
        <pre className="max-w-full min-w-0 overflow-x-auto rounded-lg border bg-muted/50 p-3 font-mono text-xs">
          {envLine}
        </pre>
      </div>
      <div className="space-y-2">
        <p className="font-medium text-foreground">Example request</p>
        <pre className="max-w-full min-w-0 overflow-x-auto rounded-lg border bg-muted/50 p-3 font-mono text-xs whitespace-pre-wrap">
          {curlExample}
        </pre>
      </div>
    </div>
  );
}
