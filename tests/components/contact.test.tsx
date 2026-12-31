import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const { email } = vi.hoisted(() => ({ email: vi.fn() }));

vi.mock('@/actions/email', () => ({ email }));

// The widget loads Cloudflare's script; what reaches the form is its token.
vi.mock('react-turnstile', () => ({
  default: () => (
    <input type="hidden" name="cf-turnstile-response" value="token" readOnly />
  )
}));

import Contact from '@/components/contact';

const fillAndSend = async () => {
  const user = userEvent.setup();
  render(<Contact />);

  await user.type(screen.getByLabelText('Email'), 'ada@studio.online');
  await user.type(screen.getByLabelText('Name'), 'Ada');
  await user.type(screen.getByLabelText('Message'), 'Hello');
  await user.click(screen.getByRole('button', { name: 'Send message' }));
};

describe('Contact', () => {
  it('sends the form with the Turnstile token', async () => {
    email.mockResolvedValue({ error: false });

    await fillAndSend();

    expect(await screen.findByRole('button', { name: 'Sent' })).toBeDisabled();
    expect(email).toHaveBeenCalledOnce();
    expect(Object.fromEntries(email.mock.calls[0][0])).toEqual({
      email: 'ada@studio.online',
      name: 'Ada',
      message: 'Hello',
      'cf-turnstile-response': 'token'
    });
  });

  it('keeps a message that was not sent, to send it again', async () => {
    email.mockResolvedValueOnce({ error: true });
    email.mockResolvedValueOnce({ error: false });

    await fillAndSend();

    expect(await screen.findByText(/was not sent/)).toBeInTheDocument();
    expect(screen.getByLabelText('Message')).toHaveValue('Hello');

    await userEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByRole('button', { name: 'Sent' })).toBeDisabled();
    expect(screen.getByLabelText('Message')).toHaveValue('');
  });

  it('says so when the server cannot be reached', async () => {
    email.mockRejectedValue(new TypeError('fetch failed'));

    await fillAndSend();

    expect(await screen.findByText(/was not sent/)).toBeInTheDocument();
  });

  it('offers the address for an email instead', () => {
    render(<Contact />);

    expect(
      screen.getByRole('link', { name: 'hi@tristantrommer.com' })
    ).toHaveAttribute('href', 'mailto:hi@tristantrommer.com');
  });
});
