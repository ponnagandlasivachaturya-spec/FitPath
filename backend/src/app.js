import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from './db.js';

const app=express();
app.disable('x-powered-by');
const origins=(process.env.CLIENT_URL||'http://localhost:5173').split(',').map(o=>o.trim());
app.use(cors({origin:origins}));
app.use(express.json());

const sign=id=>jwt.sign({id},process.env.JWT_SECRET,{expiresIn:'7d'});
// Database errors caused by bad input (out of range, wrong type, too long) are the client's fault: 400
const BAD_INPUT=new Set(['23514','22003','22P02','22001','23502','22008']);
const wrap=fn=>(q,r)=>fn(q,r).catch(e=>{
  if(BAD_INPUT.has(e.code))return r.status(400).json({error:'Invalid value. Check the numbers and text you entered.'});
  console.error(e);r.status(500).json({error:'Server error'});
});
const auth=(q,r,next)=>{
  const t=(q.headers.authorization||'').replace('Bearer ','');
  try{q.uid=jwt.verify(t,process.env.JWT_SECRET).id;next()}catch{r.status(401).json({error:'Not authenticated'})}
};

app.get('/api/health',(q,r)=>r.json({ok:true}));

// ---- Auth ----
app.post('/api/auth/register',wrap(async(q,r)=>{
  const {name='',email='',password=''}=q.body;
  if(!name.trim())return r.status(400).json({error:'Name is required'});
  if(!/^\S+@\S+\.\S+$/.test(email))return r.status(400).json({error:'Valid email is required'});
  if(password.length<6)return r.status(400).json({error:'Password must be at least 6 characters'});
  const hash=await bcrypt.hash(password,10);
  const c=await pool.connect();
  try{
    await c.query('BEGIN');
    const {rows}=await c.query('INSERT INTO users(name,email,password_hash) VALUES($1,lower($2),$3) RETURNING id,name,email',[name.trim(),email,hash]);
    await c.query('INSERT INTO profiles(user_id) VALUES($1)',[rows[0].id]);
    await c.query('INSERT INTO goals(user_id) VALUES($1)',[rows[0].id]);
    await c.query('COMMIT');
    r.status(201).json({token:sign(rows[0].id),user:rows[0]});
  }catch(e){
    await c.query('ROLLBACK');
    if(e.code==='23505')return r.status(409).json({error:'Email already registered'});
    throw e;
  }finally{c.release()}
}));

app.post('/api/auth/login',wrap(async(q,r)=>{
  const {email='',password=''}=q.body;
  const {rows}=await pool.query('SELECT id,name,email,password_hash FROM users WHERE email=lower($1)',[email]);
  if(!rows[0]||!(await bcrypt.compare(password,rows[0].password_hash)))return r.status(401).json({error:'Invalid email or password'});
  const {password_hash,...user}=rows[0];
  r.json({token:sign(user.id),user});
}));

// ---- Profile and goals ----
app.get('/api/me',auth,wrap(async(q,r)=>{
  const {rows}=await pool.query('SELECT u.id,u.name,u.email,p.bio,p.age,p.height_cm,p.weight_kg FROM users u JOIN profiles p ON p.user_id=u.id WHERE u.id=$1',[q.uid]);
  rows[0]?r.json(rows[0]):r.status(404).json({error:'Not found'});
}));
app.put('/api/me',auth,wrap(async(q,r)=>{
  const {name,bio,age,height_cm,weight_kg}=q.body;
  if(name!==undefined)await pool.query('UPDATE users SET name=$2 WHERE id=$1',[q.uid,String(name).trim()||'User']);
  await pool.query('UPDATE profiles SET bio=COALESCE($2,bio),age=COALESCE($3,age),height_cm=COALESCE($4,height_cm),weight_kg=COALESCE($5,weight_kg) WHERE user_id=$1',[q.uid,bio??null,age||null,height_cm||null,weight_kg||null]);
  r.json({ok:true});
}));
app.get('/api/goals',auth,wrap(async(q,r)=>r.json((await pool.query('SELECT * FROM goals WHERE user_id=$1',[q.uid])).rows[0])));
app.put('/api/goals',auth,wrap(async(q,r)=>{
  const {calories,water_ml,sleep_hours,weekly_active_min}=q.body;
  if([calories,water_ml,sleep_hours,weekly_active_min].some(v=>v!==undefined&&!(Number(v)>0)))return r.status(400).json({error:'Goals must be numbers greater than 0'});
  const {rows}=await pool.query('UPDATE goals SET calories=COALESCE($2,calories),water_ml=COALESCE($3,water_ml),sleep_hours=COALESCE($4,sleep_hours),weekly_active_min=COALESCE($5,weekly_active_min) WHERE user_id=$1 RETURNING *',[q.uid,calories??null,water_ml??null,sleep_hours??null,weekly_active_min??null]);
  r.json(rows[0]);
}));

// ---- Dates ----
// "Today" is the user's own date (the browser sends it), not the database server's clock:
// hosted databases run in UTC, so in the evening the server's date can already be tomorrow.
// If the client sends no date, the database date is used.
const pickDay=v=>{
  if(v===undefined)return {day:null};
  const ok=typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v));
  return ok?{day:v}:{error:'Date must look like 2026-11-12'};
};

