// Creates a demo account with a week of sample data: demo@fitpath.app / demo1234
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from './db.js';

const email='demo@fitpath.app', password='demo1234';
// Dates are relative to this computer's own date (the same date the browser uses)
const t=new Date(), p2=n=>String(n).padStart(2,'0');
const today=`${t.getFullYear()}-${p2(t.getMonth()+1)}-${p2(t.getDate())}`;
const c=await pool.connect();
try{
  await c.query('BEGIN');
  await c.query('DELETE FROM users WHERE email=$1',[email]);
  const {rows:[u]}=await c.query('INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id',['Demo user',email,await bcrypt.hash(password,10)]);
  await c.query('INSERT INTO profiles(user_id,bio,age,height_cm,weight_kg) VALUES($1,$2,25,170,65)',[u.id,'Building a steady routine, one day at a time.']);
  await c.query('INSERT INTO goals(user_id) VALUES($1)',[u.id]);
  // [days ago, activity, minutes, calories]
  for(const [d,a,m,k] of [[2,'Running',35,320],[1,'Strength',50,280],[0,'Yoga',30,110]])
    await c.query('INSERT INTO workouts(user_id,activity,minutes,calories,logged_on) VALUES($1,$2,$3,$4,$6::date-$5::int)',[u.id,a,m,k,d,today]);
  for(const [n,k,p,cb,f] of [['Oats and banana',380,12,68,7],['Chicken rice bowl',620,42,70,16]])
    await c.query('INSERT INTO meals(user_id,name,calories,protein_g,carbs_g,fat_g,logged_on) VALUES($1,$2,$3,$4,$5,$6,$7::date)',[u.id,n,k,p,cb,f,today]);
  const water=[1800,2200,2000,2600,1500,2300,750], sleep=[7.2,6.5,8,7.5,6,7.8,7.4];
  for(let i=0;i<7;i++){
    await c.query('INSERT INTO water_logs(user_id,amount_ml,logged_on) VALUES($1,$2,$4::date-$3::int)',[u.id,water[i],6-i,today]);
    await c.query('INSERT INTO sleep_logs(user_id,hours,logged_on) VALUES($1,$2,$4::date-$3::int)',[u.id,sleep[i],6-i,today]);
  }
  await c.query('COMMIT');
  console.log(`Demo account ready: ${email} / ${password}`);
}catch(e){await c.query('ROLLBACK');throw e}
finally{c.release();await pool.end()}
