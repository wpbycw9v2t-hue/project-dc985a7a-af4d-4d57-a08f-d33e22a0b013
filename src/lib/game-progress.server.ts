import { getCookie,setCookie } from '@tanstack/react-start/server';
import { supabaseAdmin } from '../integrations/supabase/client.server';
export async function progressSession(){
 let token=getCookie('robot-city-device-v1');
 if(!token||!/^[a-f0-9]{64}$/.test(token)){token=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');setCookie('robot-city-device-v1',token,{httpOnly:true,secure:true,sameSite:'none',partitioned:true,path:'/',maxAge:60*60*24*365});}
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
 return {db:supabaseAdmin,hash};
}
