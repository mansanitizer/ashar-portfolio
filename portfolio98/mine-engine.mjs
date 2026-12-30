export const LEVELS=Object.freeze({beginner:{size:9,mines:10},intermediate:{size:12,mines:24},large:{size:16,mines:40}});
export class MineGame {
  constructor(level='beginner',random=Math.random){this.random=random;this.reset(level)}
  reset(level){this.level=Object.hasOwn(LEVELS,level)?level:'beginner'; const {size,mines}=LEVELS[this.level];this.size=size;this.mines=mines;this.state='ready';this.started=null;this.ended=null;this.cells=Array.from({length:size*size},()=>({mine:false,open:false,flag:false,count:0}));return this}
  get flags(){return this.cells.reduce((n,c)=>n+Number(c.flag),0)}
  neighbors(i){const y=Math.floor(i/this.size),x=i%this.size,out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=x+dx,yy=y+dy;if(xx>=0&&xx<this.size&&yy>=0&&yy<this.size)out.push(yy*this.size+xx)}return out}
  place(i,now){const safe=new Set([i,...this.neighbors(i)]), pool=this.cells.map((_,n)=>n).filter(n=>!safe.has(n));for(let k=pool.length-1;k>0;k--){const j=Math.floor(this.random()*(k+1));[pool[j],pool[k]]=[pool[k],pool[j]]}for(let j=0;j<this.mines;j++)this.cells[pool[j]].mine=true;for(let j=0;j<this.cells.length;j++)this.cells[j].count=this.neighbors(j).filter(n=>this.cells[n].mine).length;this.state='playing';this.started=now}
  elapsed(now=Date.now()){return this.started===null?0:Math.max(0,Math.floor(((this.ended??now)-this.started)/1000))}
  flag(i){const c=this.cells[i];if(!c||c.open||this.state==='won'||this.state==='lost')return false;if(!c.flag&&this.flags>=this.mines)return false;c.flag=!c.flag;return true}
  reveal(i,now=Date.now()){const c=this.cells[i];if(!c||c.open||c.flag||this.state==='won'||this.state==='lost')return false;if(this.state==='ready')this.place(i,now);if(c.mine){c.open=true;this.state='lost';this.ended=now;return true}
    const queue=[i],visited=new Set();while(queue.length){const j=queue.pop();if(visited.has(j))continue;visited.add(j);const x=this.cells[j];if(x.mine||x.flag||x.open)continue;x.open=true;if(x.count===0)queue.push(...this.neighbors(j))}
    if(this.cells.filter(c=>c.open&&!c.mine).length===this.cells.length-this.mines){this.state='won';this.ended=now;this.cells.forEach(c=>{if(c.mine)c.flag=true})}return true
  }
  label(i){const c=this.cells[i];const at='Row '+(Math.floor(i/this.size)+1)+', column '+(i%this.size+1)+': ';if(this.state==='lost'&&c.mine)return at+'mine';if(this.state==='lost'&&c.flag&&!c.mine)return at+'incorrect flag';if(c.flag)return at+'flagged';if(!c.open)return at+'unrevealed';if(c.mine)return at+'mine';return at+(c.count===0?'clear':c.count+' adjacent mines')}
}
