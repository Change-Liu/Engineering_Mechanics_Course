(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const slider=$('slider'), diagram=$('diagram');
  const txt=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
  const path=(d,style='')=>'<path d="'+d+'" class="'+style+'"/>';
  const measure=()=>{if(parent!==window)parent.postMessage({type:'course-interactive-height',height:Math.ceil(document.querySelector('main').getBoundingClientRect().height)+2},'*');};
  function update(){
    const v=Number(slider.value);
    const area=1-v*v, ip=1-v**4, tau=16e6/(Math.PI*60**3*ip);
    const val=v.toFixed(2);
    const result='保留面积 '+(100*area).toFixed(1)+'%　保留抗扭刚度 '+(100*ip).toFixed(1)+'%　最大切应力 '+tau.toFixed(1)+' MPa';
    const draw='<circle class="plus" cx="117" cy="116" r="88"/>'+(v?'<circle style="fill:#fff" cx="117" cy="116" r="'+(88*v)+'"/>':'')
      +path('M29 116H205','dash')+txt(117,232,v?'空心圆轴':'实心圆轴')
      +path('M279 33V198H521')+txt(299,23,'τ / MPa')+txt(265,204,'0')+txt(397,230,'半径 ρ / mm')
      +path('M'+(279+222*v)+' '+(198-2*v*tau)+'L501 '+(198-2*tau),'force')
      +path('M501 198V'+(198-2*tau)+'M'+(279+222*v)+' 198V'+(198-2*v*tau),'dash')
      +txt(501,219,'30')+txt(472,188-2*tau,tau.toFixed(1))+(v>.23?txt(278+108*v,177,'无材料'):'');
    $('value').textContent=val;
    $('result').textContent=result;
    diagram.innerHTML=draw;
    diagram.setAttribute('aria-label',result);
    requestAnimationFrame(measure);
  }
  slider.addEventListener('input',update);
  $('reset').addEventListener('click',()=>{slider.value=slider.defaultValue;update();});
  window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='course-interactive-measure')measure();});
  if('ResizeObserver' in window)new ResizeObserver(measure).observe(document.querySelector('main'));
  window.addEventListener('resize',measure);
  update();
})();
