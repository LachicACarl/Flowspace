import {mockMode,request} from './client';import type {ApiMessage,ApiUser} from '../types/api';
export type RegisterResult={message:string;user:ApiUser;demo:boolean};
export type LoginResult={access_token:string;token_type:string;user:ApiUser;demo:boolean};
const demoUser:ApiUser={id:'usr_demo_1',name:'Maya Chen',email:'maya@flowspace.demo',role:'Super Admin',status:'Active',created_at:'2025-01-12T09:00:00Z',last_active:'Just now',demo:true};
const wait=<T,>(data:T)=>new Promise<T>(resolve=>setTimeout(()=>resolve(data),100));
export const authService={
 login:(email:string,password:string)=>mockMode?wait<LoginResult>({access_token:'demo-token-not-for-authentication',token_type:'bearer',user:{...demoUser,email},demo:true}):request<LoginResult>('/auth/login',{method:'POST',body:JSON.stringify({email,password})}),
 register:(name:string,email:string,password:string)=>mockMode?wait<RegisterResult>({message:'Demo response only; no account was created.',user:{...demoUser,name,email,role:'Viewer' as const},demo:true}):request<RegisterResult>('/auth/register',{method:'POST',body:JSON.stringify({name,email,password})}),
 forgotPassword:(email:string)=>mockMode?wait<ApiMessage>({message:'Demo response only; no reset message was sent.',demo:true}):request<ApiMessage>('/auth/forgot-password',{method:'POST',body:JSON.stringify({email})}),
 logout:()=>mockMode?wait<ApiMessage>({message:'Demo response only; no session was changed.',demo:true}):request('/auth/logout',{method:'POST'}),
 me:()=>mockMode?wait(demoUser):request<ApiUser>('/auth/me'),
};
