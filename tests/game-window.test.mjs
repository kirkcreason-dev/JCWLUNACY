import test from 'node:test';
import assert from 'node:assert/strict';
import {installGameWindow} from '../game-window.js';
test('host follows visible viewport and restores the original scroll and styles on close',()=>{
 const win=new EventTarget(),viewport=new EventTarget(),vars={};let observer,active=false,queued=[];
 const body={style:{position:'',top:'',left:'',width:''}},root={style:{overflow:'',scrollBehavior:'smooth'}},doc=new EventTarget();Object.assign(doc,{body,documentElement:root});
 const overlay={classList:{contains:()=>active,toggle:(_,v)=>overlay.rail=v},style:{setProperty:(k,v)=>vars[k]=v},querySelector:()=>null};
 Object.assign(win,{document:doc,visualViewport:viewport,innerWidth:430,innerHeight:932,scrollX:0,scrollY:760,MutationObserver:class{constructor(fn){observer=fn}observe(){}},requestAnimationFrame:fn=>{queued.push(fn);return queued.length;},cancelAnimationFrame:()=>{queued=[];},scrollTo:(x,y)=>{win.scrollX=x;win.scrollY=y;}});
 Object.assign(viewport,{width:430,height:732,offsetTop:35,offsetLeft:0});
 installGameWindow(overlay,win);active=true;observer();
 assert.equal(body.style.position,'fixed');assert.equal(body.style.top,'-760px');assert.equal(vars['--game-height'],'732px');assert.equal(vars['--game-top'],'35px');
 Object.assign(viewport,{width:932,height:330,offsetTop:0});viewport.dispatchEvent(new Event('resize'));queued.splice(0).forEach(fn=>fn());
 assert.equal(overlay.rail,true);assert.equal(vars['--game-width'],'932px');assert.equal(vars['--game-height'],'330px');
 active=false;observer();assert.equal(win.scrollY,760);assert.equal(body.style.position,'');assert.equal(root.style.overflow,'');assert.equal(root.style.scrollBehavior,'smooth');
 win.scrollY=940;active=true;observer();assert.equal(body.style.top,'-940px');active=false;observer();assert.equal(win.scrollY,940);
});
