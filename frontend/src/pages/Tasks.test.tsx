import {describe,expect,it} from 'vitest';
import {render,screen} from '@testing-library/react';
import {TasksPage} from './Tasks';

describe('TasksPage',()=>{
  it('does not render seeded task records',()=>{
    render(<TasksPage/>);
    expect(screen.getByText(/task operations are disabled/i)).toBeTruthy();
    expect(screen.queryByText(/Review homepage|Website/)).toBeNull();
  });
});
