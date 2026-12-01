import {mockMode,request} from './client';
const wait=<T,>(data:T)=>new Promise<T>(resolve=>setTimeout(()=>resolve(data),180));
export const workspaceService={list:()=>mockMode?wait([{id:'w1',name:'Maya?s workspace'}]):request('/workspaces')};
