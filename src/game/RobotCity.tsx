import { useEffect, useRef, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { loadProgress,saveProgress } from '../lib/game-progress.functions';
import { freshProgress,colors,upgrades,buy,upgradePrice,type Progress } from './sim/progress';
import { createGame, type GameStats, type Controls } from './scene';
function Icon({ name }: { name: 'pause'|'jump'|'laser'|'arrow'|'robot' }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name==='pause'?<><path d="M8 6v12M16 6v12"/></>:name==='jump'?<><path d="m7 10 5-5 5 5M12 5v12M6 20h12"/></>:name==='laser'?<><path d="m14 3-8 11h6l-2 7 9-12h-6z"/></>:name==='arrow'?<><path d="M5 12h14m-5-5 5 5-5 5"/></>:<><rect x="4" y="6" width="16" height="13" rx="4"/><path d="M12 3v3M2 11v4m20-4v4M8 12h1m6 0h1M9 16h6"/></>}</svg>;
}
export default function RobotCity() {
  const host=useRef<HTMLDivElement>(null),knob=useRef<HTMLSpanElement>(null);
  const controls=useRef<Controls>({x:0,y:0,jump:false,laser:false,playing:false,restart:false,progress:freshProgress()});
  const [stats,setStats]=useState<GameStats>({health:100,coins:0,energy:0,gameOver:false,complete:false,level:1,maxHealth:100,totalCores:10});
  const [view,setView]=useState<'main'|'play'|'pause'|'shop'|'over'|'complete'>('main'),[help,setHelp]=useState(false);
  const [progress,setProgress]=useState<Progress>(freshProgress),[loaded,setLoaded]=useState(false),[saveNote,setSaveNote]=useState('جارٍ تحميل التقدم…');
  const progressRef=useRef<Progress>(freshProgress());const saveQueue=useRef<Promise<unknown>>(Promise.resolve());
  const load=useServerFn(loadProgress),save=useServerFn(saveProgress);
  const loadMutation=useMutation({mutationFn:()=>load()});
  const saveMutation=useMutation({mutationFn:(p:Progress)=>save({data:p})});
  function persist(next:Progress){progressRef.current=next;controls.current.progress=next;setProgress(next);setSaveNote('جارٍ الحفظ…');saveQueue.current=saveQueue.current.catch(()=>{}).then(()=>saveMutation.mutateAsync(next)).then(()=>setSaveNote('تم حفظ التقدم')).catch(()=>setSaveNote('تعذّر الحفظ. أعد المحاولة.'));}
  useEffect(()=>{let active=true;loadMutation.mutateAsync().then(p=>{if(active){progressRef.current=p;controls.current.progress=p;setProgress(p);setLoaded(true);setSaveNote('تم تحميل التقدم');}}).catch(()=>{if(active)setSaveNote('تعذّر تحميل التقدم. أعد المحاولة.');});return()=>{active=false;};},[]);
  function receiveStats(next:GameStats){setStats(next);if(next.coins!==progressRef.current.coins)persist({...progressRef.current,coins:next.coins});if(next.gameOver){controls.current.playing=false;setView('over');}if(next.complete){controls.current.playing=false;setView('complete');}}

  const pointer=useRef<number|null>(null);
  useEffect(()=>{if(!host.current)return;return createGame(host.current,controls.current,receiveStats);},[]);
  function show(next:typeof view){controls.current.playing=next==='play';controls.current.x=0;controls.current.y=0;controls.current.jump=false;controls.current.laser=false;pointer.current=null;if(knob.current)knob.current.style.transform='translate(0px, 0px)';setView(next);setHelp(false);}
  function start(){if(!loaded)return;controls.current.progress=progressRef.current;controls.current.restart=true;show('play');}
  function purchase(id:string){const next=buy(progressRef.current,id);if(next)persist(next);else setSaveNote('العملات غير كافية');}
  function nextLevel(){const next={...progressRef.current,level:stats.level+1};persist(next);start();}
  function move(e:React.PointerEvent<HTMLDivElement>){if(pointer.current!==e.pointerId)return;const r=e.currentTarget.getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const n=Math.max(1,Math.hypot(x,y)/43);x/=n;y/=n;controls.current.x=x/43;controls.current.y=y/43;if(knob.current)knob.current.style.transform=`translate(${x}px, ${y}px)`;}
  function release(e:React.PointerEvent<HTMLDivElement>){if(pointer.current!==e.pointerId)return;pointer.current=null;controls.current.x=0;controls.current.y=0;if(knob.current)knob.current.style.transform='translate(0px, 0px)';}
  function action(type:'jump'|'laser'){controls.current[type]=true;}
  function tapAction(fn:()=>void){return {onTouchStart:(e:React.TouchEvent<HTMLButtonElement>)=>{e.currentTarget.dataset['touchedAt']=String(Date.now());fn();},onClick:(e:React.MouseEvent<HTMLButtonElement>)=>{if(Date.now()-Number(e.currentTarget.dataset['touchedAt']??0)>700)fn();}};}
  function buttonAction(type:'jump'|'laser'){return tapAction(()=>action(type));}
  return <main className="city-page" lang="ar" dir="rtl">
    <header className="site-header"><div className="wordmark"><span className="brand-symbol"><Icon name="robot"/></span><div><strong dir="ltr">ROBOT CITY<span className="brand-dot">.</span></strong><small>مدينة صغيرة. مغامرة كبيرة.</small></div></div><span className="edition"><i/> جاهز للاستكشاف <b>01 / EXPLORER</b></span></header>
    <section className="game-layout">
      <aside className="story-side"><span className="eyebrow">عالم جديد ينتظرك</span><h1>المدينة لك.<br/><em>انطلق بطريقتك.</em></h1><p>قابل رفيقك الآلي، تجوّل بين الشوارع الملوّنة، واكتشف ما وراء كل زاوية.</p><div className="side-line"/><div className="side-note"><span>01</span><div><strong>المستوى {stats.level}</strong><p>أول خطوة في مغامرتك</p></div></div><div className="mini-tags"><span>عالم ثلاثي الأبعاد</span><span>مصمّم للهاتف</span></div></aside>
      <div className="game-frame">
        <div ref={host} className="scene-host" data-testid="scene" aria-label="مدينة الروبوت ثلاثية الأبعاد"/>
        {view==='play'&&<div className="game-overlay">
          <div className="hud-top"><div className="district-pill"><span className="location-dot"/><div><small>استكشاف حر</small><strong>المستوى {stats.level}</strong></div></div><button className="pause-button" aria-label="إيقاف" {...tapAction(()=>show('pause'))}><Icon name="pause"/></button></div>
          <div className="combat-hud" data-testid="combat-hud"><div className="health-heading"><span>الصحة</span><strong data-testid="health-value">{stats.health} / {stats.maxHealth}</strong></div><div className="health-track" role="progressbar" aria-label="الصحة" aria-valuenow={stats.health} aria-valuemin={0} aria-valuemax={stats.maxHealth}><span style={{width:`${stats.health/stats.maxHealth*100}%`}} className={stats.health<=30?'health-low':''}/></div><div className="reward-row"><span><b className="coin-symbol">◉</b> العملات <strong data-testid="coins">{stats.coins}</strong></span><span><b className="core-symbol">◆</b> الطاقة <strong data-testid="energy">{stats.energy} / {stats.totalCores}</strong></span></div></div><div className="combat-instructions">دمّر الطائرات <b>+10</b> · اجمع نوى الطاقة</div><span className="camera-hint">اسحب هنا لتدوير الكاميرا ↔</span>
          <div className="controls-area" dir="ltr"><div className="joystick-wrap"><div className="joystick" role="application" aria-label="عصا الحركة" data-testid="joystick" onPointerDown={e=>{pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);move(e);}} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}><span className="stick-cross">＋</span><span ref={knob} className="stick-knob"><span/></span></div><span className="control-caption" dir="rtl">تحرّك بحرية</span></div><div className="action-buttons"><button className="jump-button" aria-label="قفز" {...buttonAction('jump')}><Icon name="jump"/><span>قفز</span></button><button className="laser-button" aria-label="ليزر" {...buttonAction('laser')}><Icon name="laser"/><span>ليزر</span></button></div></div>
          <div className="bottom-status"><span><i/> R-01 متصل</span><span>المدينة بانتظارك</span></div>
        </div>}
        {view!=='play'&&<div className="menu-overlay" lang="ar" dir="rtl"><div className={`menu-card ${view==='shop'?'shop-card':''}`}>
          {view!=='shop'&&<span className="menu-robot"><Icon name="robot"/></span>}
          <span className="eyebrow">ROBOT CITY</span>
          <h2>{view==='main'?'مدينة الروبوت':view==='shop'?'المتجر':view==='over'?'انتهت المغامرة':view==='complete'?'أحسنت! اكتمل المستوى':help?'كيف تلعب؟':'إيقاف مؤقت'}</h2>
          {view==='main'&&<><p>استعد للمستوى {progress.level}<br/>اجمع كل نوى الطاقة وواجه الطائرات.</p><button className="resume-button" disabled={!loaded} {...tapAction(start)}>ابدأ</button><button className="help-button" disabled={!loaded} {...tapAction(()=>show('shop'))}>المتجر</button></>}
          {view==='pause'&&<><p>{help?'حرّك الروبوت بالعصا اليسرى. اسحب يمين الشاشة لتدوير الكاميرا. استخدم قفز وليزر. كل طائرة تمنحك 10 عملات، وجمع كل النوى يكمل المستوى. الأسهم أو WASD للحركة، والمسافة للقفز وL لليزر.':'خذ نفسًا، أيها المستكشف.'}</p><button className="resume-button" {...tapAction(()=>show('play'))}>متابعة المغامرة</button><button className="help-button" {...tapAction(()=>setHelp(!help))}>{help?'العودة':'طريقة اللعب'}</button><button className="help-button" {...tapAction(()=>show('main'))}>القائمة الرئيسية</button></>}
          {view==='over'&&<><p>عملاتك المحفوظة: {progress.coins}</p><button className="resume-button" {...tapAction(start)}>حاول مرة أخرى</button><button className="help-button" {...tapAction(()=>show('main'))}>القائمة الرئيسية</button></>}
          {view==='complete'&&<><p>جمعت كل النوى في المستوى {stats.level}!<br/>المستوى التالي يحتوي على طائرات أكثر وأسرع.</p><button className="resume-button" {...tapAction(nextLevel)}>المستوى التالي</button><button className="help-button" {...tapAction(()=>{persist({...progressRef.current,level:stats.level+1});show('main');})}>القائمة الرئيسية</button></>}
          {view==='shop'&&<><p className="shop-balance">عملاتك: <strong data-testid="shop-coins">{progress.coins}</strong></p><h3>ألوان الروبوت</h3><div className="skin-grid">{colors.map(c=><button key={c.id} className="skin-item" aria-label={`${progress.skin===c.id?'مجهّز':progress.skins.includes(c.id)?'اختيار':'شراء'} ${c.name}`} disabled={progress.skin===c.id||(!progress.skins.includes(c.id)&&progress.coins<c.price)} {...tapAction(()=>purchase(c.id))}><span style={{background:c.color}}/><strong>{c.name}</strong><small>{progress.skin===c.id?'مجهّز':progress.skins.includes(c.id)?'اختيار':`${c.price} عملة`}</small></button>)}</div><h3>الترقيات</h3><div className="upgrade-list">{upgrades.map(u=><div key={u.id}><div><strong>{u.name} · {progress[u.id]} / 5</strong><small>{u.description}</small></div><button aria-label={`ترقية ${u.name}`} disabled={progress[u.id]>=5||progress.coins<upgradePrice(progress,u.id)} {...tapAction(()=>purchase(u.id))}>{progress[u.id]>=5?'مكتمل':`${upgradePrice(progress,u.id)} ◉`}</button></div>)}</div><button className="help-button" {...tapAction(()=>show('main'))}>العودة</button></>}
          <small className="save-status" role="status">{saveNote}</small>
        </div></div>}

      </div>
      <aside className="guide-side"><span className="vertical-label">EXPLORE · JUMP · DISCOVER</span><div className="guide-card"><span className="eyebrow">رفيق المغامرة</span><h2 dir="ltr">R–01</h2><p>فضوليّ، شجاع،<br/>ومستعد للانطلاق.</p><div className="robot-spec"><span>الطاقة</span><span className="energy-bars">▮▮▮▮▮</span></div><div className="robot-spec"><span>الحالة</span><span className="ready-text">جاهز</span></div></div><div className="desktop-hint"><span>للعب على الكمبيوتر</span><div dir="ltr"><kbd>W</kbd><div><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div></div><p>المسافة للقفز · L لليزر</p></div></aside>
    </section><footer className="site-footer"><span dir="ltr">ROBOT CITY — A LITTLE WORLD OF POSSIBILITIES</span><span>صُنع لروح الاستكشاف <span className="brand-dot">✦</span></span></footer>
  </main>;
}
