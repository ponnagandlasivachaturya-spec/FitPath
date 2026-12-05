// Helpers that turn API rows into the 7-day shape the pages use (today = index 6)
export const DAYS=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return d.toLocaleDateString('en-US',{weekday:'short'})});
const pad=n=>String(n).padStart(2,'0');
export const dateKey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
export const todayKey=()=>dateKey(new Date());
export const dayKeys=()=>[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return dateKey(d)});
export const num=v=>v==null||v===''?'':Number(v);

// Turns the API's rows into the shape the pages use (7 daily slots, today = index 6)
export function shape(raw){
  const keys=dayKeys(),today=keys[6];
  const water=Array(7).fill(0),sleep=Array(7).fill(0);
  raw.water.forEach(w=>{const i=keys.indexOf(String(w.logged_on).slice(0,10));if(i>=0)water[i]+=Number(w.amount_ml)});
  raw.sleep.forEach(s=>{const i=keys.indexOf(String(s.logged_on).slice(0,10));if(i>=0)sleep[i]=Number(s.hours)});
  return {
    goals:{cal:raw.goals.calories,water:raw.goals.water_ml,sleep:Number(raw.goals.sleep_hours),workouts:raw.goals.weekly_active_min},
    profile:{bio:raw.me.bio||'',age:num(raw.me.age),height:num(raw.me.height_cm),weight:num(raw.me.weight_kg)},
    workouts:raw.workouts.map(w=>({id:w.id,day:keys.indexOf(String(w.logged_on).slice(0,10)),type:w.activity,min:w.minutes,cal:w.calories})).filter(w=>w.day>=0),
    meals:raw.meals.filter(m=>String(m.logged_on).slice(0,10)===today).map(m=>({id:m.id,name:m.name,cal:m.calories,p:Number(m.protein_g),c:Number(m.carbs_g),f:Number(m.fat_g)})),
    water,sleep,
    lastWaterId:(raw.water.find(w=>String(w.logged_on).slice(0,10)===today)||{}).id
  };
}
