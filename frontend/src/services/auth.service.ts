import {mockMode,request} from './client';
const wait=<T,>(data:T)=>new Promise<T>(resolve=>setTimeout(()=>resolve(data),180));
export const authService={login:async(email:string)=>{if(mockMode)return wait({name:'Maya Chen',email});return request('/auth/login',{method:'POST',body:JSON.stringify({email})});}};
