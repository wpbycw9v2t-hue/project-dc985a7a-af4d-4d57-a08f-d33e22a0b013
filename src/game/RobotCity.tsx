import { useEffect, useRef, useState } from 'react';
import { createGame, type Controls } from './scene';
function Icon({ name }: { name: 'pause'|'jump'|'laser'|'arrow'|'robot' }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{name==='pause'?<><path d="M8 6v12M16 6v12"/></>:name==='jump'?<><path d="m7 10 5-5 5 5M12 5v12M6 20h12"/></>:name==='laser'?<><path d="m14 3-8 11h6l-2 7 9-12h-6z"/></>:name==='arrow'?<><path d="M5 12h14m-5-5 5 5-5 5"/></>:<><rect x="4" y="6" width="16" height="13" rx="4"/><path d="M12 3v3M2 11v4m20-4v4M8 12h1m6 0h1M9 16h6"/></>}</svg>;
}
export default function RobotCity() {
  const host=useRef<HTMLDivElement>(null),knob=useRef<HTMLSpanElement>(null);
  const controls=useRef<Controls>({x:0,y:0,jump:false,laser:false,playing:true});
  const [menu,setMenu]=useState(false),[help,setHelp]=useState(false);
  const pointer=useRef<number|null>(null);const lastTouch=useRef(new WeakMap<HTMLElement,number>());
  useEffect(()=>{if(!host.current)return;return createGame(host.current,controls.current);},[]);
  function pause(value:boolean){controls.current.playing=!value;controls.current.x=0;controls.current.y=0;pointer.current=null;if(knob.current)knob.current.style.transform='translate(0px, 0px)';setMenu(value);setHelp(false);}
  function move(e:React.PointerEvent<HTMLDivElement>){if(pointer.current!==e.pointerId)return;const r=e.currentTarget.getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const n=Math.max(1,Math.hypot(x,y)/43);x/=n;y/=n;controls.current.x=x/43;controls.current.y=y/43;if(knob.current)knob.current.style.transform=`translate(${x}px, ${y}px)`;}
  function release(e:React.PointerEvent<HTMLDivElement>){if(pointer.current!==e.pointerId)return;pointer.current=null;controls.current.x=0;controls.current.y=0;if(knob.current)knob.current.style.transform='translate(0px, 0px)';}
  function action(type:'jump'|'laser'){controls.current[type]=true;}
  function tapAction(fn:()=>void){return {onTouchStart:(e:React.TouchEvent<HTMLButtonElement>)=>{lastTouch.current.set(e.currentTarget,Date.now());fn();},onClick:(e:React.MouseEvent<HTMLButtonElement>)=>{if(Date.now()-(lastTouch.current.get(e.currentTarget)??0)>700)fn();}};}
  function buttonAction(type:'jump'|'laser'){return tapAction(()=>action(type));}
  return <main className="city-page" lang="ar" dir="rtl">
    <header className="site-header"><div className="wordmark"><span className="brand-symbol"><Icon name="robot"/></span><div><strong dir="ltr">ROBOT CITY<span className="brand-dot">.</span></strong><small>مدينة صغيرة. مغامرة كبيرة.</small></div></div><span className="edition"><i/> جاهز للاستكشاف <b>01 / EXPLORER</b></span></header>
    <section className="game-layout">
      <aside className="story-side"><span className="eyebrow">عالم جديد ينتظرك</span><h1>المدينة لك.<br/><em>انطلق بطريقتك.</em></h1><p>قابل رفيقك الآلي، تجوّل بين الشوارع الملوّنة، واكتشف ما وراء كل زاوية.</p><div className="side-line"/><div className="side-note"><span>01</span><div><strong>حيّ البداية</strong><p>أول خطوة في مغامرتك</p></div></div><div className="mini-tags"><span>عالم ثلاثي الأبعاد</span><span>مصمّم للهاتف</span></div></aside>
      <div className="game-frame">
        <div ref={host} className="scene-host" data-testid="scene" aria-label="مدينة الروبوت ثلاثية الأبعاد"/>
        {!menu&&<div className="game-overlay">
          <div className="hud-top"><div className="district-pill"><span className="location-dot"/><div><small>استكشاف حر</small><strong>حيّ البداية</strong></div></div><button className="pause-button" aria-label="إيقاف مؤقت" {...tapAction(()=>pause(true))}><Icon name="pause"/></button></div>
          <div className="mission-banner"><span className="mission-icon">✦</span><div><strong>مرحبًا بك في المدينة!</strong><p>حرّك عصا التحكم وابدأ الاستكشاف</p></div><span className="mission-count">01</span></div>
          <div className="controls-area" dir="ltr"><div className="joystick-wrap"><div className="joystick" role="application" aria-label="عصا الحركة" data-testid="joystick" onPointerDown={e=>{pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);move(e);}} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}><span className="stick-cross">＋</span><span ref={knob} className="stick-knob"><span/></span></div><span className="control-caption" dir="rtl">تحرّك بحرية</span></div><div className="action-buttons"><button className="jump-button" aria-label="قفز" {...buttonAction('jump')}><Icon name="jump"/><span>قفز</span></button><button className="laser-button" aria-label="ليزر" {...buttonAction('laser')}><Icon name="laser"/><span>ليزر</span></button></div></div>
          <div className="bottom-status"><span><i/> R-01 متصل</span><span>المدينة بانتظارك</span></div>
        </div>}
        {menu&&<div className="menu-overlay" lang="ar" dir="rtl"><div className="menu-card"><span className="menu-robot"><Icon name="robot"/></span><span className="eyebrow">ROBOT CITY</span><h2>{help?'كيف تلعب؟':'خذ نفسًا، أيها المستكشف'}</h2><p>{help?'العصا اليسرى تحرّك الروبوت. استخدم قفز وليزر على اليمين. على الكمبيوتر: الأسهم أو WASD، والمسافة للقفز، وL لليزر.':'مغامرتك تنتظرك في الشارع التالي.'}</p><button className="resume-button" {...tapAction(()=>pause(false))}>متابعة المغامرة <Icon name="arrow"/></button><button className="help-button" {...tapAction(()=>setHelp(value=>!value))}>{help?'العودة':'طريقة اللعب'}</button></div></div>}
      </div>
      <aside className="guide-side"><span className="vertical-label">EXPLORE · JUMP · DISCOVER</span><div className="guide-card"><span className="eyebrow">رفيق المغامرة</span><h2 dir="ltr">R–01</h2><p>فضوليّ، شجاع،<br/>ومستعد للانطلاق.</p><div className="robot-spec"><span>الطاقة</span><span className="energy-bars">▮▮▮▮▮</span></div><div className="robot-spec"><span>الحالة</span><span className="ready-text">جاهز</span></div></div><div className="desktop-hint"><span>للعب على الكمبيوتر</span><div dir="ltr"><kbd>W</kbd><div><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div></div><p>المسافة للقفز · L لليزر</p></div></aside>
    </section><footer className="site-footer"><span dir="ltr">ROBOT CITY — A LITTLE WORLD OF POSSIBILITIES</span><span>صُنع لروح الاستكشاف <span className="brand-dot">✦</span></span></footer>
  </main>;
}
