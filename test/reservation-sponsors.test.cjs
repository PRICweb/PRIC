const {test}=require('node:test'),assert=require('node:assert/strict');
const {activeSponsors,render}=require('../reservation-sponsors');
const valid={nombre:'Club sponsor',logoUrl:'https://firebasestorage.googleapis.com/logo.webp',link:'https://example.com/'};
function fixture(){
 const doc={createElement(tag){return {tag,children:[],append(child){child.parent=this;this.children.push(child)},remove(){this.parent.children.splice(this.parent.children.indexOf(this),1)}}}},list={children:[],replaceChildren(){this.children=[]},append(child){child.parent=this;this.children.push(child)}};
 return {list,section:{ownerDocument:doc,hidden:true,querySelector(){return list}}};
}
test('only configured active logos are shown; empty slots and unsafe URLs do not leave gaps',()=>{
 assert.equal(activeSponsors([valid,{}, {...valid,activo:false},{...valid,logoUrl:'javascript:alert(1)'}, {...valid,nombre:'Second'}]).length,2);
 for(const input of [null,{},[],[null]])assert.equal(activeSponsors(input).length,0);
 assert.equal(activeSponsors([{...valid,link:'javascript:alert(1)'}])[0].link,'');
});
test('one through five sponsors render equally sized tiles with accessible safe links',()=>{
 for(let count=1;count<=5;count++){
  const {list,section}=fixture();render(section,Array.from({length:count},()=>valid));
  assert.equal(section.hidden,false);assert.equal(list.children.length,count);
  for(const tile of list.children){assert.equal(tile.className,'reservation-sponsor');assert.equal(tile.rel,'noopener noreferrer');assert.equal(tile.children[0].alt,valid.nombre);assert.equal(tile.children[0].src,valid.logoUrl);}
  render(section,[]);assert.equal(list.children.length,0);assert.equal(section.hidden,true);
 }
});
test('broken logos remove their tile and hide the section if none remain',()=>{
 const {list,section}=fixture();render(section,[valid,{...valid,link:''}]);
 assert.equal(list.children[1].tag,'div');list.children[0].children[0].onerror();assert.equal(list.children.length,1);assert.equal(section.hidden,false);
 list.children[0].children[0].onerror();assert.equal(section.hidden,true);
});

const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
test('sponsor read failures do not reject reservations and can retry; successful loads are reused',async()=>{
 const html=fs.readFileSync(path.join(__dirname,'../reservar.html'),'utf8');
 const start=html.indexOf('    let patrocinadoresCargados=false;'),end=html.indexOf('    function iniciarAppCliente(){',start);
 let attempts=0,renders=0;
 const context={db:{},doc:(db,...parts)=>{assert.equal(parts.join('/'),'configuracion/inicio');return {};},getDoc:async()=>{attempts++;if(attempts===1)throw Error('offline');return {data:()=>({patrocinadores:[valid]})};},document:{getElementById:()=>({})},window:{PricReservationSponsors:{render:()=>renders++}},console:{warn(){}}};
 vm.createContext(context);vm.runInContext(html.slice(start,end),context);
 await context.cargarPatrocinadoresReserva();assert.equal(renders,0);
 await context.cargarPatrocinadoresReserva();await context.cargarPatrocinadoresReserva();
 assert.equal(attempts,2);assert.equal(renders,1);
 assert.ok(html.indexOf('void cargarPatrocinadoresReserva();')<html.indexOf('if(firma===ultimaDisponibilidadFirma'));
});
