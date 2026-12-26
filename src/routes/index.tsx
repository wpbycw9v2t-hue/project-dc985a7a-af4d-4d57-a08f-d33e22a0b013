import { createFileRoute } from '@tanstack/react-router';
import { lazy, Suspense } from 'react';
const RobotCity=lazy(()=>import('../game/RobotCity'));
export const Route=createFileRoute('/')({
  ssr:false,
  head:()=>({meta:[{title:'Robot City | مدينة الروبوت'},{name:'description',content:'استكشف مدينة ملوّنة مع رفيقك الآلي. لعبة ثلاثية الأبعاد مصمّمة للهاتف.'},{property:'og:title',content:'Robot City | مدينة الروبوت'},{property:'og:description',content:'مدينة صغيرة. مغامرة كبيرة. انطلق مع رفيقك الآلي.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component:()=> <Suspense fallback={<div className="game-loading" dir="rtl">جارٍ تجهيز المدينة…</div>}><RobotCity/></Suspense>,
});
