import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CopyEmail } from '@/components/ui/CopyEmail/CopyEmail';

describe('Copy email address', () => {
  it('confirms a successful clipboard write', async () => {
    const u = userEvent.setup();
    const copy = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<CopyEmail email="test@example.com" />);
    await u.click(screen.getByRole('button', { name: 'Copy email address' }));
    expect(copy).toHaveBeenCalledWith('test@example.com');
    expect(screen.getByRole('status')).toHaveTextContent('Email address copied.');
    copy.mockRestore();
  });
  it('shows an email fallback when clipboard access fails', async () => {
    const u = userEvent.setup();
    const copy = vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('permission'));
    render(<CopyEmail email="test@example.com" />);
    await u.click(screen.getByRole('button', { name: 'Copy email address' }));
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Copying isn’t available.'),
    );
    expect(screen.getByRole('status')).not.toHaveTextContent('Email address copied.');
    copy.mockRestore();
  });
});
