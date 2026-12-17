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

  const x=val("hole"), r=val("radius"), hole=Math.PI*r*r, area=9600-hole, C=(9600*60-hole*x)/area;
  draw('<rect x="70" y="24" width="300" height="200" fill="#d6eae6" stroke="#2c7469" stroke-width="2"/>'+
    (r?'<circle cx="'+(70+2.5*x)+'" cy="124" r="'+2.5*r+'" fill="white" stroke="#54748a" stroke-width="2"/>':"")+
    line(70,124,370,124,gray,'stroke-dasharray="5 5"')+line(220,24,220,224,gray,'stroke-dasharray="5 5"')+
    (r?dot(70+2.5*x,124,4,blue):"")+dot(70+2.5*C,124,5,red)+
    txt(220,250,"120 mm")+txt(220,55,"红点：剩余部分形心",red)+txt(220,208,r?"蓝点：孔心":"未开孔",blue));
  set("area",fixed(area)+" mm²");set("xc",fixed(C)+" mm");set("shift",fixed(C-60)+" mm");
  set("note",!r?"没有开孔，形心在矩形中心。":x===60?"左右对称，形心和孔心重合。形心可以位于孔内。":
    "挖去"+(x>60?"右侧":"左侧")+"的面积，形心向"+(x>60?"左":"右")+"移。上下仍对称，纵坐标始终为 40 mm。");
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
