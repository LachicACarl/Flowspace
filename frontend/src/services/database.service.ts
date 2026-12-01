import {mockMode,request} from './client';
const wait=<T,>(data:T)=>new Promise<T>(resolve=>setTimeout(()=>resolve(data),180));
export const databaseService={list:()=>mockMode?wait([{id:'d1',name:'Content calendar'}]):request('/databases')};
