'use client';

import { toast } from '@ta/ui/toast';
import { useEffect } from 'react';

export function PortfolioCreatedToast() {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('created') !== '1') {
      return;
    }

    url.searchParams.delete('created');
    // Consume the flag without another server render or a new history entry.
    window.history.replaceState(null, '', url);
    toast.add({ type: 'success', title: 'Portfolio created' });
  }, []);

  return null;
}
