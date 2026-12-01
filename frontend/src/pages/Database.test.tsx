import {beforeEach,describe,expect,it,vi} from 'vitest';
import {render,screen,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {DatabasePage} from './Database';
import {databaseService} from '../services/database.service';
import type {ApiDatabaseRow} from '../types/api';

vi.mock('../services/database.service',()=>({databaseService:{rows:vi.fn(),addRow:vi.fn()}}));
const rows:ApiDatabaseRow[]=[{id:'row_1',database_id:'db_content',properties:{Name:'Launch plan',Status:'Planned',Owner:'Maya Chen',Date:'Dec 12'},demo:true}];

describe('DatabasePage',()=>{
 beforeEach(()=>{vi.mocked(databaseService.rows).mockResolvedValue(rows);vi.mocked(databaseService.addRow).mockResolvedValue({id:'row_2',database_id:'db_content',properties:{Name:'Untitled project',Status:'Planned',Owner:'Maya Chen',Date:'No date'},demo:true});});
 it('loads, filters and changes a row status',async()=>{const user=userEvent.setup();render(<DatabasePage/>);expect(await screen.findByText(/Launch plan/)).toBeTruthy();await user.selectOptions(screen.getByLabelText('Status'),'In progress');expect(screen.getByText('No entries found')).toBeTruthy();await user.selectOptions(screen.getByLabelText('Status'),'All');await user.selectOptions(screen.getByLabelText('Status for Launch plan'),'Complete');expect((screen.getByLabelText('Status for Launch plan') as HTMLSelectElement).value).toBe('Complete');});
 it('adds a row through the demo service',async()=>{const user=userEvent.setup();render(<DatabasePage/>);await screen.findByText(/Launch plan/);await user.click(screen.getAllByRole('button',{name:'New entry'})[0]);await waitFor(()=>expect(databaseService.addRow).toHaveBeenCalled());expect(await screen.findByText(/Untitled project/)).toBeTruthy();});
});
