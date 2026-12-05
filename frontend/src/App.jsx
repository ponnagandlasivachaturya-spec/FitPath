import React,{useState,useEffect,useRef} from 'react';
import Chart from 'chart.js/auto';
import {api,getToken,setToken} from './api.js';
import {DAYS,shape} from './utils.js';

const loadUser=()=>{try{return getToken()?JSON.parse(localStorage.getItem('fitpath_user')):null}catch{return null}};
const saveUser=u=>{try{u?localStorage.setItem('fitpath_user',JSON.stringify(u)):localStorage.removeItem('fitpath_user')}catch{/* storage unavailable */}};

function Chart_({type,data}){
  const ref=useRef();
  const dataKey=JSON.stringify(data);
  useEffect(()=>{
    const data=JSON.parse(dataKey);
    const tc=getComputedStyle(document.documentElement).getPropertyValue('--muted').trim()||'#888';
    const donut=type==='doughnut';
    const c=new Chart(ref.current,{type,data,options:{responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:donut,position:'bottom',labels:{color:tc}}},
      scales:donut?{}:{x:{ticks:{color:tc},grid:{display:false}},y:{beginAtZero:true,ticks:{color:tc},grid:{color:'rgba(128,128,128,.18)'}}}}});
    return()=>c.destroy();
  },[dataKey,type]);
  return <div className="chart"><canvas ref={ref}/></div>;
}
const bar=(label,vals,color)=>({labels:DAYS,datasets:[{label,data:vals,backgroundColor:color,borderRadius:6}]});
const line=(vals,color)=>({labels:DAYS,datasets:[{label:'Hours',data:vals,borderColor:color,backgroundColor:color,tension:.3}]});
const weekMins=w=>{const m=Array(7).fill(0);w.forEach(x=>m[x.day]+=x.min);return m};

function Ring({v,max,color,label,unit}){
  const r=34,c=2*Math.PI*r,p=Math.min(v/max,1);
  return <div className="ring">
    <svg viewBox="0 0 80 80" role="img" aria-label={`${label}: ${Math.round(v)} of ${max}${unit}`}>
      <circle cx="40" cy="40" r={r} className="trk"/>
      <circle cx="40" cy="40" r={r} className="bar" stroke={color} strokeDasharray={c} strokeDashoffset={c*(1-p)} transform="rotate(-90 40 40)"/>
      <text x="40" y="46">{Math.round(p*100)}%</text>
    </svg>
    <b>{label}</b><small>{Math.round(v*10)/10} of {max}{unit}</small>
  </div>;
}

