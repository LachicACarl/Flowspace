import {beforeEach,describe,expect,it,vi} from 'vitest';
import {render,screen} from '@testing-library/react';
import {DatabasePage} from './Database';

vi.mock('../services/database.service',()=>({databaseService:{rows:vi.fn().mockRejectedValue(new Error('Database is unavailable')),addRow:vi.fn()}}));

describe('DatabasePage',()=>{
  beforeEach(()=>vi.clearAllMocks());
  it('shows a safe unavailable state without seeded database rows',()=>{
    render(<DatabasePage/>);
    expect(screen.getByText(/database operations are disabled/i)).toBeTruthy();
    expect(screen.queryByText(/Maya Chen|Launch plan|Untitled project/)).toBeNull();
  });
});
