/* PI06 v2.6: 343 zonas OD; simulador regional demonstrativo auditavel, não inferência de lucro real. */
(() => {
'use strict';
const host=document.getElementById('pi26');if(!host)return;
const el=id=>document.getElementById(id), num=v=>v===null||v===undefined||String(v).trim()===''?null:(Number.isFinite(Number(v))?Number(v):null);
const money=x=>x===null||!Number.isFinite(x)?'—':x.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const money2=x=>x===null||!Number.isFinite(x)?'—':x.toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:2,maximumFractionDigits:2});
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const groups=[['gas','Gasolina'],['hyb','Híbrido'],['ev','Elétrico']];
const catalog={
 gas:[['FIAT','MOBI'],['FIAT','ARGO'],['CHEVROLET','ONIX'],['VW','TERA'],['VW','NIVUS'],['VW','POLO'],['HYUNDAI','HB20'],['RENAULT','KWID'],['TOYOTA','COROLLA'],['HYUNDAI','CRETA']],
 hyb:[['TOYOTA','COROLLA'],['TOYOTA','COROLLA CROSS'],['HYUNDAI','KONA'],['KIA','NIRO'],['HONDA','CIVIC HYBRID'],['TOYOTA','YARIS CROSS'],['TOYOTA','RAV4']],
 ev:[['BYD','DOLPHIN MINI'],['BYD','DOLPHIN'],['RENAULT','E-KWID'],['GEELY','EX2'],['MG','MG4'],['CHEVROLET','SPARK EUV'],['GWM','ORA 03'],['JAC','E-JS1']]
};
// Custo mensal adicional por modelo, inteiramente HIPOTETICO; NÃO são preços FIPE.
const modelOffsets={
 'FIAT MOBI':-200,'FIAT ARGO':-100,'CHEVROLET ONIX':-125,'VW TERA':-65,'VW NIVUS':80,'VW POLO':-100,'HYUNDAI HB20':-145,'RENAULT KWID':-205,'TOYOTA COROLLA':120,'HYUNDAI CRETA':140,
 'TOYOTA COROLLA CROSS':170,'HYUNDAI KONA':-100,'KIA NIRO':-85,'HONDA CIVIC HYBRID':120,'TOYOTA YARIS CROSS':-65,'TOYOTA RAV4':250,
 'BYD DOLPHIN MINI':-125,'BYD DOLPHIN':80,'RENAULT E-KWID':-175,'GEELY EX2':-90,'MG MG4':110,'CHEVROLET SPARK EUV':45,'GWM ORA 03':100,'JAC E-JS1':-145
};
// Seis perfis DIDÁTICOS. Nenhum é uma observação do motorista daquela zona.
const profiles={
 compacto:{title:'Baixa rodagem · compacto',desc:'Perfil hipotético: menos km e custo de posse/aluguel reduzido favorecem compactos.',km:1800,public:85,regime:'proprio',owned:[750,1650,2280],rented:[1650,2800,3050]},
 rodagem:{title:'Alta rodagem · recarga residencial',desc:'Perfil hipotético: mais quilômetros e recarga predominantemente doméstica favorecem eficiência elétrica.',km:5200,public:10,regime:'proprio',owned:[1120,1650,1550],rented:[2300,2650,2380]},
 hibrido:{title:'Intermediário · contrato híbrido',desc:'Perfil hipotético: despesa de posse do híbrido reduzida, enquanto a recarga elétrica ocorre majoritariamente fora de casa.',km:3600,public:85,regime:'proprio',owned:[1580,800,2650],rented:[2650,1790,2750]},
 aluguel:{title:'Aluguel econômico demonstrativo',desc:'Perfil hipotético: condições competitivas de aluguel para carros compactos. Não reproduz uma oferta local observada.',km:2300,public:80,regime:'alugado',owned:[1440,1950,2430],rented:[1200,2650,2550]},
 flex:{title:'Flex com custo fixo menor',desc:'Perfil hipotético: veículo a combustão de menor custo de posse, sem atribuir essa condição ao bairro real.',km:2500,public:90,regime:'proprio',owned:[710,1950,2800],rented:[1800,2820,3450]},
 diverso:{title:'Uso intermediário · três alternativas',desc:'Perfil hipotético: preços e contratos próximos o bastante para tornar a classificação sensível ao modelo.',km:3900,public:35,regime:'proprio',owned:[1560,1100,1750],rented:[2260,2190,2500]}
};
const profileKeys=Object.keys(profiles),base=DATA.financialSources?.reference||{},anp=DATA.regionalFuel||{},bairro=anp.bairro||{};
const rawEnergy=Array.isArray(DATA.energia)?DATA.energia:[];
const vehicleRows={},offsetLookup={};
for(const [key,group] of groups){
 const all=rawEnergy.filter(x=>x.grupo_interface===group&&((key!=='hyb')||norm(x.tecnologia)==='HIBRIDO'));
 const curated=[];
 for(const [brand,model] of catalog[key]){
  const matches=all.filter(x=>norm(x.marca_inmetro)===brand&&norm(x.modelo_inmetro)===model&&num(x.custo_energia_rs_km)>0);
  if(matches.length)curated.push({key:brand+'|'+model,brand,model,rows:matches});
 }
 vehicleRows[key]=curated;
}
const chosen={gas:null,hyb:null,ev:null};let last=null,lastScope='',zoneOverrideMode=null;
const sameNumber=(a,b)=>String(a??'')===String(b??'');
function currentArea(){
 const filtersActive=Boolean(el('decision-region')?.value||el('decision-district')?.value);
 const z=(typeof decisionZone!=='undefined'&&decisionZone)?decisionZone:(!filtersActive&&typeof selectedZone!=='undefined'&&selectedZone?selectedZone:null);
 if(z)return {zone:z,name:`${z.zona_nome} · Zona OD ${z.zona_od_id}`,labels:[norm(z.zona_nome),norm(z.distrito_nome)],id:Number(z.zona_od_id)||0,dist:Number(z.distrito_od_id)||0};
 const districtId=el('decision-district')?.value||'';
 const d=(Array.isArray(DATA.distritos)?DATA.distritos:[]).find(x=>sameNumber(x.distrito_od_id,districtId)&&districtId!=='');
 if(d)return {zone:null,name:`Distrito ${d.distrito_nome}`,labels:[norm(d.distrito_nome)],id:0,dist:Number(d.distrito_od_id)||0};
 const region=el('decision-region')?.value||'';
 return {zone:null,name:region?`Região ${region}`:'São Paulo capital',labels:[],id:region.split('').reduce((s,c)=>s+c.charCodeAt(0),0),dist:0};
}
function scenarioId(area){
 const n=norm(area.zone?.zona_nome||''),d=norm(area.zone?.distrito_nome||'');
 // Esses recortes são exemplos didáticos, não previsão de custos locais.
 if(n==='SANTANA'||d==='SANTANA')return 'compacto';
 if(n==='MOEMA'||d==='MOEMA')return 'rodagem';
 if(n==='SANTO AMARO'||d==='SANTO AMARO')return 'hibrido';
 if(n==='INTERLAGOS')return 'aluguel';
 const value=((area.id*29 + area.dist*17 + 13)%profileKeys.length+profileKeys.length)%profileKeys.length;
 return profileKeys[value];
}
function fuelPrice(type,area){
 const municipal=num(anp.municipal?.[type])??num(type==='gasolina'?base.gasoline:base.ethanol);
 for(const label of area.labels){const record=bairro[label]?.[type];if(record&&num(record.preco)>0&&num(record.n_postos)>=3)
   return {value:num(record.preco),n:num(record.n_postos),level:`Bairro textual ${label} · ${record.n_postos} postos`,hint:'Amostra ANP textual de bairro, sem correspondência geográfica certificada com a Zona OD.'};}
 const small=area.labels.map(l=>({label:l,v:bairro[l]?.[type]})).find(x=>num(x.v?.n_postos)>0);
 return {value:municipal,n:small?num(small.v.n_postos):0,level:'Média municipal ANP',hint:small?`No bairro textual ${small.label} há só ${small.v.n_postos} posto(s); aplicado preço municipal.`:'Sem preço local adequado: aplicado preço municipal.'};
}
function pricePerKm(row,gas,eth,publicShare){
 const p=num(row.custo_energia_rs_km),mode=norm(row.modalidade);if(!(p>0)||norm(row.tecnologia).includes('PLUG'))return null;
 if(mode==='GASOLINA'){const ref=num(base.gasoline)??num(anp.municipal?.gasolina);return ref>0&&gas>0?p*gas/ref:null}
 if(mode==='ETANOL'){const ref=num(base.ethanol)??num(anp.municipal?.etanol);return ref>0&&eth>0?p*eth/ref:null}
 if(mode==='ELETRICIDADE'){
  const home=num(base.home_kwh),pub=num(base.public_kwh);
  return home>0&&pub>0&&publicShare>=0&&publicShare<=1?p*(home*(1-publicShare)+pub*publicShare)/home:null;
 }
 return null;
}
function hash01(areaid,str){let h=(2166136261 ^ (areaid>>>0))>>>0;for(const c of str){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;}return h/4294967295;}
function bestForModel(model,group,area,inputs){
 const candidates=model.rows.map(r=>({r,per:pricePerKm(r,inputs.gas,inputs.eth,inputs.public/100)})).filter(x=>x.per!==null&&x.per>0);
 if(!candidates.length)return null;candidates.sort((a,b)=>a.per-b.per);
 const e=candidates[0],baseline=inputs.fixed[group];
 const delta=(modelOffsets[model.brand+' '+model.model]||0);
 // Variação ilustrativa para contratos / aquisição; jamais preço medido na zona.
 const scenarioDelta=Math.round((hash01(area.id*19+area.dist,model.key)*2-1)*280/10)*10;
 const fixed=Math.max(0,baseline+delta+scenarioDelta);
 const maintenance=inputs.km*inputs.maint*({gas:1,hyb:.9,ev:.7}[group]);
 const tires=inputs.km*inputs.tires*({gas:1,hyb:1.1,ev:1.2}[group]);
 const energyCost=inputs.km*e.per;
 const total=energyCost+fixed+inputs.common+maintenance+tires;
 return {group,model,source:e.r,per:e.per,energy:energyCost,fixed,delta,scenarioDelta,maintenance,tires,common:inputs.common,total,profit:inputs.revenue-total};
}
function selectedRow(category,items){return items.find(x=>x.model.key===chosen[category])||items[0]||null;}
function brlabel(cat){return {gas:'Gasolina / flex',hyb:'Híbrido convencional',ev:'Elétrico 100%'}[cat]||cat;}
function readInputs(area){
 const p=num(el('pi26-km').value),rev=num(el('pi26-receita').value),g=num(el('pi26-gas').value),e=num(el('pi26-eth').value),pub=num(el('pi26-public').value),ma=num(el('pi26-maint').value),ti=num(el('pi26-tires').value),co=num(el('pi26-common').value);
 const fix={gas:num(el('pi26-fixed-gas').value),hyb:num(el('pi26-fixed-hyb').value),ev:num(el('pi26-fixed-ev').value)};
 const vals=[p,rev,g,e,pub,ma,ti,co,...Object.values(fix)];
 const valid=vals.every(v=>v!==null&&Number.isFinite(v)&&v>=0)&&p>=100&&p<=30000&&g>0&&g<30&&e>0&&e<30&&pub<=100&&rev<=150000;
 return valid?{km:p,revenue:rev,gas:g,eth:e,public:pub,maint:ma,tires:ti,common:co,fixed:fix}:null;
}
function writeProfile(area){
 const auto=el('pi26-profile-mode').value==='auto';el('pi26-profile').disabled=auto;
 const key=auto?scenarioId(area):el('pi26-profile').value;
 el('pi26-profile').value=key;
 const p=profiles[key],gas=fuelPrice('gasolina',area),eth=fuelPrice('etanol',area);
 el('pi26-km').value=p.km;el('pi26-receita').value='8000';el('pi26-regime').value=p.regime;
 el('pi26-public').value=p.public;el('pi26-gas').value=gas.value??'';el('pi26-eth').value=eth.value??'';
 el('pi26-maint').value=num(base.maintenance_km)??0.10;el('pi26-tires').value=num(base.tires_km)??0.03;
 el('pi26-common').value=550;
 const f=p[p.regime==='proprio'?'owned':'rented'];['gas','hyb','ev'].forEach((k,i)=>{el('pi26-fixed-'+k).value=f[i];chosen[k]=null;});
 el('pi26-profile-note').textContent=`${p.title}: ${p.desc} Alocação didática, NÃO observada em ${area.name}. A variação por modelo e zona é uma hipótese explícita de contrato/custo de posse.`;
}
function updateFixedByRegime(){
 const p=profiles[el('pi26-profile').value],name=el('pi26-regime').value==='proprio'?'owned':'rented';
 ['gas','hyb','ev'].forEach((k,i)=>el('pi26-fixed-'+k).value=p[name][i]);
}
function priceTile(label,price){return `<div class="pi26-price"><small>${esc(label)}</small><b>${money2(price.value)} /L</b><small>${esc(price.level)}</small><p>${esc(price.hint)}</p></div>`}
function modelName(x){return [x.model.brand,x.model.model].join(' ')}
function optionHtml(x){return `<button data-v26-model="${esc(x.model.key)}" data-v26-group="${x.group}" type="button">Escolher</button>`;}
function draw(){
 const area=currentArea(),params=readInputs(area),gas=fuelPrice('gasolina',area),eth=fuelPrice('etanol',area),pub=num(el('pi26-public').value);
 el('pi26-area').textContent=area.name;
 el('pi26-public-n').textContent=(pub===null?'—':pub+'%');
 el('pi26-prices').innerHTML=priceTile('Gasolina comum · ANP',gas)+priceTile('Etanol · ANP',eth)+`<div class="pi26-price"><small>Recarga efetiva · hipótese de uso</small><b>${params?money2((num(base.home_kwh)*(1-pub/100)+num(base.public_kwh)*pub/100)): '—'} /kWh</b><small>ANEEL residencial + valor público setorial</small><p>Percentual público declarado: ${pub===null?'—':pub}%. Não é preço de um eletroposto específico.</p></div>`;
 if(!params){el('pi26-winner-name').textContent='Corrija os parâmetros';el('pi26-winner-profit').textContent='—';el('pi26-winner-cost').textContent='—';el('pi26-category').innerHTML='';el('pi26-winner-why').textContent='Não há classificação com dados inválidos.';last=null;return}
 const lists={},selection=[];
 for(const [key] of groups){
   lists[key]=(vehicleRows[key]||[]).map(m=>bestForModel(m,key,area,params)).filter(Boolean)
     .sort((a,b)=>a.total-b.total||modelName(a).localeCompare(modelName(b),'pt-BR'));
   const pick=selectedRow(key,lists[key]);if(pick)selection.push(pick);
 }
 const rank=[...selection].sort((a,b)=>a.total-b.total),winner=rank[0],runner=rank[1];
 const selectedIds=Object.fromEntries(selection.map(x=>[x.group,x.model.key]));
 el('pi26-category').innerHTML=groups.map(([key])=>{
  const list=lists[key],chosenR=selectedRow(key,list),top=list.slice(0,3),first=chosenR;
  if(!first)return `<div class="pi26-card"><small>${brlabel(key)}</small><p>Nenhum modelo INMETRO comparável disponível para esta tecnologia.</p></div>`;
  const selOptions=list.map(x=>`<option value="${esc(x.model.key)}" ${x.model.key===first.model.key?'selected':''}>${esc(modelName(x))} · ${money(x.total)}</option>`).join('');
  return `<div class="pi26-card ${winner===first?'iswinner':''}"><small>${esc(brlabel(key))} · ${list.length} modelos distintos</small><h5>${esc(modelName(first))}</h5><div class="pi26-pricebig">${money(first.total)} <small>/mês</small></div>
   <div class="pi26-detailsmall">Energia ${money(first.energy)} + posse/aluguel ${money(first.fixed)} + despesas comuns ${money(first.common+first.maintenance+first.tires)}<br>Saldo hipotético: ${money(first.profit)}</div>
   <label style="margin-top:12px">Outra escolha nesta tecnologia<select data-v26-choose="${key}">${selOptions}</select></label>
   <p>Três menores custos nesta categoria:</p>${top.map((x,i)=>`<div class="pi26-choice"><span><b>${i+1}. ${esc(modelName(x))}</b><em>${money(x.total)} / mês · ${esc(norm(x.source.modalidade))}</em></span>${optionHtml(x)}</div>`).join('')}</div>`;
 }).join('');
 if(!winner){el('pi26-winner-name').textContent='Nenhum modelo elegível na amostra técnica';last=null;return;}
 el('pi26-winner-name').textContent=`${modelName(winner)} · ${brlabel(winner.group)}`;
 el('pi26-winner-profit').textContent=money(winner.profit);el('pi26-winner-cost').textContent=money(winner.total);
 const diff=runner?money(runner.total-winner.total):'—';
 el('pi26-winner-why').textContent=`O ${modelName(winner)} apresenta o menor custo total entre os três modelos SELECIONADOS: ${money(winner.energy)} de energia + ${money(winner.fixed)} de posse/aluguel hipotético + ${money(winner.common+winner.maintenance+winner.tires)} de outras despesas. Diferença para o segundo colocado: ${diff}/mês. O ajuste hipotético de custo por modelo e zona neste vencedor foi ${money(winner.scenarioDelta)} mensais; ele NÃO é uma cotação local. A receita de ${money(params.revenue)} é a mesma para todos.`;
 el('pi26-uncertainty').textContent=`Este ranking representa o perfil ${profiles[el('pi26-profile').value].title}, com premissas hipotéticas. ${gas.level}; ${eth.level}. Sem evidência de lucro real, contratos, IPVA individual, frota Uber por zona ou preços locais de energia elétrica.`;
 el('pi26-costline').textContent=`Cálculo: energia (INMETRO × preços) + depreciação/aluguel simulado do modelo (base ${money(params.fixed.gas)}/${money(params.fixed.hyb)}/${money(params.fixed.ev)}, ajustes didáticos) + manutenção ${money(params.km*params.maint)} e pneus ${money(params.km*params.tires)} antes dos fatores tecnológicos + despesas comuns ${money(params.common)}. Totais e saldo não incluem tributos sobre receita/financiamentos não informados.`;
 last={area,params,winner,rank,lists,gas,eth};
 if(typeof decisionRenderCompare==='function')decisionRenderCompare();
}
function scheduleDraw(){requestAnimationFrame(draw)}
function checkArea(){const area=currentArea(),signature=area.zone?String(area.zone.zona_od_id):`r/${area.name}`;
 if(signature!==lastScope){lastScope=signature;writeProfile(area);draw()}
 else scheduleDraw();}
