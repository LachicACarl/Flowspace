import {accounts} from '../data/mock';import {mockMode,request} from './client';import type {Account} from '../types';import type {ApiUser,DemoList,UserRole,UserStatus} from '../types/api';
const wait=<T,>(data:T)=>new Promise<T>(resolve=>setTimeout(()=>resolve(data),100));
const toAccount=(u:ApiUser):Account=>({id:u.id,name:u.name,email:u.email,role:u.role,status:u.status,created:u.created_at,lastActive:u.last_active??'Unknown'});
export const userService={
 list:async():Promise<Account[]>=>mockMode?wait(accounts):request<DemoList<ApiUser>>('/users').then(r=>r.items.map(toAccount)),
 updateRole:async(id:string,role:UserRole)=>mockMode?wait(undefined):request<ApiUser>(`/users/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({role})}),
 updateStatus:async(id:string,status:UserStatus)=>mockMode?wait(undefined):request<ApiUser>(`/users/${encodeURIComponent(id)}/status`,{method:'PATCH',body:JSON.stringify({status})}),
};
