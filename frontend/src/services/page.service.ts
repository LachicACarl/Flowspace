import {pages} from '../data/mock';import {mockMode,request} from './client';
const wait=<T,>(data:T)=>new Promise<T>(resolve=>setTimeout(()=>resolve(data),180));
export const pageService={list:()=>mockMode?wait(pages):request('/pages'),get:(id:string)=>mockMode?wait(pages.find(p=>p.id===id)):request(`/pages/${id}`)};
