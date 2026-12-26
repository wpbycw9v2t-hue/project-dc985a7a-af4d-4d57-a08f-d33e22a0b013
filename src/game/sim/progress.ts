export type Progress = {coins:number;level:number;skin:string;skins:string[];health:number;speed:number;laser:number};
export const freshProgress=():Progress=>({coins:0,level:1,skin:'blue',skins:['blue'],health:0,speed:0,laser:0});
export const colors=[{id:'blue',name:'أزرق',color:'#276fc4',price:0},{id:'red',name:'أحمر',color:'#bd454a',price:30},{id:'purple',name:'بنفسجي',color:'#8052be',price:40},{id:'teal',name:'فيروزي',color:'#268f95',price:50}];
export type Upgrade='health'|'speed'|'laser';
export const upgrades:{id:Upgrade;name:string;description:string}[]=[{id:'health',name:'الصحة',description:'+20 صحة لكل ترقية'},{id:'speed',name:'السرعة',description:'+15٪ سرعة لكل ترقية'},{id:'laser',name:'الليزر',description:'إطلاق أسرع ومدى أطول'}];
export function upgradePrice(p:Progress,id:Upgrade){return 30+p[id]*20;}
export function buy(p:Progress,id:string):Progress|null {
 const color=colors.find(c=>c.id===id);
 if(color){if(p.skins.includes(id))return {...p,skin:id};if(p.coins<color.price)return null;return {...p,coins:p.coins-color.price,skin:id,skins:[...p.skins,id]};}
 if(id==='health'||id==='speed'||id==='laser'){const price=upgradePrice(p,id);if(p[id]>=5||p.coins<price)return null;return {...p,coins:p.coins-price,[id]:p[id]+1};}return null;
}
export function levelConfig(level:number){return {drones:Math.min(20,3+level),speed:2.2+level*0.35,cruiseHeight:10,cores:10};}
