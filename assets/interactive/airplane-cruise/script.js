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

  const L=val("lift"),W=val("weight"),T=val("thrust"),D=val("drag");
  const fx=T-D,fy=L-W,net=Math.hypot(fx,fy);
  const scale=.53,x=220,y=129;
  const label=(s,v,u,w,c)=>txt(u,w,s+(v?"":" = 0"),c);
  const lineDashes='stroke-dasharray="6 5" stroke-linecap="round"';
  draw(line(85,y,355,y,gray,'stroke-dasharray="3 5"')+line(x,24,x,233,gray,'stroke-dasharray="3 5"')+
    '<path d="M173 127h25l15-15h13l-7 15h45q14 1 16 5l-16 2h-41l-10 10h-11l4-10h-33z" fill="#dcebe7" stroke="#28475a" stroke-width="2"/>'+
    arrow(x,y,x,y-scale*L,blue)+label("升力",L,x+35,32,blue)+
    arrow(x,y,x,y+scale*W,red)+label("重力",W,x+35,235,red)+
    arrow(x,y,x+scale*T,y,green)+label("推力",T,361,115,green)+
    arrow(x,y,x-scale*D,y,red)+label("阻力",D,78,115,red)+
    (net?line(x,y,x+fx*scale,y-fy*scale,ink,lineDashes)+dot(x+fx*scale,y-fy*scale,4,ink):"")+
    dot(x,y,3,ink)+txt(220,254,net?"深色虚线和圆点：从飞机中心指向合力方向":"合力为零：不画合力矢量"));
  set("fx",(fx>0?"+":"")+fx+" kN");set("fy",(fy>0?"+":"")+fy+" kN");set("net",fixed(net)+" kN");
  const dx=fx>0?"向前":fx<0?"向后":"",dy=fy>0?"向上":fy<0?"向下":"";
  set("note",!net?"两个方向都平衡。若飞机原本向前匀速飞行，仍会保持原速度，而不是停在空中。":
   "净力使速度产生"+dx+dy+"的变化。"+(fx<0?"若飞机原来向前飞，向后的合力会先使它减速。":"这只是这一瞬间的平动趋势，不表示飞机会立即改变航向或高度。"));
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

const presets = {
  balanced: [100, 100, 50, 50],
  thrust: [100, 100, 80, 50],
  lift: [70, 100, 50, 50]
};
Object.entries(presets).forEach(([key, values]) => el("preset-"+key).addEventListener("click", () => {
  ["lift","weight","thrust","drag"].forEach((id, index) => {el(id).value = values[index];});
  update();
}));
