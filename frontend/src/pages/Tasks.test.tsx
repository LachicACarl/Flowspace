import {beforeEach,describe,expect,it,vi} from 'vitest';
import {render,screen,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {TasksPage} from './Tasks';
import {taskService} from '../services/task.service';
import type {Task} from '../types';

vi.mock('../services/task.service',()=>({taskService:{list:vi.fn(),create:vi.fn(),update:vi.fn(),remove:vi.fn()}}));
const fixture:Task[]=[{id:'task_1',title:'Review homepage',project:'Website',status:'Todo',priority:'High',due:'Today'}];

describe('TasksPage',()=>{
 beforeEach(()=>{vi.mocked(taskService.list).mockResolvedValue(fixture);vi.mocked(taskService.update).mockResolvedValue(undefined);vi.mocked(taskService.create).mockResolvedValue({...fixture[0],id:'task_2',title:'New task'});});
 it('loads tasks and toggles completion',async()=>{const user=userEvent.setup();render(<TasksPage/>);expect(await screen.findByText('Review homepage')).toBeTruthy();await user.click(screen.getByRole('button',{name:'Complete Review homepage'}));await waitFor(()=>expect(taskService.update).toHaveBeenCalledWith('task_1',{status:'Done'}));expect(screen.getByRole('button',{name:'Reopen Review homepage'})).toBeTruthy();});
 it('filters tasks by priority and creates a task',async()=>{const user=userEvent.setup();render(<TasksPage/>);await screen.findByText('Review homepage');await user.selectOptions(screen.getByLabelText('Priority filter'),'Low');expect(screen.getByText('No tasks match this filter')).toBeTruthy();await user.click(screen.getAllByRole('button',{name:/New task/})[0]);await waitFor(()=>expect(taskService.create).toHaveBeenCalledWith('New task'));});
});
