(() => {
 const d=window.TRIP, $=id=>document.getElementById(id);
 const names=d.names, groups=Object.fromEntries(d.groups.map(g=>[g.title,g]));
 const maps=(q)=>'https://www.google.com/maps/search/?'+new URLSearchParams({api:1,query:q});
 const dir=(a,b,mode)=>'https://www.google.com/maps/dir/?'+new URLSearchParams({api:1,origin:a,destination:b,travelmode:mode});
 const realNames={al:'Alameda Central',term:'Terminal Central de Autobuses del Norte',bas:'Basílica de Guadalupe',bell:'Palacio de Bellas Artes',postal:'Palacio Postal',munal:'Museo Nacional de Arte',az:'Casa de los Azulejos',torre:'Torre Latinoamericana',zoc:'Zócalo Ciudad de México',templo:'Templo Mayor',ac:'Acuario Inbursa',sou:'Museo Soumaya Plaza Carso',antro:'Museo Nacional de Antropología',map:'Museo de Arte Popular Revillagigedo',six:'Six Flags México',teo:'Zona Arqueológica de Teotihuacán Puerta 1',cast:'Castillo de Chapultepec',pap:'Papalote Museo del Niño Chapultepec'};
 const place=k=>realNames[k]+(k==='teo'?', Estado de México':', Ciudad de México, México');
 let street=null,streetLayer=null,streetPending=false; let v,svg,box=[0,0,820,450],drag=null;
 function apply(){svg.setAttribute('viewBox',box.join(' '))}
 function zoom(f){const [x,y,w,h]=box, nw=Math.max(150,Math.min(1100,w*f)),nh=nw*450/820;box=[x+(w-nw)/2,y+(h-nh)/2,nw,nh];apply()}
 function anchor(text,url){let a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=text;return a}
 function select(k){$('point').replaceChildren();const strong=document.createElement('strong');strong.textContent=names[k]+' · ';$('point').append(strong,anchor('Ver ubicación en Google Maps ↗',maps(place(k)))); if(k==='teo')$('point').append(' · La ruta dibujada termina en referencia UNESCO; confirmar puerta.');}
 function render(){
  v=d.views.find(x=>x.id===$('view').value); $('mapframe').innerHTML=d.svg[v.id];svg=$('mapframe').querySelector('svg');box=[0,0,820,450];apply();
  $('summary').textContent=v.groups.length===1?((groups[v.groups[0]].km/1000).toFixed(2)+' km · '+Math.round(groups[v.groups[0]].sec/60)+' min calculados'):'Tramos combinados; consultar tabla';
  $('legend').replaceChildren();v.points.forEach((k,i)=>{let b=document.createElement('button');b.innerHTML='<b>'+(i+1)+'</b> '+names[k];b.onclick=()=>select(k);$('legend').append(b)});
  $('point').textContent='Elige un punto para abrir su ubicación.';$('navigate').replaceChildren();
  v.groups.forEach(t=>{const g=groups[t];let row=document.createElement('p');row.textContent=t+': ';g.stops.slice(1).forEach((k,i)=>{if(i)row.append(' · ');row.append(anchor(names[g.stops[i]]+' → '+names[k],dir(place(g.stops[i]),place(k),g.mode)))});$('navigate').append(row)});
  svg.querySelectorAll('[data-point]').forEach(el=>{el.addEventListener('click',()=>select(el.dataset.point));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(el.dataset.point)}})});
  svg.addEventListener('pointerdown',e=>{if(e.target.closest('[data-point]')||e.pointerType==='touch')return;drag=[e.clientX,e.clientY,...box];svg.setPointerCapture(e.pointerId)});
  svg.addEventListener('pointermove',e=>{if(!drag)return;let w=svg.getBoundingClientRect().width;box=[drag[2]-(e.clientX-drag[0])*drag[4]/w,drag[3]-(e.clientY-drag[1])*drag[4]/w,drag[4],drag[5]];apply()});
  svg.addEventListener('pointerup',()=>drag=null);svg.addEventListener('pointercancel',()=>drag=null);if(street)paintStreet()
 }
 $('view').addEventListener('change',render);$('plus').onclick=()=>zoom(.75);$('minus').onclick=()=>zoom(1.3);$('reset').onclick=()=>{box=[0,0,820,450];apply()};
 function paintStreet(){if(!street)return;streetLayer.clearLayers();v.groups.forEach(t=>{let g=groups[t];L.polyline(g.coords.map(p=>[p[1],p[0]]),{color:g.mode==='walking'?'#19766b':'#c77437',weight:4,opacity:.9}).addTo(streetLayer)});v.points.forEach(k=>{let p=d.points[k];let marker=L.marker([p.lat,p.lon]).addTo(streetLayer);let box=document.createElement('div');box.append(names[k],document.createElement('br'),anchor('Navegar ↗',maps(place(k))));marker.bindPopup(box);});street.fitBounds(streetLayer.getBounds(),{padding:[25,25],maxZoom:17});}
 $('live').onclick=()=>{if(street){$('streetmap').hidden=!$('streetmap').hidden;if(!$('streetmap').hidden){street.invalidateSize();paintStreet();}return;}if(streetPending)return;streetPending=true;$('streetstatus').textContent='Cargando mapa de calles; requiere Internet.';let css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(css);let script=document.createElement('script');script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';script.onload=()=>{$('streetmap').hidden=false;street=L.map('streetmap');let tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(street);tiles.on('tileerror',()=>{$('streetstatus').textContent='Algunas calles no pudieron cargar; las rutas y marcadores siguen disponibles.'});streetLayer=L.featureGroup().addTo(street);paintStreet();$('streetstatus').textContent='Mapa en línea: puedes moverlo, acercarlo y tocar marcadores.';streetPending=false;};script.onerror=()=>{streetPending=false;$('streetstatus').replaceChildren('No se pudo cargar el mapa de calles. ',anchor('Abrir OpenStreetMap ↗','https://www.openstreetmap.org/#map=12/19.43574/-99.14396'));};document.head.append(script);};
 render();
})();
