(function(root){
  'use strict';
  function safeUrl(value, image){
    try{const url=new URL(String(value||''));return (image?url.protocol==='https:':['https:','http:'].includes(url.protocol))&&!url.username&&!url.password?url.href:'';}catch{return '';}
  }
  function activeSponsors(items){
    return (Array.isArray(items)?items:[]).slice(0,5).filter(item=>item&&item.activo!==false&&safeUrl(item.logoUrl,true)).map(item=>({nombre:String(item.nombre||'Patrocinador').slice(0,120),logoUrl:safeUrl(item.logoUrl,true),link:safeUrl(item.link,false)}));
  }
  function render(section,items){
    if(!section)return;
    const list=section.querySelector('.reservation-sponsors-list'),doc=section.ownerDocument;
    list.replaceChildren();section.hidden=true;
    for(const sponsor of activeSponsors(items)){
      const tile=doc.createElement(sponsor.link?'a':'div'),image=doc.createElement('img');
      tile.className='reservation-sponsor';
      if(sponsor.link){tile.href=sponsor.link;tile.target='_blank';tile.rel='noopener noreferrer';}
      image.alt=sponsor.nombre;image.loading='lazy';image.decoding='async';image.referrerPolicy='no-referrer';
      image.onerror=()=>{tile.remove();section.hidden=list.children.length===0;};
      tile.append(image);list.append(tile);image.src=sponsor.logoUrl;
    }
    section.hidden=list.children.length===0;
  }
  const api={activeSponsors,render};if(typeof module==='object'&&module.exports)module.exports=api;else root.PricReservationSponsors=api;
})(typeof window==='object'?window:globalThis);
