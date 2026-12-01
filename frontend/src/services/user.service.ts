import {accounts} from '../data/mock';import {mockMode,request} from './client';
const wait=<T,>(data:T)=>new Promise<T>(resolve=>setTimeout(()=>resolve(data),180));
export const userService={list:()=>mockMode?wait(accounts):request('/users')};