function applyMain(){if(!last)return;const w=last.winner;
 if(el('fin-vehicle')){let option=[...el('fin-vehicle').options].find(x=>x.value===String(w.source.inmetro_id)+'|'+String(w.source.modalidade));if(option)el('fin-vehicle').value=option.value;}
 const set=(id,v)=>{if(el(id))el(id).value=String(v)};
 set('fin-km',last.params.km);set('fin-revenue',last.params.revenue);set('fin-gas-price',last.params.gas);set('fin-eth-price',last.params.eth);set('fin-public-share',last.params.public);set('fin-regime',el('pi26-regime').value);
 // Não preenche IPVA, seguro, renda ou contratos como se fossem medidos.
 if(typeof financialRegime==='function')financialRegime();else if(typeof renderFinance==='function')renderFinance();
 const target=document.getElementById('simulador');target?.scrollIntoView({behavior:'smooth'});
}
function showFipe(){const search=norm(el('pi26-fipe-search').value),dst=el('pi26-fipe-results');if(search.length<2){dst.innerHTML='<p>Digite pelo menos dois caracteres.</p>';return}
 const vals=(DATA.financialSources?.fipe||[]).filter(f=>norm([f.brand,f.model,f.year].join(' ')).includes(search)).slice(0,10);
 dst.innerHTML=vals.length?vals.map(f=>`<div class="pi26-fipe-result"><span>${esc(f.brand)} · ${esc(f.model)} · ${esc(f.year)}<br><small>${esc(f.reference||'Referência FIPE parcial')}</small></span><b>${money(num(f.price))}</b></div>`).join(''):'<p>Nenhuma cotação na amostra parcial. Isso não significa que o modelo não exista na FIPE.</p>';
}
function showOffers(){const arr=(DATA.financialSources?.offers||[]).filter(o=>num(o.monthly)>0).slice(0,8),dst=el('pi26-offers');dst.innerHTML=arr.length?arr.map(o=>`<div class="pi26-offer"><span><b>${esc(o.vehicle)}</b> · ${esc(o.company)}<br><small>${esc(o.date)} · confirmar disponibilidade e contrato</small></span><strong>${money(num(o.monthly))}/mês</strong></div>`).join(''):'<p>Sem ofertas aptas no snapshot incorporado. Use o simulador completo com aluguel informado manualmente.</p>'}
function refresh(){checkArea()}
host.addEventListener('change',e=>{
 const target=e.target;if(target.id==='pi26-profile-mode'){writeProfile(currentArea());draw()}
 else if(target.id==='pi26-profile'){writeProfile(currentArea());draw()}
 else if(target.id==='pi26-regime'){updateFixedByRegime();draw()}
 else if(target.matches('[data-v26-choose]')){chosen[target.dataset.v26Choose]=target.value;draw()}
 else draw();
});
host.addEventListener('input',e=>{if(e.target.id==='pi26-fipe-search'){showFipe();return}if(e.target.id!=='pi26-profile-mode'&&e.target.id!=='pi26-profile')scheduleDraw()});
host.addEventListener('click',e=>{
 const pick=e.target.closest('button[data-v26-model]');if(pick){chosen[pick.dataset.v26Group]=pick.dataset.v26Model;draw();return;}
 if(e.target.closest('#pi26-restore')){writeProfile(currentArea());draw();return;}
 if(e.target.closest('#pi26-apply')){applyMain();return;}
 if(e.target.closest('#pi26-copy')){if(!last)return;const t=`PI06 · SIMULAÇÃO DIDÁTICA, NÃO RENDA OBSERVADA\n${last.area.name}\nPerfil: ${profiles[el('pi26-profile').value].title}\nVeículo: ${modelName(last.winner)}\nCusto: ${money(last.winner.total)}/mês\nSaldo simulado: ${money(last.winner.profit)}/mês\nANP: ${last.gas.level} / ${last.eth.level}.\nIPVA, aluguel e depreciação são hipóteses, sem vinculação FIPE automática.`;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>{el('pi26-copy').textContent='Resumo copiado ✓'}).catch(()=>{window.prompt('Copie este resumo:',t)});else window.prompt('Copie este resumo:',t)}
});
['decision-region','decision-district','decision-search'].forEach(id=>{el(id)?.addEventListener('change',()=>setTimeout(checkArea,0));});
['decision-map','map-container','decision-open-mobility'].forEach(id=>el(id)?.addEventListener('click',()=>setTimeout(checkArea,0)));
const nameNode=el('decision-name');if(nameNode)new MutationObserver(checkArea).observe(nameNode,{childList:true,subtree:true,characterData:true});
// Atualiza custo regional somente quando a comparação original solicitar a função.
window.pi26CostPerKm=function(vehicle){const area=currentArea(),inputs=readInputs(area);if(!inputs)return null;return pricePerKm(vehicle,inputs.gas,inputs.eth,inputs.public/100)};
showOffers();showFipe();checkArea();
})();
