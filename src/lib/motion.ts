export type MotionPrefs={reduce:boolean;haptic:boolean;sound:boolean};
export const DEFAULT_MOTION:MotionPrefs={reduce:false,haptic:true,sound:false};
const KEY="px:motion";
let current:MotionPrefs={...DEFAULT_MOTION};
const listeners=new Set<(p:MotionPrefs)=>void>();
export function getMotion():MotionPrefs{return{...current}}
export function loadMotion():MotionPrefs{try{const r=localStorage.getItem(KEY);if(r)current={...DEFAULT_MOTION,...JSON.parse(r)}}catch{}return{...current}}
export function setMotion(patch:Partial<MotionPrefs>):MotionPrefs{current={...current,...patch};try{localStorage.setItem(KEY,JSON.stringify(current))}catch{};listeners.forEach(l=>l({...current}));return{...current}}
export function subscribeMotion(l:(p:MotionPrefs)=>void):()=>void{listeners.add(l);return()=>{listeners.delete(l)}}
export function calmNow():boolean{if(typeof window==="undefined")return true;return current.reduce||window.matchMedia("(prefers-reduced-motion:reduce)").matches}
export function buzz(p:number|number[]=8):void{if(!current.haptic||calmNow())return;try{navigator.vibrate?.(p)}catch{}}
let ctx:AudioContext|null=null;
export function blip(freq=660):void{if(!current.sound||typeof window==="undefined")return;try{const C=window.AudioContext||(window as any).webkitAudioContext;if(!C)return;if(!ctx)ctx=new C();if(ctx.state==="suspended")void ctx.resume();const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type="triangle";o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.03,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.15);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.17)}catch{}}
export const haptic=buzz;export const tick=blip;
