import {pages,tasks} from '../data/mock';import {mockMode,request} from './client';
const wait=<T,>(data:T)=>new Promise<T>(resolve=>setTimeout(()=>resolve(data),180));
export const searchService={search:(q:string)=>mockMode?wait([...pages.filter(p=>p.title.toLowerCase().includes(q.toLowerCase())),...tasks.filter(t=>t.title.toLowerCase().includes(q.toLowerCase()))]):request(`/search?q=${encodeURIComponent(q)}`)};
