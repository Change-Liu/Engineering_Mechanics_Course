(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const slider=$('slider'), diagram=$('diagram');
  const txt=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
  const path=(d,style='')=>'<path d="'+d+'" class="'+style+'"/>';
  const measure=()=>{if(parent!==window)parent.postMessage({type:'course-interactive-height',height:Math.ceil(document.querySelector('main').getBoundingClientRect().height)+2},'*');};
  function update(){
    const v=Number(slider.value);
    const a=v,b=4-v,ra=3*b,rb=3*a,m=ra*a,x=82+100*a;
    const val=a.toFixed(1);
    const result='A 端反力 '+ra.toFixed(1)+' kN　B 端反力 '+rb.toFixed(1)+' kN　最大弯矩 '+m.toFixed(2)+' kN·m';
    const draw=path('M82 60H482 M82 61l-12 16h24Z M482 61l-12 16h24Z M468 82H496')
      +txt(61,77,'A')+txt(505,77,'B')+txt(x,21,'12 kN')
      +path('M'+x+' 26V58l-6-12m6 12 6-12','force')
      +path('M82 90V324 M482 90V324 M'+x+' 60V324','dash')
      +path('M63 156H510 M63 322H510')+txt(32,139,'Fₛ')+txt(32,162,'kN')+txt(32,291,'M')+txt(32,316,'kN·m')
      +path('M82 156V'+(156-4*ra)+'H'+x+'V156Z','plus')+path('M'+x+' 156V'+(156+4*rb)+'H482V156Z','minus')
      +txt((82+x)/2,148-4*ra,'+'+ra.toFixed(1))+txt((482+x)/2,178+4*rb,'−'+rb.toFixed(1))
      +path('M82 322L'+x+' '+(322-6*m)+'L482 322Z','plus')+txt(x,315-6*m,m.toFixed(2))+txt(279,348,'4 m');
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
