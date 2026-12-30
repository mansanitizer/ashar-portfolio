import assert from 'node:assert/strict';
import {MineGame,LEVELS} from './mine-engine.mjs';
let rnd=1;const random=()=>{rnd=(rnd*16807)%2147483647;return (rnd-1)/2147483646};
for(const level of Object.keys(LEVELS))for(let k=0;k<20;k++){
 const g=new MineGame(level,random),first=Math.floor(random()*g.cells.length),flag=first===0?1:0;
 assert(g.flag(flag));assert.equal(g.flags,1);assert(!g.reveal(flag,1000));assert(g.flag(flag));assert(g.reveal(first,1000));
 assert.equal(g.cells.filter(c=>c.mine).length,g.mines);assert(!g.cells[first].mine);assert(g.neighbors(first).every(j=>!g.cells[j].mine));assert(g.cells[first].open);assert.equal(g.cells[first].count,0);
 for(let i=0;i<g.cells.length;i++)assert.equal(g.cells[i].count,g.neighbors(i).filter(j=>g.cells[j].mine).length);
 const mine=g.cells.findIndex(c=>c.mine);assert(g.flag(mine));assert(!g.reveal(mine,2000));assert(g.flag(mine));
 for(let i=0;i<g.cells.length;i++){if(!g.cells[i].mine)g.reveal(i,5000)}
 assert.equal(g.state,'won');assert.equal(g.elapsed(),4);assert.equal(g.flags,g.mines);assert(!g.reveal(mine));
 g.reset(level);assert.equal(g.flags,0);assert.equal(g.elapsed(),0);g.reveal(first,1000);const bomb=g.cells.findIndex(c=>c.mine);assert(g.reveal(bomb,2400));assert.equal(g.state,'lost');assert.equal(g.elapsed(),1);assert(!g.flag(bomb));assert.match(g.label(bomb),/mine$/)
}
console.log('60 deterministic board seeds, safe start, flag logic, neighbor counts, wins, losses, timers and reset passed')
