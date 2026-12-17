"use strict";
const el = id => document.getElementById(id);
const val = id => Number(el(id).value);
const set = (id, text) => {el(id).textContent = text;};
const fixed = x => (Math.abs(x) < .005 ? 0 : x).toFixed(2);
const blue="#16679a", red="#b0472e", green="#00776e", ink="#28475a", gray="#89a6af";
const tipDefs=[red,blue,green].map(c =>
  '<marker id="m'+c.slice(1)+'" viewBox="0 0 8 8" refX="7.4" refY="4" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0,0L8,4L0,8Z" fill="'+c+'"/></marker>').join("");
const path=(coords,c=ink,w=3,attr="")=>'<path d="'+coords+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+attr+'/>';
const line=(x,y,u,v,c=ink,attr="")=>path('M'+x+','+y+' L'+u+','+v,c,2.6,attr);
const arrow=(x,y,u,v,c=red)=>Math.hypot(u-x,v-y)<1?"":line(x,y,u,v,c,'marker-end="url(#m'+c.slice(1)+')"');
const dot=(x,y,r=5,c=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const txt=(x,y,s,c=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle">'+s+'</text>';
const draw=html=>{el("fig").innerHTML="<defs>"+tipDefs+"</defs>"+html;};
function update(){
  document.querySelectorAll("input").forEach(input => {
    set(input.id+"Val",input.value+input.dataset.unit);
    input.setAttribute("aria-valuetext",input.value+input.dataset.unit);
  });

  const a=val("alpha"), r=a*Math.PI/180, t=val("pull"), mu=val("mu");
  const N=100*Math.cos(r), F=100*Math.sin(r)-t, lim=N*mu;
  const ok=Math.abs(F)<=lim+1e-7, sign=Math.sign(F), eq=Math.abs(Math.abs(F)-lim)<1e-7;
  const friction=ok&&Math.abs(F)>1e-7?arrow(220,150,220+sign*(20+Math.abs(F)*.7),150,blue):"";
  draw('<g transform="rotate('+(-a)+' 220 120)">'+line(94,154,346,154,ink)+
    '<rect x="179" y="86" width="82" height="64" fill="#e2eff3" stroke="#34536a" stroke-width="2"/>'+
    arrow(220,120,220,120-.95*N,green)+
    (t?arrow(220,120,220+Math.max(7,t*.95),120,red):"")+friction+'</g>'+
    arrow(220,120,220,215,ink)+dot(220,120,4)+txt(220,243,"重力 100 N")+
    txt(72,36,"绿色：支持力",green)+txt(72,64,"红色：拉力",red));
  set("normal",fixed(N)+" N");set("need",fixed(Math.abs(F))+" N");set("limit",fixed(lim)+" N");
  set("note",!ok?"静止不可能，物块将"+(F>0?"下滑":"上滑")+"。所需值超过上限，不再画静摩擦力。":
    Math.abs(F)<1e-7?"拉力刚好平衡重力沿斜面的分量，不需要摩擦力。":
    (eq?"处于临界平衡。":"能静止。")+"蓝色静摩擦力沿斜面向"+(F>0?"上":"下")+"。图中箭头主要表示方向。");
}
document.querySelectorAll("input").forEach(input=>input.addEventListener("input",update));
el("reset").addEventListener("click",()=>{
  document.querySelectorAll("input").forEach(input=>{input.value=input.defaultValue;});
  update();
});
function resize(){
  if(window.parent!==window) window.parent.postMessage({type:"course-interactive-height", height:document.querySelector("main").getBoundingClientRect().height+2},"*");
}
window.addEventListener("message",e=>{if(e.source===window.parent && e.data?.type==="course-interactive-measure")resize();});
update();
new ResizeObserver(resize).observe(document.querySelector("main"));
