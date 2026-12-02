import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR||'/input',O=e.MAKEFUN_OUTPUT_DIR||'/output';
const E=c=>({e:c}),V=E('#VALUE!'),U=E('#NUM!'),A=E('#N/A'),G=E('#REF!'),D=E('#DIV/0!'),H=E('#NAME?'),J=E('#CIRC!');
const fin=x=>isFinite(x)?x:U;
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt()-64,+s.slice(1)];
function parse(src){
  const ts=[];let m,i=0;TOK.lastIndex=0;
  while(m=TOK.exec(src))ts.push(m);
  const op=v=>ts[i]?.[5]===v;
  const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a;};
  const prim=()=>{
    const t=ts[i++];
    if(t[1])return['l',+t[1]];
    if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
    if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',[p[0],p[1],q[0],q[1]],p===q];}
    if(t[4]){const w=t[4],a=[];if(!op('('))return['l',w=='TRUE'?true:w=='FALSE'?false:H];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a];}
    const e=cmp();i++;return e;
  };
  const un=()=>(op('-')||op('+')?['b',ts[i++][5],['l',0],un()]:prim());
  const pc=()=>{let a=un();for(;op('%');i++)a=['b','/',a,['l',100]];return a;};
  const cmp=bin(bin(bin(bin(bin(pc,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
  return cmp();
}
const D0=Date.UTC(1899,11,30);
const NRE=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
let M;
const toN=v=>typeof v=='number'?v:v===null?0:v?.e?v:typeof v=='boolean'?+v:(M=NRE.exec(v))?M[2]?+M[1]/100:+M[1]:V;
const toT=v=>typeof v=='string'?v:v===null?'':v?.e?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):+v.toPrecision(15)+'';
const toB=v=>typeof v=='boolean'?v:v?.e?v:v===null?false:typeof v=='number'?v!==0:/^true$/i.test(v)?true:/^false$/i.test(v)?false:V;
const kk=v=>typeof v=='number'?[0,v]:typeof v=='string'?[1,v.toLowerCase()]:[2,+v];
const odr=(a,b)=>{
  if(a===null||b===null){if(a===b)return 0;const z=[0,'',false];if(a===null)a=z[kk(b)[0]];else b=z[kk(a)[0]];}
  const x=kk(a),y=kk(b);
  return x[0]-y[0]||(x[1]<y[1]?-1:+(x[1]>y[1]));
};
const rc=n=>n[0]=='g'?n[1]:null;
const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
function wb(text){
  const C=[],ord=[];
  for(const line of text.split('\n').filter(Boolean)){
    const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
    if(s[0]=='='){x.a=parse(s.slice(1));ord.push([ref,c,r]);}
    else x.v=s[0]=="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);
    C[r*32+c]=x;
  }
  const K=[];
  const get=(c,r)=>{
    const x=C[r*32+c];
    if(!x)return null;
    if(!x.a)return x.v;
    if(x.c)return J;
    if(x.v!==undefined)return x.v;
    if(x.b){K.slice(K.indexOf(x)).forEach(y=>y.c=1);return J;}
    x.b=1;K.push(x);if((x.v=ev(x.a))===null)x.v=0;K.pop();
    return x.c?J:x.v;
  };
  const co=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
  const nums=a=>{const o=[];for(const n of a){const q=rc(n);if(q){for(const v of co(q)){if(v?.e)return v;if(typeof v=='number')o.push(v);}}else if((M=toN(ev(n)))?.e)return M;else o.push(M);}return o;};
  const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||x?.e||v?.e||typeof x!==typeof v)continue;const o=odr(x,v);if(!t){if(!o)return k;}else if(t>0?o<=0:o>=0)f=k;else break;}return f;};
  const Z=x=>(M=toN(ev(x)))?.e?M:Math.trunc(M);
  const ag=f=>a=>(M=nums(a))?.e?M:f(M);
  const sm=x=>x.reduce((s,y)=>s+y,0);
  const side=(a,l)=>{if(!cnt(a,1,2))return V;const t=toT(ev(a[0]));if(t?.e)return t;const n=a.length==2?Z(a[1]):1;if(n?.e)return n;if(n<0)return V;return l?t.slice(0,n):n==0?'':t.slice(-n);};
  const part=(a,k)=>{if(!cnt(a,1,1))return V;const n=(M=toN(ev(a[0])))|0;if(M?.e)return M;if(n<61||n>2958465)return U;const d=new Date(D0+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
  const lk=(a,t,w)=>{const v=ev(a[0]);if(v?.e)return v;if(v===null)return A;const q=rc(a[1]);if(!q)return V;const k=look(v,co([q[0],q[1],q[0]+w,q[3]]),t);return k<0?A:k;};
  const F={
    SUM:ag(x=>fin(sm(x))),
    AVERAGE:ag(x=>x.length?fin(sm(x)/x.length):D),
    MIN:ag(x=>x.length?Math.min(...x):0),
    MAX:ag(x=>x.length?Math.max(...x):0),
    COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of co(q))if(typeof v=='number')n++;continue;}if(typeof(M=ev(x))=='number')n++;else if(typeof M=='boolean'||(typeof M=='string'&&toN(M)!=V))n++;}return n;},
    IF:a=>cnt(a,2,3)?((M=toB(ev(a[0])))?.e?M:M?ev(a[1]):a[2]?ev(a[2]):false):V,
    VLOOKUP:a=>{if(!cnt(a,3,4))return V;const col=Z(a[2]);if(col?.e)return col;const ap=a.length==4?toB(ev(a[3])):true;if(ap?.e)return ap;const q=rc(a[1]);if(!q)return V;if(col<1)return V;if(col>q[2]-q[0]+1)return G;const k=lk(a,ap?1:0,0);return k?.e?k:get(q[0]+col-1,q[1]+k);},
    INDEX:a=>{if(!cnt(a,2,3))return V;const q=rc(a[0]);if(!q)return V;let row=Z(a[1]);if(row?.e)return row;let col=1;if(a.length==3){col=Z(a[2]);if(col?.e)return col;}else if(q[1]==q[3]&&q[2]>q[0])col=row,row=1;if(row<1||col<1)return V;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return G;return get(q[0]+col-1,q[1]+row-1);},
    MATCH:a=>{if(!cnt(a,2,3))return V;const t=a.length==3?Z(a[2]):1;if(t?.e)return t;const q=rc(a[1]);if(!q)return V;if(q[1]!=q[3]&&q[0]!=q[2])return A;const k=lk(a,Math.sign(t),q[2]-q[0]);return k?.e?k:k+1;},
    CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?co(q):[ev(x)]){if((M=toT(v))?.e)return M;s+=M;}}return s;},
    LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
    LEN:a=>cnt(a,1,1)?((M=toT(ev(a[0])))?.e?M:M.length):V,
    DATE:a=>{if(!cnt(a,3,3))return V;const p=[];for(const x of a){if((M=Z(x))?.e)return M;p.push(M);}if(p[0]<1900||p[0]>9999)return U;const s=(Date.UTC(p[0],p[1]-1,p[2])-D0)/864e5;return s<61||s>2958465?U:s;},
    YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)
  };
  function ev(n){
    const k=n[0];
    if(k!='b')return k=='l'?n[1]:k=='g'?(n[2]?get(n[1][0],n[1][1]):V):(F[n[1]]||(()=>H))(n[2]);
    const a=ev(n[2]),b=ev(n[3]),op=n[1];
    if(op=='&'){const s=toT(a);return s?.e?s:(M=toT(b))?.e?M:s+M;}
    if('=<>'.includes(op[0])&&op.length<3){
      if(a?.e)return a;if(b?.e)return b;
      const o=odr(a,b);
      return[o==0,o!=0,o<0,o>0,o<=0,o>=0][['=','<>','<','>','<=','>='].indexOf(op)];
    }
    const x=toN(a);if(x?.e)return x;
    const y=toN(b);if(y?.e)return y;
    if(op=='+')return fin(x+y);
    if(op=='-')return fin(x-y);
    if(op=='*')return fin(x*y);
    if(op=='/')return y==0?D:fin(x/y);
    if(x==0)return y==0?U:y<0?D:0;
    return Number.isNaN(M=Math.pow(x,y))?U:fin(M);
  }
  const fmt=v=>v?.e?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):''+v;
  return ord.map(([f,c,r])=>f+'\t'+fmt(get(c,r))+'\n').join('');
}
readdirSync(I).map(id=>{mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',wb(readFileSync(I+'/'+id+'/workbook.txt','utf8')));});
