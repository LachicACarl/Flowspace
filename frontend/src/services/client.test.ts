import {describe,expect,it,vi,afterEach} from 'vitest';
import {request} from './client';
afterEach(()=>vi.unstubAllGlobals());
describe('API client',()=>{it('returns typed JSON on success',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({status:'ok'}),{status:200})));await expect(request<{status:string}>('/health')).resolves.toEqual({status:'ok'});});it('raises ApiError with the server message',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({detail:'No access'}),{status:403})));await expect(request('/private')).rejects.toMatchObject({message:'No access',status:403});});});