function Logo({s=40}){
  return <svg width={s} height={s} viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#2F5BFF"/><path d="M7 22h6l3-9 5 17 4-12 2 4h6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
const Brand=({s,cls=''})=><div className={'brand '+cls} role="img" aria-label="FitPath"><Logo s={s}/><span>FitPath</span></div>;

function Auth({onAuth}){
  const [signup,setSignup]=useState(false);
  const [f,setF]=useState({name:'',email:'',pw:''});
  const [err,setErr]=useState('');
  const [busy,setBusy]=useState(false);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const call=async fn=>{setBusy(true);setErr('');try{onAuth(await fn())}catch(e){setErr(e.message)}finally{setBusy(false)}};
  const submit=()=>{
    if(signup&&!f.name.trim())return setErr('Enter your name.');
    if(!/^\S+@\S+\.\S+$/.test(f.email))return setErr('Enter a valid email address.');
    if(f.pw.length<6)return setErr('Password must be at least 6 characters.');
    call(()=>signup?api.register({name:f.name.trim(),email:f.email,password:f.pw}):api.login({email:f.email,password:f.pw}));
  };
  const demo=async()=>{
    setBusy(true);setErr('');
    try{onAuth(await api.login({email:'demo@fitpath.app',password:'demo1234'}))}
    catch(e){setErr(e.status===401?'Demo account not found. Run "npm run seed" in the backend folder.':e.message)}
    finally{setBusy(false)}
  };
  return <div className="auth"><div className="card">
    <Brand s={64} cls="hero-brand"/>
    <p className="muted" style={{margin:'8px 0 18px',textAlign:'center'}}>{signup?'Create your account to start tracking.':'Sign in to pick up where you left off.'}</p>
    <div className="stack">
      {signup&&<label className="field"><span>Name</span><input value={f.name} onChange={set('name')} autoComplete="name"/></label>}
      <label className="field"><span>Email</span><input type="email" value={f.email} onChange={set('email')} autoComplete="email"/></label>
      <label className="field"><span>Password</span><input type="password" value={f.pw} onChange={set('pw')} autoComplete={signup?'new-password':'current-password'} onKeyDown={e=>e.key==='Enter'&&submit()}/></label>
      {err&&<p className="err" role="alert">{err}</p>}
      {signup
        ?<><button className="btn" disabled={busy} onClick={submit}>{busy?'Creating account...':'Sign up'}</button><button className="btn ghost" onClick={()=>{setSignup(false);setErr('')}}>I already have an account</button></>
        :<><button className="btn" disabled={busy} onClick={submit}>{busy?'Signing in...':'Sign in'}</button><button className="btn ghost" onClick={()=>{setSignup(true);setErr('')}}>Sign up</button></>}
      <button className="btn ghost" disabled={busy} onClick={demo}>View demo account</button>
    </div>
  </div></div>;
}

function Home({d,user,go}){
  const kcal=d.meals.reduce((a,m)=>a+m.cal,0);
  const empty=!d.workouts.length&&!d.meals.length&&!d.water[6]&&!d.sleep[6];
  return <>
    <h1>Hi, {user.name}</h1><p className="sub">{empty?'Nothing logged yet. Use the quick log buttons to add your first entry.':'Here is how today is going.'}</p>
    <div className="card"><div className="grid g4">
      <Ring v={kcal} max={d.goals.cal} color="var(--amber)" label="Calories" unit=" kcal"/>
      <Ring v={d.water[6]} max={d.goals.water} color="var(--cyan)" label="Water" unit=" ml"/>
      <Ring v={d.sleep[6]} max={d.goals.sleep} color="var(--indigo)" label="Sleep" unit=" h"/>
      <Ring v={weekMins(d.workouts).reduce((a,b)=>a+b,0)} max={d.goals.workouts} color="var(--red)" label="Active, 7 days" unit=" min"/>
    </div></div>
    <div className="grid g2" style={{marginTop:16}}>
      <div className="card"><h2>Active minutes</h2><Chart_ type="bar" data={bar('Minutes',weekMins(d.workouts),'#E5484D')}/></div>
      <div className="card"><h2>Quick log</h2><div className="stack">
        <button className="btn" onClick={()=>go('workouts')}>Log a workout</button>
        <button className="btn" onClick={()=>go('nutrition')}>Add a meal</button>
        <button className="btn" onClick={()=>go('hydration')}>Add water</button>
        <button className="btn" onClick={()=>go('sleep')}>Log sleep</button></div></div>
    </div>
  </>;
}

function Workouts({d,act}){
  const [f,setF]=useState({type:'Running',min:30,cal:250});
  const [err,setErr]=useState('');
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const add=()=>{if(!(+f.min>0))return setErr('Enter the minutes you trained.');setErr('');act.addWorkout(f)};
  const mins=weekMins(d.workouts),total=mins.reduce((a,b)=>a+b,0);
  const today=d.workouts.filter(w=>w.day===6);
  return <>
    <h1>Workouts</h1><p className="sub">Log a session and watch your week add up.</p>
    <div className="card"><div className="row">
      <label className="field"><span>Activity</span><select value={f.type} onChange={set('type')}>{['Running','Walking','Cycling','Strength','Yoga','Swimming','HIIT'].map(t=><option key={t}>{t}</option>)}</select></label>
      <label className="field"><span>Minutes</span><input type="number" min="1" value={f.min} onChange={set('min')}/></label>
      <label className="field"><span>Calories burned</span><input type="number" min="0" value={f.cal} onChange={set('cal')}/></label>
      <button className="btn" onClick={add}>Add workout</button>
    </div>{err&&<p className="err" role="alert">{err}</p>}</div>
    <div className="grid g2" style={{marginTop:16}}>
      <div className="card"><h2>Weekly progress</h2>
        <p className="muted" style={{margin:'0 0 8px'}}>{total} of {d.goals.workouts} active minutes, {d.workouts.length} sessions</p>
        <div className="track" style={{marginBottom:16}}><div style={{width:Math.min(100,total/d.goals.workouts*100)+'%'}}/></div>
        <Chart_ type="bar" data={bar('Minutes',mins,'#2F5BFF')}/></div>
      <div className="card"><h2>Today</h2>
        {today.length===0?<p className="muted">No workouts yet. Add your first one above.</p>:
        <ul className="list">{today.map(w=><li key={w.id}><span><b>{w.type}</b><br/><small className="muted">{w.min} min, {w.cal} kcal</small></span>
          <button className="btn ghost sm" onClick={()=>act.removeWorkout(w.id)}>Remove</button></li>)}</ul>}
      </div>
    </div>
  </>;
}

function Nutrition({d,act}){
  const blank={name:'',cal:'',p:'',c:'',f:''};
  const [f,setF]=useState(blank);
  const [err,setErr]=useState('');
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const add=()=>{if(!f.name.trim()||!(+f.cal>0))return setErr('Enter a meal name and its calories.');setErr('');
    act.addMeal(f);setF(blank)};
  const t=d.meals.reduce((a,m)=>({cal:a.cal+m.cal,p:a.p+m.p,c:a.c+m.c,f:a.f+m.f}),{cal:0,p:0,c:0,f:0});
  const left=d.goals.cal-t.cal;
  return <>
    <h1>Nutrition</h1><p className="sub">Add what you eat and see your totals and macros.</p>
    <div className="card"><div className="row">
      <label className="field" style={{flex:2}}><span>Meal or food</span><input value={f.name} onChange={set('name')}/></label>
      <label className="field"><span>Calories</span><input type="number" min="0" value={f.cal} onChange={set('cal')}/></label>
      <label className="field"><span>Protein (g)</span><input type="number" min="0" value={f.p} onChange={set('p')}/></label>
      <label className="field"><span>Carbs (g)</span><input type="number" min="0" value={f.c} onChange={set('c')}/></label>
      <label className="field"><span>Fat (g)</span><input type="number" min="0" value={f.f} onChange={set('f')}/></label>
      <button className="btn" onClick={add}>Add meal</button>
    </div>{err&&<p className="err" role="alert">{err}</p>}</div>
    <div className="grid g2" style={{marginTop:16}}>
      <div className="card"><h2>Calorie tracking</h2>
        <div className="big">{t.cal} <small className="muted" style={{fontSize:14,fontWeight:400}}>of {d.goals.cal} kcal</small></div>
        <div className="track" style={{margin:'8px 0'}}><div style={{width:Math.min(100,t.cal/d.goals.cal*100)+'%',background:'var(--amber)'}}/></div>
        <p className="muted" style={{margin:'0 0 12px'}}>{left>=0?`${left} kcal left today`:`${-left} kcal over your goal`}</p>
        <h2>Daily totals</h2>
        <div className="grid g4"><div className="tile"><b>{t.p} g</b><span className="muted">Protein</span></div><div className="tile"><b>{t.c} g</b><span className="muted">Carbs</span></div><div className="tile"><b>{t.f} g</b><span className="muted">Fat</span></div></div></div>
      <div className="card"><h2>Macro breakdown</h2>
        {t.p+t.c+t.f===0?<p className="muted">Add a meal with macros to see the split.</p>:
        <Chart_ type="doughnut" data={{labels:['Protein','Carbs','Fat'],datasets:[{data:[t.p,t.c,t.f],backgroundColor:['#2F5BFF','#D98E12','#E5484D'],borderWidth:0}]}}/>}</div>
    </div>
    <div className="card" style={{marginTop:16}}><h2>Meal entries</h2>
      {d.meals.length===0?<p className="muted">No meals logged today.</p>:
      <ul className="list" style={{marginTop:0}}>{d.meals.map(m=><li key={m.id}><span><b>{m.name}</b><br/><small className="muted">{m.cal} kcal, P {m.p} / C {m.c} / F {m.f}</small></span>
        <button className="btn ghost sm" onClick={()=>act.removeMeal(m.id)}>Remove</button></li>)}</ul>}</div>
  </>;
}

function Hydration({d,act}){
  const avg=Math.round(d.water.reduce((a,b)=>a+b,0)/7);
  return <>
    <h1>Hydration</h1><p className="sub">Keep a steady intake through the day.</p>
    <div className="grid g2">
      <div className="card"><h2>Today</h2>
        <div className="big" style={{color:'var(--cyan)'}}>{d.water[6]} <small className="muted" style={{fontSize:14,fontWeight:400}}>of {d.goals.water} ml</small></div>
        <div className="track" style={{margin:'8px 0 16px'}}><div style={{width:Math.min(100,d.water[6]/d.goals.water*100)+'%',background:'var(--cyan)'}}/></div>
        <div className="row"><button className="btn" onClick={()=>act.addWater(250)}>Add 250 ml</button><button className="btn" onClick={()=>act.addWater(500)}>Add 500 ml</button><button className="btn ghost" disabled={!d.lastWaterId} onClick={act.undoWater}>Undo last entry</button></div>
        <p className="muted">7-day average: {avg} ml</p></div>
      <div className="card"><h2>This week</h2><Chart_ type="bar" data={bar('ml',d.water,'#0E9EC2')}/></div>
    </div>
  </>;
}

function Sleep({d,act}){
  const [h,setH]=useState(d.sleep[6]);
  const [ok,setOk]=useState(false);
  const saveS=async()=>{if(await act.saveSleep(Math.min(24,Math.max(0,+h||0))))setOk(true)};
  const avg=(d.sleep.reduce((a,b)=>a+b,0)/7).toFixed(1);
  return <>
    <h1>Sleep</h1><p className="sub">Log last night and spot your pattern.</p>
    <div className="grid g2">
      <div className="card"><h2>Last night</h2>
        <div className="row"><label className="field"><span>Hours slept</span><input type="number" min="0" max="24" step="0.25" value={h} onChange={e=>{setH(e.target.value);setOk(false)}}/></label>
        <button className="btn" onClick={saveS}>Save sleep</button></div>
        {ok&&<p className="muted" role="status">Saved.</p>}
        <p className="muted">{!d.sleep[6]?'No sleep logged yet.':d.sleep[6]>=d.goals.sleep?'You hit your sleep goal.':`${Math.round((d.goals.sleep-d.sleep[6])*10)/10} h short of your ${d.goals.sleep} h goal.`} 7-day average: {avg} h.</p></div>
      <div className="card"><h2>This week</h2><Chart_ type="line" data={line(d.sleep,'#6C5CE7')}/></div>
    </div>
  </>;
}

function Profile({d,act,user,out}){
  const [edit,setEdit]=useState(false);
  const [p,setP]=useState({...d.profile,name:user.name});
  const [g,setG]=useState({...d.goals});
  const sp=k=>e=>setP({...p,[k]:e.target.value});
  const sg=k=>e=>setG({...g,[k]:+e.target.value});
  const bmi=d.profile.weight&&d.profile.height?(d.profile.weight/Math.pow(d.profile.height/100,2)).toFixed(1):'—';
  const initials=user.name.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase();
  const saveAll=async()=>{if(await act.saveProfile(p,g))setEdit(false)};
  const activity=[...d.workouts.slice(-2).map(w=>`${w.type}, ${w.min} min`),...d.meals.slice(-2).map(m=>`Ate ${m.name}, ${m.cal} kcal`)];
  if(edit)return <>
    <h1>Edit profile</h1><p className="sub">Update your details and daily goals.</p>
    <div className="grid g2">
      <div className="card"><div className="stack">
        <label className="field"><span>Name</span><input value={p.name} onChange={sp('name')}/></label>
        <label className="field"><span>Bio</span><textarea rows="3" value={p.bio} onChange={sp('bio')}/></label>
        <div className="row">
          <label className="field"><span>Age</span><input type="number" value={p.age} onChange={sp('age')}/></label>
          <label className="field"><span>Height (cm)</span><input type="number" value={p.height} onChange={sp('height')}/></label>
          <label className="field"><span>Weight (kg)</span><input type="number" value={p.weight} onChange={sp('weight')}/></label>
        </div></div></div>
      <div className="card"><h2>Daily goals</h2><div className="stack">
        <label className="field"><span>Calories (kcal)</span><input type="number" value={g.cal} onChange={sg('cal')}/></label>
        <label className="field"><span>Water (ml)</span><input type="number" value={g.water} onChange={sg('water')}/></label>
        <label className="field"><span>Sleep (hours)</span><input type="number" value={g.sleep} onChange={sg('sleep')}/></label>
        <label className="field"><span>Active minutes per week</span><input type="number" value={g.workouts} onChange={sg('workouts')}/></label>
      </div></div>
    </div>
    <div className="row" style={{marginTop:16}}><button className="btn" onClick={saveAll}>Save changes</button><button className="btn ghost" onClick={()=>setEdit(false)}>Cancel</button></div>
  </>;
  return <>
    <div className="card hero">
      <div className="avatar" aria-hidden="true">{initials}</div>
      <div style={{flex:1,minWidth:200}}><h1 style={{fontSize:24}}>{user.name}</h1><div className="muted">{user.email}</div><p style={{margin:'8px 0 0'}}>{d.profile.bio||'Add a short bio with Edit profile.'}</p></div>
      <button className="btn" onClick={()=>setEdit(true)}>Edit profile</button>
    </div>
    <div className="grid g4" style={{margin:'16px 0'}}>
      {[['Age',d.profile.age||'—'],['Height',d.profile.height?d.profile.height+' cm':'—'],['Weight',d.profile.weight?d.profile.weight+' kg':'—'],['BMI',bmi]].map(([l,v])=><div key={l} className="card tile"><b>{v}</b><span className="muted">{l}</span></div>)}
    </div>
    <div className="grid g2">
      <div className="card"><h2>Recent activity</h2>{activity.length===0?<p className="muted">Nothing logged yet.</p>:<ul className="list" style={{marginTop:0}}>{activity.map((a,i)=><li key={i}>{a}</li>)}</ul>}</div>
      <div className="card"><h2>Daily goals</h2><ul className="list" style={{marginTop:0}}>
        <li><span>Calories</span><b>{d.goals.cal} kcal</b></li><li><span>Water</span><b>{d.goals.water} ml</b></li>
        <li><span>Sleep</span><b>{d.goals.sleep} h</b></li><li><span>Active minutes per week</span><b>{d.goals.workouts}</b></li></ul></div>
    </div>
    <div className="row" style={{marginTop:16}}><button className="btn ghost" onClick={out}>Log out</button></div>
  </>;
}

const ICONS={
  home:['M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
  workouts:['M13 2L4 14h7l-1 8 9-12h-7z'],
  nutrition:['M12 21c-4 0-7-3-7-7 0-3 2-5 4-5 1.2 0 2 .6 3 .6s1.8-.6 3-.6c2 0 4 2 4 5 0 4-3 7-7 7z','M12 8c0-2 1-4 3-5'],
  hydration:['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  sleep:['M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z'],
  profile:['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z','M4 21c0-4 4-6 8-6s8 2 8 6']
};
const Icon=({name})=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[name].map(d=><path key={d} d={d}/>)}</svg>;
const PAGES=[['home','Home'],['workouts','Workouts'],['nutrition','Nutrition'],['hydration','Water'],['sleep','Sleep'],['profile','Profile']];

export default function App(){
  const [user,setUserS]=useState(loadUser);
  const [raw,setRaw]=useState(null);
  const [loadErr,setLoadErr]=useState('');
  const [actErr,setActErr]=useState('');
  const [page,setPage]=useState('home');

  const setUser=u=>{setUserS(u);saveUser(u)};
  const logout=()=>{setToken(null);setUser(null);setRaw(null);setLoadErr('');setActErr('');setPage('home')};
  const onAuth=r=>{setToken(r.token);setUser(r.user);setRaw(null)};

  const loadAll=async()=>{
    setLoadErr('');
    try{
      const [me,goals,workouts,meals,water,sleep]=await Promise.all([api.me(),api.goals(),api.list('workouts'),api.list('meals'),api.list('water'),api.list('sleep')]);
      setRaw({me,goals,workouts,meals,water,sleep});
      setUser({...user,name:me.name});
    }catch(e){e.status===401?logout():setLoadErr(e.message)}
  };
  const userId=user&&user.id;
  // Load the user's data when they log in (or switch accounts)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(()=>{if(userId)loadAll()},[userId]);

  const refresh=async name=>{const rows=await api.list(name);setRaw(r=>({...r,[name]:rows}))};
  // Runs an API action; shows a message on failure. Returns true on success.
  const run=async fn=>{
    setActErr('');
    try{await fn();return true}
    catch(e){e.status===401?logout():setActErr(e.message);return false}
  };
  const d=raw?shape(raw):null;
  const act={
    addWorkout:f=>run(async()=>{await api.add('workouts',{activity:f.type,minutes:+f.min,calories:+f.cal||0});await refresh('workouts')}),
    removeWorkout:id=>run(async()=>{await api.remove('workouts',id);await refresh('workouts')}),
    addMeal:f=>run(async()=>{await api.add('meals',{name:f.name.trim(),calories:+f.cal,protein_g:+f.p||0,carbs_g:+f.c||0,fat_g:+f.f||0});await refresh('meals')}),
    removeMeal:id=>run(async()=>{await api.remove('meals',id);await refresh('meals')}),
    addWater:ml=>run(async()=>{await api.add('water',{amount_ml:ml});await refresh('water')}),
    undoWater:()=>run(async()=>{await api.remove('water',d.lastWaterId);await refresh('water')}),
    saveSleep:h=>run(async()=>{await api.saveSleep(h);await refresh('sleep')}),
    saveProfile:(p,g)=>run(async()=>{
      await api.saveMe({name:p.name,bio:p.bio,age:p.age===''?null:+p.age,height_cm:p.height===''?null:+p.height,weight_kg:p.weight===''?null:+p.weight});
      await api.saveGoals({calories:g.cal,water_ml:g.water,sleep_hours:g.sleep,weekly_active_min:g.workouts});
      const [me,goals]=await Promise.all([api.me(),api.goals()]);
      setRaw(r=>({...r,me,goals}));
    })
  };

  if(!user)return <Auth onAuth={onAuth}/>;
  return <div className="app">
    <nav className="side" aria-label="Main">
      <div className="logo"><Brand s={32}/></div>
      {PAGES.map(([k,l])=><button key={k} className={'nav'+(page===k?' on':'')} onClick={()=>{setPage(k);setActErr('')}} aria-current={page===k?'page':undefined}><Icon name={k}/>{l}</button>)}
    </nav>
    <main>
      {actErr&&<div className="banner" role="alert"><span>{actErr}</span><button className="btn ghost sm" onClick={()=>setActErr('')}>Dismiss</button></div>}
      {loadErr&&<div className="card"><h2>Could not load your data</h2><p className="muted">{loadErr}</p><div className="row"><button className="btn" onClick={loadAll}>Try again</button><button className="btn ghost" onClick={logout}>Log out</button></div></div>}
      {!d&&!loadErr&&<p className="muted" role="status">Loading your data...</p>}
      {d&&<>
        {page==='home'&&<Home d={d} user={user} go={setPage}/>}
        {page==='workouts'&&<Workouts d={d} act={act}/>}
        {page==='nutrition'&&<Nutrition d={d} act={act}/>}
        {page==='hydration'&&<Hydration d={d} act={act}/>}
        {page==='sleep'&&<Sleep d={d} act={act}/>}
        {page==='profile'&&<Profile d={d} act={act} user={user} out={logout}/>}
      </>}
    </main>
  </div>;
}
