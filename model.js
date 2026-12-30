export const types = ['food','exercise','checkin','profile','ingredient','recipe'];
export const dateToday = () => {const d=new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
export const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;
export const bmi = (weight,height) => weight>0&&height>0?weight/(height/100)**2:null;
export const totals = entries => entries.reduce((a,e)=>({calories:a.calories+num(e.data.calories),protein:a.protein+num(e.data.protein),carbs:a.carbs+num(e.data.carbs),fat:a.fat+num(e.data.fat)}),{calories:0,protein:0,carbs:0,fat:0});
export const sorted = rows => [...rows].sort((a,b)=>b.entry_date.localeCompare(a.entry_date)||b.created_at.localeCompare(a.created_at));
export const escapeHTML = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const newId = () => crypto.randomUUID();
export function formatDate(date){return new Date(date+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});}
export const validateConfig=(url,key)=>{try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)return false;if(key.startsWith('sb_publishable_'))return true; if(key.startsWith('sb_secret_'))return false;const payload=JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return payload.role==='anon';}catch{return false}};

export const isPlanned = r => r.data.plan_status==='planned';
export const plusDays=(date,offset)=>{const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10)};
export const weekDays=date=>{const d=new Date(date+'T12:00:00Z');const monday=plusDays(date,-((d.getUTCDay()+6)%7));return Array.from({length:7},(_,i)=>plusDays(monday,i))};
export function scaleFood(food,quantity){const q=Number(quantity);if(!Number.isFinite(q)||q<=0) return null;return Object.fromEntries(['calories','protein','carbs','fat'].map(k=>[k,Math.round(num(food[k])*q*100)/100]))}
