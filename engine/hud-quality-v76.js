/* HUD Quality II (v7.76 candidate): desktop battle layout only, presentation only.
   - Battle speed moves from the footer to the intel column, under the wave status.
   - "How to summon & merge" and "Your army" move from the crowded Altar column to the intel column.
   - .wrap[data-phase] lets CSS de-emphasise preparation-only areas during combat.
   Every node keeps its id, listeners and delegated data-act; on compact layouts (or ?hud=classic)
   nodes go back to their original place. No gameplay, canvas, reserve or input geometry changes. */
(function(){
 const root=document.documentElement;
 if(!root.classList.contains('hudq'))return;
 const wrap=document.querySelector('.wrap'),intel=wrap&&wrap.querySelector('.command-intel');
 const speed=document.getElementById('speedBtn');
 if(!wrap||!intel||!speed)return;
 const guides=[...wrap.querySelectorAll('.cabinet .altar-details')];
 const home=[speed,...guides].map(el=>({el,parent:el.parentNode,next:el.nextSibling}));
 const desktop=matchMedia('(min-width:1100px) and (min-height:650px)');
 const dock=document.createElement('div');dock.className='hudq-speed-dock';
 dock.innerHTML='<span class="hudq-speed-label">Battle speed</span>';
 let placed=false;
 function place(){
  const want=desktop.matches&&!wrap.classList.contains('hud-small');
  if(want===placed)return;
  placed=want;
  if(want){
   intel.insertBefore(dock,intel.querySelector('.owned-upgrades'));
   dock.appendChild(speed);
   for(const d of guides){d.classList.add('hudq-intel-guide');intel.appendChild(d);}
  }else{
   for(let i=home.length-1;i>=0;i--){const {el,parent,next}=home[i];parent.insertBefore(el,next&&next.parentNode===parent?next:null);}
   for(const d of guides)d.classList.remove('hudq-intel-guide');
   dock.remove();
  }
 }
 function phase(){const p=typeof S!=='undefined'&&S?S.phase:'';if(wrap.dataset.phase!==p)wrap.dataset.phase=p;}
 if(typeof renderUI==='function'){const prev=renderUI;renderUI=function(){const r=prev.apply(this,arguments);phase();return r;};}
 desktop.addEventListener('change',place);
 window.addEventListener('resize',place);
 new MutationObserver(place).observe(wrap,{attributes:true,attributeFilter:['class']});
 place();phase();
})();
