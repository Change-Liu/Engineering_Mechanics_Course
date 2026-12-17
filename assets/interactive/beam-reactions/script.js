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

  const a=val("a"), p=val("p"), B=p*a/6, A=p-B, x=55+55*a;
  draw(path("M55,122H385",ink,8)+path("M41,145L55,126L69,145Z M371,145L385,126L399,145Z",gray,2)+
    dot(379,150,4,gray)+dot(391,150,4,gray)+line(34,155,76,155,gray)+line(364,155,406,155,gray)+
    arrow(x,111-4*p,x,116,red)+txt(x,103-4*p,"P",red)+
    (A?arrow(55,166+4*A,55,162,green):"")+(B?arrow(385,166+4*B,385,162,green):"")+
    txt(23,128,"A")+txt(417,128,"B")+txt(220,164,"跨度 6 m")+
    txt(220,218,"荷载位置 a = "+a.toFixed(1)+" m",blue));
  set("outA",fixed(A)+" kN");set("outB",fixed(B)+" kN");set("sum",fixed(A+B)+" kN");
  set("note",a===3?"荷载居中，两个支点各承担一半。":a===0||a===6?"荷载就在支点上，另一端的反力降为零。":
    "对 A 取矩：Bᵧ × 6 = "+p+" × "+a+"。荷载更靠近 "+(a<3?"A":"B")+"，所以这一端的反力更大。");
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
