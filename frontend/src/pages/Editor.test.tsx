import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { EditorPage } from './Editor';

describe('EditorPage', () => {
  afterEach(() => localStorage.clear());

  it('edits a title and saves a local demo draft', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={['/editor/p1']}><Routes><Route path="/editor/:id" element={<EditorPage />} /></Routes></MemoryRouter>);
    const title = await screen.findByRole('textbox', { name: 'Page title' });
    await user.clear(title);
    await user.type(title, 'Updated launch plan');
    await user.tab();
    await waitFor(() => expect(screen.getByText('Saved')).toBeTruthy());
    expect(localStorage.getItem('flowspace:draft:p1')).toContain('Updated launch plan');
  });

  it('can toggle a page favorite', async () => {
    render(<MemoryRouter initialEntries={['/editor/p1']}><Routes><Route path="/editor/:id" element={<EditorPage />} /></Routes></MemoryRouter>);
    const favorite = await screen.findByRole('button', { name: 'Add to favorites' });
    await userEvent.setup().click(favorite);
    expect(localStorage.getItem('flowspace:favorite:p1')).toBe('true');
  });
});
