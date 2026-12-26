import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { freshProgress, type Progress } from '../game/sim/progress';
const schema=z.object({coins:z.number().int().min(0).max(10000000),level:z.number().int().min(1).max(10000),skin:z.enum(['blue','red','purple','teal']),skins:z.array(z.enum(['blue','red','purple','teal'])).min(1).max(4),health:z.number().int().min(0).max(5),speed:z.number().int().min(0).max(5),laser:z.number().int().min(0).max(5)});
export const loadProgress=createServerFn({method:'POST'}).handler(async()=>{
 const {progressSession}=await import('./game-progress.server');const {db,hash}=await progressSession();
 const {data,error}=await db.from('game_progress').select('progress').eq('session_hash',hash).maybeSingle();if(error)throw new Error('Unable to load saved game');
 return schema.parse(data?.progress??freshProgress()) as Progress;
});
export const saveProgress=createServerFn({method:'POST'}).inputValidator((data:unknown)=>schema.parse(data)).handler(async({data})=>{
 const {progressSession}=await import('./game-progress.server');const {db,hash}=await progressSession();
 const {error}=await db.from('game_progress').upsert({session_hash:hash,progress:data});if(error)throw new Error('Unable to save game');return {saved:true};
});
