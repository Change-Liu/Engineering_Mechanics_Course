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

  const a=val("angle"), f=val("force"), rad=a*Math.PI/180;
  const fy=f*Math.sin(rad), m=.4*fy, x=280+.34*f*Math.cos(rad), y=130-.34*fy;
  draw(path("M56,130H280",gray,11)+dot(56,130,19)+dot(56,130,9,"white")+
    line(280,130,418,130,gray,'stroke-dasharray="4 5"')+
    line(x,y,280,y,gray,'stroke-dasharray="4 5"')+
    arrow(280,130,280,y,green)+arrow(280,130,x,y,red)+dot(280,130,4)+
    txt(56,169,"O")+txt(150,190,"OA = 0.4 m")+txt(306,fy>=0?155:115,"A")+
    txt(x+(x<280?-14:14),y+5,"F",red)+txt(90,42,"↑ 逆时针为正",green));
  set("arm",(.4*Math.abs(Math.sin(rad))).toFixed(3)+" m");
  set("fy",fixed(fy)+" N");set("moment",fixed(m)+" N·m");
  set("note",Math.abs(m)<1e-8?"作用线通过 O，力矩为零。":
    (m>0?"逆时针。":"顺时针。")+(Math.abs(a)===90?"力垂直于手柄，力臂等于柄长。":"红色箭头为施力，绿色箭头为垂直分量。只有垂直分量对 O 产生力矩。"));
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
