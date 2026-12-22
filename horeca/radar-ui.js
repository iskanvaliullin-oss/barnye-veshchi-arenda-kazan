(() => {
  const rows=[...document.querySelectorAll('#leadTable tbody tr')];
  const data=window.HORECA_RADAR_DATA||{};
  const sourceById=new Map((data.leads||[]).map(x=>[x.id,x]));
  const actions=[...document.querySelectorAll('#actions tbody tr')];
  if(actions.length>12){let expanded=false;const btn=document.createElement('button');btn.id='actionToggle';btn.type='button';const update=()=>{actions.forEach((r,i)=>r.classList.toggle('action-hidden',!expanded&&i>=12));btn.textContent=expanded?'Свернуть историю задач':'Все задачи ('+actions.length+')';btn.setAttribute('aria-expanded',String(expanded))};btn.addEventListener('click',()=>{expanded=!expanded;update()});document.querySelector('#actions .taskbox').after(btn);update()}
  for(const row of rows){
    const cells=row.children, task=cells[9];if(!task)continue;
    const box=document.createElement('div');box.className='lead-details';
    for(const [index,label] of [[0,'Добавлен'],[3,'Сигнал'],[4,'Статус / открытие'],[5,'Точность'],[6,'Окно продаж']]){const p=document.createElement('p');const b=document.createElement('b');b.textContent=label+': ';p.append(b,document.createTextNode(cells[index]?.textContent.trim()||'Не указано'));box.append(p)}task.append(box);
  }
  const mapNode=document.getElementById('radarMap'), list=document.getElementById('mapList'), count=document.getElementById('mapCount');
  if(!mapNode||!list)return;
  const legend=document.createElement('div');legend.className='map-legend';legend.innerHTML='<span><i style="background:#26765b"></i>HoReCa</span><span><i style="background:#238eb2"></i>Клиники</span><span><i style="background:#9258a5"></i>Ритуальные услуги / залы</span>';document.querySelector('#lead-map .map-layout').before(legend);
  const map=window.L?L.map(mapNode,{scrollWheelZoom:false}).setView([55.79,49.13],11):null;
  if(map)L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  else mapNode.textContent='Не удалось загрузить карту. Адреса можно открыть из списка.';
  const layer=map?L.layerGroup().addTo(map):null;
  let markers=[];const fit=()=>{if(map&&markers.length)map.fitBounds(L.latLngBounds(markers.map(m=>m.getLatLng())),{padding:[30,30],maxZoom:15});else if(map)map.setView([55.79,49.13],11)};
  document.getElementById('mapFit').addEventListener('click',fit);
  const getRow=r=>{const x=sourceById.get(r.dataset.radarId)||{};const name=(r.children[1]?.textContent||'').replace(/↗/g,'').trim(),address=(r.children[8]?.textContent||'').trim(),types=r.dataset.types||'';return {name,address,types,geo:x.geo,source:x.geoSource,link:x.url||r.querySelector('a.lead-link')?.href}};
  const mapUrl=x=>'https://yandex.ru/maps/?text='+encodeURIComponent((x.address.match(/Казань|Татарстан|Челны|Елабуга|Нижнекамск|Зеленодольск/i)?'':'Казань ')+x.name+' '+x.address);
  function render(){
    const visible=rows.filter(r=>r.style.display!=='none').map(getRow);
    list.replaceChildren();if(layer)layer.clearLayers();markers=[];
    const sorted=[...visible].sort((a,b)=>Number(!!b.geo)-Number(!!a.geo));
    for(const x of sorted){const item=document.createElement('div');item.className='map-entry';const text=document.createElement('div'),title=document.createElement('strong'),address=document.createElement('p');title.textContent=x.name;address.textContent=x.address||'Адрес уточнить';text.append(title,address);item.append(text);const exact=Array.isArray(x.geo)&&x.geo.length===2&&x.geo.every(Number.isFinite);if(exact&&map){const category=x.types.includes('clinic')?'clinic':x.types.includes('memorial')?'memorial':'horeca';const marker=L.marker(x.geo,{icon:L.divIcon({className:'map-pin '+category,iconSize:[16,16],iconAnchor:[8,8]}),title:x.name}).addTo(layer);const popup=document.createElement('div');const name=document.createElement('b'),p=document.createElement('p'),link=document.createElement('a');name.textContent=x.name;p.textContent=x.address;link.href=x.source||mapUrl(x);link.target='_blank';link.rel='noopener';link.textContent='Проверить адрес';popup.append(name,p,link);marker.bindPopup(popup);markers.push(marker);let btn=document.createElement('button');btn.type='button';btn.textContent='Показать';btn.addEventListener('click',()=>{map.setView(marker.getLatLng(),16);marker.openPopup()});item.append(btn)}else{const a=document.createElement('a');a.href=mapUrl(x);a.target='_blank';a.rel='noopener';a.textContent='Найти ↗';item.append(a)}list.append(item)}
    count.textContent=visible.length+' лидов · '+visible.filter(x=>Array.isArray(x.geo)).length+' на карте';
    if(!visible.length){const p=document.createElement('p');p.textContent='Нет лидов по выбранным фильтрам.';list.append(p)}fit();
  }
  document.addEventListener('radar:filter',render);render();
})();