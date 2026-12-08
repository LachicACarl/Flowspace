import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EditorPage } from './Editor';

describe('EditorPage', () => {
  it('does not render a fabricated local draft or sample document', () => {
    render(<EditorPage />);
    expect(screen.getByText(/documents will be loaded only after/i)).toBeTruthy();
    expect(screen.queryByText(/product launch plan/i)).toBeNull();
  });
});
