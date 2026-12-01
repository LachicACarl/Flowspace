import {beforeEach,describe,expect,it,vi} from 'vitest';
import {render,screen,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {AdminPage} from './Admin';
import {userService} from '../services/user.service';
import {accounts} from '../data/mock';

vi.mock('../services/user.service',()=>({userService:{list:vi.fn(),updateRole:vi.fn(),updateStatus:vi.fn()}}));

describe('AdminPage',()=>{
 beforeEach(()=>{vi.mocked(userService.list).mockResolvedValue(accounts);vi.mocked(userService.updateRole).mockResolvedValue(undefined);vi.mocked(userService.updateStatus).mockResolvedValue(undefined);});
 it('filters by role and status',async()=>{const user=userEvent.setup();render(<AdminPage/>);expect(await screen.findByText('Maya Chen')).toBeTruthy();await user.selectOptions(screen.getByLabelText('Filter by role'),'Editor');expect(screen.getByText('Sam Rivera')).toBeTruthy();expect(screen.queryByText('Maya Chen')).toBeNull();await user.selectOptions(screen.getByLabelText('Filter by status'),'Inactive');expect(screen.getByText('No accounts match these filters')).toBeTruthy();});
 it('requires confirmation before changing account status',async()=>{const user=userEvent.setup();render(<AdminPage/>);await screen.findByText('Maya Chen');await user.click(screen.getByRole('button',{name:/Maya Chen/}));await user.selectOptions(screen.getByLabelText('Status'),'Inactive');expect(screen.getByRole('alertdialog')).toBeTruthy();expect(userService.updateStatus).not.toHaveBeenCalled();await user.click(screen.getByRole('button',{name:'Confirm demo change'}));await waitFor(()=>expect(userService.updateStatus).toHaveBeenCalledWith('u1','Inactive'));});
});
