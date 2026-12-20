// Keep every hosted game inside the *visible* screen, including mobile Safari's
// expanding toolbars. A separate return bar never covers a game's own buttons.
export function installGameWindow(overlay, win=window) {
  if(!overlay)return;
  const doc=win.document,body=doc.body,root=doc.documentElement;
  let opened=false,frame=0,scrollX=0,scrollY=0,previous={},previousOverflow='';
  const properties=['position','top','left','width'];
  function sync(){
    frame=0;if(!opened)return;
    const v=win.visualViewport;
    const bounds={left:v?.offsetLeft||0,top:v?.offsetTop||0,width:v?.width||win.innerWidth,height:v?.height||win.innerHeight};
    overlay.classList.toggle('side-rail',bounds.width>bounds.height && bounds.height<=500);
    for(const [name,value]of Object.entries(bounds))overlay.style.setProperty('--game-'+name,value+'px');
  }
  function schedule(){if(opened&&!frame)frame=win.requestAnimationFrame(sync);}
  function update(){
    const active=overlay.classList.contains('on');if(active===opened)return;
    opened=active;
    if(active){
      scrollX=win.scrollX;scrollY=win.scrollY;
      for(const name of properties)previous[name]=body.style[name];
      previousOverflow=root.style.overflow;
      body.style.position='fixed';body.style.top=-scrollY+'px';body.style.left=-scrollX+'px';body.style.width='100%';root.style.overflow='hidden';
      const iframe=overlay.querySelector('iframe');if(iframe){
        const title=/BigMoneyRustlas/i.test(iframe.src)?'Big Money Rustlas':/JCWLUNACYUNLOCKED/i.test(iframe.src)?'Lunacy Unlocked':/dark-chaos-carnival/i.test(iframe.src)?'Dark Chaos Carnival':'JCW Arcade';
        iframe.title=title;
        overlay.setAttribute('data-title',title);
      }
      sync();
    }else{
      if(frame)win.cancelAnimationFrame(frame);frame=0;
      for(const name of properties)body.style[name]=previous[name];
      root.style.overflow=previousOverflow;
      const behavior=root.style.scrollBehavior;root.style.scrollBehavior='auto';win.scrollTo(scrollX,scrollY);root.style.scrollBehavior=behavior;
    }
  }
  new win.MutationObserver(update).observe(overlay,{attributes:true,attributeFilter:['class']});
  for(const event of ['resize','orientationchange','pageshow'])win.addEventListener(event,schedule);
  win.visualViewport?.addEventListener('resize',schedule);
  win.visualViewport?.addEventListener('scroll',schedule);
  doc.addEventListener('visibilitychange',schedule);
  update();
}

if(typeof document!=='undefined')installGameWindow(document.querySelector('[data-arcade-window]'));
