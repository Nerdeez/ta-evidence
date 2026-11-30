import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Button } from '../button/button.js';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip.js';

describe('Tooltip', () => {
  it('shows content when the tooltip is open', async () => {
    const screen = await render(
      <TooltipProvider delay={0}>
        <Tooltip defaultOpen>
          <TooltipTrigger
            render={
              <Button type="button" variant="outline">
                Create API key
              </Button>
            }
          />
          <TooltipContent>You have reached the active API key limit.</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    await expect.element(screen.getByRole('button', { name: 'Create API key' })).toBeVisible();
    await expect
      .element(screen.getByText('You have reached the active API key limit.'))
      .toBeVisible();
  });
});
