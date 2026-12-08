import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AdminPage } from './Admin';

describe('AdminPage', () => {
  it('does not display fabricated demo accounts', () => {
    render(<AdminPage />);
    expect(screen.getByText(/no hardcoded users/i)).toBeTruthy();
    expect(screen.queryByText('Maya Chen')).toBeNull();
    expect(screen.queryByText('Jordan Lee')).toBeNull();
  });
});
