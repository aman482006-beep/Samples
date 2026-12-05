(()=> {
 const root=document.querySelector('.sitefx-social');
 const name=root?.dataset.sitefxName||'Your Name';
 const cards=[...document.querySelectorAll('[data-sitefx-network]')];
 const links=[...document.querySelectorAll('a[href]')].filter(a=>!a.hasAttribute('data-sitefx-network'));
 const domains={instagram:'instagram.com',linkedin:'linkedin.com',github:'github.com',behance:'behance.net',email:'mailto:'};
 const findProfile=network=>links.find(a=>(a.getAttribute('href')||'').toLowerCase().includes(domains[network]||'__none__'));
 cards.forEach(card=>{
  const network=card.dataset.sitefxNetwork;
  let href=null;
  if(network==='portfolio'){
   const work=document.querySelector('#work,#projects,#portfolio,#journal');
   href=work?'#'+work.id:null;
  }else if(network==='email'){
   const mail=links.find(a=>{const href=(a.getAttribute('href')||'').toLowerCase();return href.startsWith('mailto:')&&!href.includes('example.com');});
   href=mail?.getAttribute('href')||'#contact';
  }else{
   const match=findProfile(network);
   href=match?.getAttribute('href')||null;
   if(href&&/your-handle|your-username|example\.com/i.test(href))href=null;
  }
  if(href){
   card.href=href;
   if(/^https?:/i.test(href)){card.target='_blank';card.rel='noopener noreferrer';}
  }else{
   card.href='#profile-links';card.classList.add('is-unconfigured');
   card.setAttribute('aria-disabled','true');card.title='Add this profile URL before publishing the portfolio.';
   card.addEventListener('click',event=>event.preventDefault());
  }
 });
 // Reuse an existing portrait when the theme has one; otherwise keep the initials monogram.
 const avatar=document.querySelector('.sitefx-avatar');
 const portrait=document.querySelector('#portraitImage,img.portrait');
 const syncPortrait=()=>{
  if(!avatar||!portrait)return;
  const src=portrait.getAttribute('src')||'';
  if(!src||src==='about:blank'||avatar.querySelector('img'))return;
  const img=document.createElement('img');img.src=portrait.src;img.alt='';img.loading='lazy';img.decoding='async';
  img.addEventListener('error',()=>img.remove(),{once:true});avatar.replaceChildren(img);
 };
 syncPortrait();
 if(portrait&&window.MutationObserver)new MutationObserver(syncPortrait).observe(portrait,{attributes:true,attributeFilter:['src']});
 // Move every milestone relative to the centre marker, so the text and dot travel together.
 const story=document.querySelector('[data-sitefx-story]');
 if(story){
  const sticky=story.querySelector('.sitefx-story-sticky');
  const grid=story.querySelector('.sitefx-story-grid');
  const steps=[...story.querySelectorAll('[data-sitefx-step]')];
  const current=story.querySelector('.sitefx-current');
  const count=story.querySelector('.sitefx-step-count');
  let queued=false;
  const update=()=>{
   const rect=story.getBoundingClientRect();
   const stickyTop=parseFloat(getComputedStyle(sticky).top)||0;
   const travel=Math.max(1,story.offsetHeight-sticky.offsetHeight);
   const progress=Math.max(0,Math.min(1,(stickyTop-rect.top)/travel));
   const position=progress*(steps.length-1);
   const active=Math.min(steps.length-1,Math.round(position));
   const compact=window.innerWidth<=760;
   const gap=Math.max(compact?170:154,Math.min(grid.clientHeight*(compact?.40:.37),compact?210:205));
   grid.style.setProperty('--sitefx-progress',String(progress));
   steps.forEach((step,index)=>{
    const distance=Math.abs(index-position);
    const opacity=Math.pow(Math.max(0,1-distance/1.35),1.15);
    const offset=(index-position)*gap;
    step.style.setProperty('--sitefx-step-index',String(index));
    step.style.setProperty('--sitefx-step-offset',offset.toFixed(2)+'px');
    step.style.setProperty('--sitefx-step-opacity',opacity.toFixed(3));
    step.style.setProperty('--sitefx-step-scale',(0.97+opacity*.03).toFixed(3));
    step.style.setProperty('--sitefx-step-saturation',(0.56+opacity*.44).toFixed(3));
    step.style.zIndex=String(Math.max(1,steps.length-Math.round(distance)));
    const selected=index===active;
    step.classList.toggle('is-active',selected);
    if(selected)step.setAttribute('aria-current','step');else step.removeAttribute('aria-current');
   });
   const total=String(steps.length).padStart(2,'0');
   const number=String(active+1).padStart(2,'0');
   if(current)current.textContent=number+' / '+total;
   if(count)count.textContent=number+' — '+total;
   queued=false;
  };
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
  document.documentElement.classList.add('sitefx-enhanced');
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('load',schedule,{once:true});
  update();
 }
 const toast=message=>{
  let el=document.querySelector('.sitefx-toast');
  if(!el){el=document.createElement('div');el.className='sitefx-toast';el.setAttribute('role','status');el.style.cssText='position:fixed;z-index:9999;left:50%;bottom:22px;transform:translateX(-50%);background:#171914;color:#fff;padding:12px 16px;font:12px Arial;opacity:0;transition:opacity .2s;pointer-events:none';document.body.appendChild(el);}
  el.textContent=message;el.style.opacity='1';clearTimeout(el._timer);el._timer=setTimeout(()=>el.style.opacity='0',2100);
 };
 document.querySelector('[data-sitefx-share]')?.addEventListener('click',async()=>{
  const url=location.href;
  try{if(navigator.share){await navigator.share({title:document.title,text:'Explore this portfolio.',url});return;}}
  catch(error){if(error.name==='AbortError')return;}
  try{await navigator.clipboard.writeText(url);toast('Portfolio link copied.');}
  catch(error){window.prompt('Copy this portfolio link:',url);}
 });
 document.querySelector('[data-sitefx-vcard]')?.addEventListener('click',()=>{
  const mail=links.find(a=>{const href=(a.getAttribute('href')||'').toLowerCase();return href.startsWith('mailto:')&&!href.includes('example.com');});
  const email=mail?(mail.getAttribute('href').slice(7).split('?')[0]):'';
  const escapeValue=value=>String(value).replace(/[\\,;]/g,'\\$&').replace(/\r?\n/g,'\\n');
  const parts=name.trim().split(/\s+/);
  const lines=['BEGIN:VCARD','VERSION:3.0','FN:'+escapeValue(name),'N:'+escapeValue(parts.slice(-1)[0]||'')+';'+escapeValue(parts.slice(0,-1).join(' '))];
  if(email&&!/example\.com/i.test(email))lines.push('EMAIL;TYPE=INTERNET:'+escapeValue(email));
  lines.push('URL:'+location.href,'END:VCARD');
  const blob=new Blob([lines.join('\r\n')],{type:'text/vcard;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;
  a.download=name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-contact.vcf';
  document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);toast('Contact card downloaded.');
 });
 document.querySelector('[data-sitefx-print]')?.addEventListener('click',()=>{
  const button=document.querySelector('#resumeButton,#printProfile,#print-resume-button,#print-hero,#print-top');
  if(button)button.click();else window.print();
 });
})();