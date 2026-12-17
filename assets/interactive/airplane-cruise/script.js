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
const artDefs = [
  '<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#e3f0f8"/><stop offset="1" stop-color="#f8fcff"/></linearGradient>',
  '<linearGradient id="body" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#e9f5fa"/><stop offset="1" stop-color="#a9c6d5"/></linearGradient>',
  '<marker id="net-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10Z" fill="#162e47"/></marker>',
  '<clipPath id="airbox"><rect x="2" y="2" width="436" height="239" rx="14"/></clipPath>'
].join("");
const airliner = '<g aria-hidden="true" class="airliner">' +
  '<path d="M157 133 130 94h10l37 36 M213 134l-37-26 15 1 55 26" fill="#8eb6c9" stroke="#3b738b" stroke-width="1.25"/>' +
  '<path d="M121 139 147 133 172 126 291 124Q314 125 329 134 333 138 322 142L292 147 175 147Q144 145 121 139Z" fill="url(#body)" stroke="#2d6079" stroke-width="1.4"/>' +
  '<path d="M134 142Q164 147 180 146L288 146 322 140 314 143 291 149 177 149Z" fill="#1c7c83"/>' +
  '<path d="M300 128 312 129 318 134 306 134Z" fill="#19445f"/>' +
  Array.from({length:13},(_,i)=>'<rect x="'+(175+8.9*i)+'" y="133" width="4" height="3.5" rx="1.4" fill="#4f7184"/>').join("") +
  '<path d="M224 139 187 166l-15 2 26-28Z" fill="#c5dce6" stroke="#477e91" stroke-width="1.3"/>' +
  '<path d="M216 147h15q7 0 7 6t-7 6h-15q-4-1-4-6t4-6Z" fill="url(#body)" stroke="#2e6780" stroke-width="1.2"/>' +
  '<ellipse cx="232" cy="153" rx="3.3" ry="4.6" fill="#234a64"/></g>';
const airflow = '<g class="airflow" clip-path="url(#airbox)" aria-hidden="true"><g class="streaks" fill="none" stroke="#8bbad0" stroke-width="1.5" stroke-linecap="round"><path d="M51 65h41m217 6h72M42 96h38m282 0h45M34 171h66m273-9h37M58 201h87m151-1h88"/><path d="M110 65h9m272 6h15m-250 130h19m234-1h14"/></g></g>';
const draw=html=>{el("fig").innerHTML="<defs>"+tipDefs+artDefs+"</defs>"+html;};
function update(){
  document.querySelectorAll("input").forEach(input => {
    set(input.id+"Val",input.value+input.dataset.unit);
    input.setAttribute("aria-valuetext",input.value+input.dataset.unit);
  });

  const L=val("lift"),W=val("weight"),T=val("thrust"),D=val("drag");
  const fx=T-D,fy=L-W,net=Math.hypot(fx,fy);
  const scale=.53,x=220,y=129;
  const label=(s,v,u,w,c)=>txt(u,w,s+(v?"":" = 0"),c);
  const netLine = net ? '<g class="net-vector">'+
    path('M'+x+','+y+' L'+(x+fx*scale)+','+(y-fy*scale),'#fff',7,'stroke-linecap="round"')+
    path('M'+x+','+y+' L'+(x+fx*scale)+','+(y-fy*scale),'#162e47',3.2,'stroke-dasharray="5 4" marker-end="url(#net-tip)"')+
    '</g>' : '';
  draw('<rect x="2" y="2" width="436" height="239" rx="14" fill="url(#sky)" stroke="#c6dee9"/>'+airflow+
    line(61,y,385,y,gray,'stroke-dasharray="2 6" opacity=".8"')+line(x,19,x,229,gray,'stroke-dasharray="2 6" opacity=".8"')+
    airliner+
    arrow(x,y,x,y-scale*L,blue)+label("升力",L,x+37,28,blue)+
    arrow(x,y,x,y+scale*W,red)+label("重力",W,x+37,229,red)+
    arrow(x,y,x+scale*T,y,green)+label("推力",T,366,115,green)+
    arrow(x,y,x-scale*D,y,red)+label("阻力",D,75,115,red)+
    netLine+dot(x,y,3,ink)+'<g class="result-caption">'+txt(220,257,net?"深色虚线箭头：合力方向":"合力为零：不画合力矢量")+'</g>');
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
