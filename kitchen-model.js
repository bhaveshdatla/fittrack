export const macroKeys=['calories','protein','carbs','fat','fibre'];
export const validNumber=v=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(Number(v))&&Number(v)>=0;
export const positive=v=>validNumber(v)&&Number(v)>0;
export const round=v=>Math.round(v*100)/100;
export function recipeTotals(items=[]){
 const result={};for(const k of macroKeys){let unknown=false,n=0;for(const i of items){if(!positive(i.qty))continue;if(!validNumber(i[k])){unknown=true;continue}n+=Number(i[k])*Number(i.qty)/100}result[k]=unknown?null:round(n)}return result;
}
export function portionTotals(total,factor){
 return Object.fromEntries(macroKeys.map(k=>[k,validNumber(total[k])&&positive(factor)?round(Number(total[k])*Number(factor)):null]));
}
export function groceryTotals(plans){
 const grouped=new Map();let missing=0;
 for(const r of plans){const items=r.data.recipe_items;if(!Array.isArray(items)||!items.length){missing++;continue}
 for(const i of items){if(!positive(i.qty))continue;const key=[i.name,i.state,i.unit].join('|').toLowerCase();const x=grouped.get(key)||{name:i.name,state:i.state,unit:i.unit,qty:0};x.qty+=Number(i.qty);grouped.set(key,x)}}
 return {items:[...grouped.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(i=>({...i,qty:round(i.qty)})),missing};
}
export function energyEstimate({weight,height,age,sex,activity}){
 if(!positive(weight)||!positive(height)||Number(age)<18||Number(age)>100||!['Male','Female'].includes(sex)||![1.2,1.375,1.55,1.725,1.9].includes(Number(activity)))return null;
 const bmr=10*Number(weight)+6.25*Number(height)-5*Number(age)+(sex==='Male'?5:-161);
 if(!Number.isFinite(bmr)||bmr<=0)return null;
 return {bmr:Math.round(bmr),maintenance:Math.round(bmr*Number(activity))};
}
export function monthDays(date){
 const [y,m]=date.split('-').map(Number);const first=new Date(Date.UTC(y,m-1,1));const offset=(first.getUTCDay()+6)%7;const count=new Date(Date.UTC(y,m,0)).getUTCDate();
 return [...Array(offset).fill(null),...Array.from({length:count},(_,i)=>`${y}-${String(m).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`)];
}
export function shiftMonth(date,step){const [y,m]=date.split('-').map(Number);const d=new Date(Date.UTC(y,m-1+step,1));return d.toISOString().slice(0,10)}