// ---- Trackers: list (?days=7&today=YYYY-MM-DD), create (optional date), delete ----
// cols = accepted fields; the first `req` are required, the rest default to 0. Fields named in `text` are strings.
const crud=(name,table,cols,req,text=[])=>{
  app.get(`/api/${name}`,auth,wrap(async(q,r)=>{
    const days=Math.min(Math.max(+q.query.days||7,1),90);
    const {day,error}=pickDay(q.query.today);
    if(error)return r.status(400).json({error});
    r.json((await pool.query(`SELECT * FROM ${table} WHERE user_id=$1 AND logged_on>COALESCE($3::date,CURRENT_DATE)-$2::int ORDER BY logged_on DESC,id DESC`,[q.uid,days,day])).rows);
  }));
  app.post(`/api/${name}`,auth,wrap(async(q,r)=>{
    const v=cols.map((c,i)=>q.body[c]??(i<req?undefined:0));
    const bad=cols.some((c,i)=>text.includes(c)?!String(v[i]??'').trim():!(Number(v[i])>=0)||v[i]===undefined);
    if(bad)return r.status(400).json({error:`Invalid or missing: ${cols.slice(0,req).join(', ')}`});
    const {day,error}=pickDay(q.body.date);
    if(error)return r.status(400).json({error});
    const {rows}=await pool.query(`INSERT INTO ${table}(user_id,${cols.join(',')},logged_on) VALUES($1,${cols.map((_,i)=>'$'+(i+2)).join(',')},COALESCE($${cols.length+2}::date,CURRENT_DATE)) RETURNING *`,[q.uid,...v,day]);
    r.status(201).json(rows[0]);
  }));
  app.delete(`/api/${name}/:id`,auth,wrap(async(q,r)=>{
    const {rowCount}=await pool.query(`DELETE FROM ${table} WHERE id=$1 AND user_id=$2`,[q.params.id,q.uid]);
    rowCount?r.status(204).end():r.status(404).json({error:'Not found'});
  }));
};
crud('workouts','workouts',['activity','minutes','calories'],2,['activity']);
crud('meals','meals',['name','calories','protein_g','carbs_g','fat_g'],2,['name']);
crud('water','water_logs',['amount_ml'],1);

// Sleep: one entry per day, saving again replaces today's value
app.put('/api/sleep',auth,wrap(async(q,r)=>{
  const h=Number(q.body.hours);
  if(!(h>=0&&h<=24))return r.status(400).json({error:'hours must be between 0 and 24'});
  const {day,error}=pickDay(q.body.date);
  if(error)return r.status(400).json({error});
  const {rows}=await pool.query('INSERT INTO sleep_logs(user_id,hours,logged_on) VALUES($1,$2,COALESCE($3::date,CURRENT_DATE)) ON CONFLICT(user_id,logged_on) DO UPDATE SET hours=EXCLUDED.hours RETURNING *',[q.uid,h,day]);
  r.json(rows[0]);
}));
app.get('/api/sleep',auth,wrap(async(q,r)=>{
  const days=Math.min(Math.max(+q.query.days||7,1),90);
  const {day,error}=pickDay(q.query.today);
  if(error)return r.status(400).json({error});
  r.json((await pool.query('SELECT * FROM sleep_logs WHERE user_id=$1 AND logged_on>COALESCE($3::date,CURRENT_DATE)-$2::int ORDER BY logged_on DESC',[q.uid,days,day])).rows);
}));

// ---- Dashboard summary ----
app.get('/api/dashboard',auth,wrap(async(q,r)=>{
  const {day,error}=pickDay(q.query.today);
  if(error)return r.status(400).json({error});
  const {rows}=await pool.query(`SELECT
    (SELECT COALESCE(SUM(calories),0)::int FROM meals WHERE user_id=$1 AND logged_on=COALESCE($2::date,CURRENT_DATE)) AS calories_today,
    (SELECT COALESCE(SUM(amount_ml),0)::int FROM water_logs WHERE user_id=$1 AND logged_on=COALESCE($2::date,CURRENT_DATE)) AS water_ml_today,
    (SELECT COALESCE(MAX(hours),0)::float FROM sleep_logs WHERE user_id=$1 AND logged_on=COALESCE($2::date,CURRENT_DATE)) AS sleep_hours_today,
    (SELECT COALESCE(SUM(minutes),0)::int FROM workouts WHERE user_id=$1 AND logged_on>COALESCE($2::date,CURRENT_DATE)-7) AS active_min_week`,[q.uid,day]);
  r.json(rows[0]);
}));

// JSON helpers: unknown routes and malformed request bodies
app.use((q,r)=>r.status(404).json({error:'Not found'}));
app.use((e,q,r,_next)=>{
  if(e.type==='entity.parse.failed')return r.status(400).json({error:'Invalid JSON body'});
  console.error(e);r.status(500).json({error:'Server error'});
});

export default app;
