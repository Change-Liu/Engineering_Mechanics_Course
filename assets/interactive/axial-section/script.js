(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const slider=$('slider'), diagram=$('diagram');
  const txt=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
  const path=(d,style='')=>'<path d="'+d+'" class="'+style+'"/>';
  const measure=()=>{if(parent!==window)parent.postMessage({type:'course-interactive-height',height:Math.ceil(document.querySelector('main').getBoundingClientRect().height)+2},'*');};
  function update(){
    const v=Number(slider.value);
    const n=20-v, y=165-2.7*n;
    const val=String(v);
    const result='AB 段：'+(n>0?'+':n<0?'−':'')+Math.abs(n)+' kN（'+(n>0?'受拉':n<0?'受压':'无轴力')+'）　BC 段：+20 kN（受拉）';
    const draw=path('M75 22V67 M75 47H437','')+path('M75 68V230M256 68V230M437 68V230','dash')
      +txt(75,88,'A')+txt(256,88,'B')+txt(437,88,'C')
      +path('M437 47H509l-13-7m13 7-13 7','force')+txt(475,29,'20 kN')
      +(v?path('M256 47H'+(234-2.4*v)+'l13-7m-13 7 13 7','force'):'')+txt(204,29,'P = '+v)
      +path('M45 165H510')+txt(35,133,'Fₙ')+txt(519,173,'x')
      +path('M75 165V'+y+'H256V165Z',n>=0?'plus':'minus')
      +path('M256 165V111H437V165Z','plus')+txt(165,n>=0?y-8:y+22,n>0?'+'+n:n)+txt(346,143,'+20')+txt(452,241,'单位：kN');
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
