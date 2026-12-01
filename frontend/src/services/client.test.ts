import {describe,expect,it,vi,afterEach} from 'vitest';
import {request} from './client';
afterEach(()=>vi.unstubAllGlobals());
describe('API client',()=>{
 it('returns typed JSON on success',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({status:'ok'}),{status:200})));await expect(request<{status:string}>('/health')).resolves.toEqual({status:'ok'});});
 it('returns undefined for a successful 204 response',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(null,{status:204})));await expect(request<void>('/pages/p1',{method:'DELETE'})).resolves.toBeUndefined();});
 it('raises ApiError with the server message',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({detail:'No access'}),{status:403})));await expect(request('/private')).rejects.toMatchObject({message:'No access',status:403});});
 it('normalizes a network failure',async()=>{vi.stubGlobal('fetch',vi.fn().mockRejectedValue(new TypeError('network')));await expect(request('/health')).rejects.toMatchObject({message:'The API could not be reached. Check the backend connection.',status:0});});
});
