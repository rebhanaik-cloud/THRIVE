const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
export function getToken(){ return localStorage.getItem('thrive_token'); }
export function setToken(t){ t ? localStorage.setItem('thrive_token',t) : localStorage.removeItem('thrive_token'); }
export async function request(path, options={}){
  const headers = {'Content-Type':'application/json', ...(options.headers||{})};
  const token=getToken(); if(token) headers.Authorization=`Bearer ${token}`;
  const res=await fetch(`${API}${path}`, {...options, headers});
  const data=await res.json().catch(()=>({detail:'Unexpected server response'}));
  if(!res.ok) throw new Error(data.detail || `Request failed (${res.status})`);
  return data;
}
