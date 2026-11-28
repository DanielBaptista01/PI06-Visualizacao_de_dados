/* PI06 v2.5: recomendação CONDICIONAL, nunca inferir lucro de motorista por zona. */
(() => {
  'use strict';
  const p = document.getElementById('pi25');
  if (!p) return;
  const dataset = DATA.regionalFuel || {};
  const byBairro = dataset.bairro || {};
  const $p = id => document.getElementById(id);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
  const moneyV = v => Number.isFinite(v) ? v.toLocaleString('pt-BR', {style:'currency',currency:'BRL',minimumFractionDigits:2,maximumFractionDigits:2}) : '—';
  const html = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = x => x === '' || x === null || x === undefined ? null : (Number.isFinite(Number(x)) ? Number(x) : null);
  const caps = {gas:'Gasolina/flex',hyb:'Híbrido',ev:'Elétrico'};
  const types = [['gas','Gasolina'],['hyb','Híbrido'],['ev','Elétrico']];
  const name = e => [e.marca_inmetro,e.modelo_inmetro,e.versao_inmetro,e.modalidade].filter(Boolean).join(' · ');
  let candidates = {};

  function selection(){
    const z = (typeof decisionZone === 'undefined') ? null : decisionZone;
    const distId = $p('decision-district')?.value;
    const dist = (typeof districts !== 'undefined' ? districts : []).find(d => String(d.distrito_od_id) === String(distId)) || null;
    const labels = z ? [z.zona_nome,z.distrito_nome] : dist ? [dist.distrito_nome] : [];
    return {z,dist,labels:labels.map(norm).filter(Boolean),territorio:z?`${z.zona_nome} (Zona OD ${z.zona_od_id})`:dist?dist.distrito_nome:$p('decision-region')?.value?`Região ${$p('decision-region').value}`:'São Paulo capital'};
  }
  function sourcePrice(fuel, loc, threshold){
    const baseline = num(dataset.municipal?.[fuel]);
    let chosen = null, bairro = null;
    for (const key of loc.labels){
      const x = byBairro[key]?.[fuel];
      if (x && Number.isFinite(num(x.preco)) && num(x.n_postos) >= threshold){chosen=x;bairro=key;break;}
    }
    const insufficient = loc.labels.map(key => byBairro[key]?.[fuel] ? {bairro:key, sample:byBairro[key][fuel]} : null).filter(Boolean)[0] || null;
    return {price:chosen ? num(chosen.preco) : baseline, bairro, sample:chosen, insufficient,
            level:chosen?(chosen.n_postos >= 3?'BAIRRO, AMOSTRA ≥3':'BAIRRO, AMOSTRA PEQUENA'):'MÉDIA MUNICIPAL ANP'};
  }
  function computeEnergy(row, gas, eth, publicShare){
    const c = num(row.custo_energia_rs_km), ref = DATA.financialSources?.reference || {};
    if (c === null || c <= 0) return null;
    const m = norm(row.modalidade);
    if (m === 'GASOLINA'){
      const baseline = num(ref.gasoline) || num(dataset.municipal?.gasolina);
      return baseline > 0 && gas.price > 0 ? c * (gas.price / baseline) : null;
    }
    if (m === 'ETANOL'){
      const baseline = num(ref.ethanol) || num(dataset.municipal?.etanol);
      return baseline > 0 && eth.price > 0 ? c * (eth.price / baseline) : null;
    }
    if (m === 'ELETRICIDADE'){
      const home = num(ref.home_kwh), publicPrice = num(ref.public_kwh);
      if (!(home > 0) || !(publicPrice > 0)) return null;
      const effective = home * (1-publicShare) + publicPrice * publicShare;
      return c * (effective / home);
    }
    return null;
  }
  function availableModels(group, gas, eth, share, km){
    const rows = (typeof energy !== 'undefined' ? energy : []).filter(e => e.grupo_interface === group)
      .map(e => ({vehicle:e, perKm:computeEnergy(e,gas,eth,share)}))
      .filter(x => x.perKm !== null && x.perKm > 0 && x.perKm < 5);
    // Diferentes MODELOS (não dezenas de versões da mesma marca/modelo).
    const best = new Map();
    rows.forEach(x => {
      const key = norm(x.vehicle.marca_inmetro)+'/'+norm(x.vehicle.modelo_inmetro);
      if (!best.has(key) || x.perKm < best.get(key).perKm) best.set(key,x);
    });
    return [...best.values()].sort((a,b)=>a.perKm-b.perKm || name(a.vehicle).localeCompare(name(b.vehicle),'pt-BR'))
      .map(x => ({...x, mensal:x.perKm * km}));
  }
  function priceTile(label, result, unit='litro'){
    const preview = result.insufficient?.sample;
    const extra = result.sample
      ? `BAIRRO informado: ${result.bairro}. ${result.sample.n_postos} posto(s) distintos; intervalo observado ${moneyV(num(result.sample.min))}–${moneyV(num(result.sample.max))}.`
      : preview && preview.n_postos < 3
        ? `${preview.n_postos} posto(s) em ${result.insufficient.bairro}; amostra pequena, não usada no modo conservador.`
        : 'Sem correspondência textual de bairro com amostra suficiente neste recorte.';
    return `<div class="pi25-price"><small>${html(label)}</small><strong>${moneyV(result.price)} <span style="font-size:11px;color:#91aebc">/${html(unit)}</span></strong><div class="tag">${html(result.level)}</div><p>${html(extra)}</p></div>`;
  }
  function update(){
    const loc = selection();
    const threshold = $p('pi25-evidence').value === 'exploratorio' ? 1 : 3;
    const km = num($p('decision-km')?.value);
    const inputShare = num($p('pi25-public').value);
    const publicShare = inputShare === null || inputShare<0 || inputShare>100 ? null : inputShare/100;
    const gas = sourcePrice('gasolina',loc,threshold), eth = sourcePrice('etanol',loc,threshold);
    const home=num(DATA.financialSources?.reference?.home_kwh), publicPrice=num(DATA.financialSources?.reference?.public_kwh);
    const usable=km!==null && km>=100 && km<=30000 && publicShare !== null;
    const effective = (home>0 && publicPrice>0 && publicShare !== null) ? home*(1-publicShare)+publicPrice*publicShare : null;
    const snapshot=dataset.data_inicio && dataset.data_fim ? `${dataset.data_inicio} a ${dataset.data_fim}` : '2026';
    const ctx = `${loc.territorio} · ANP (${snapshot}). ${threshold===1?'Modo EXPLORATÓRIO; poucos postos não representam a média regional.':'Modo conservador: preço de bairro só com ≥ 3 postos distintos por combustível.'}`;
    $p('pi25-context').textContent=ctx;
    $p('pi25-prices').innerHTML = priceTile('Gasolina comum',gas)+priceTile('Etanol',eth)+
      `<div class="pi25-price"><small>Eletricidade efetiva · cenário editável</small><strong>${moneyV(effective)} <span style="font-size:11px;color:#91aebc">/kWh</span></strong><div class="tag">ANEEL residencial + HIPÓTESE DE RECARGA PÚBLICA</div><p>${Math.round((publicShare||0)*100)}% em recarga pública. Não há tarifa elétrica observada por zona ou por eletroposto.</p></div>`;
    if (!usable){$p('pi25-winner').innerHTML='<strong>Preencha quilômetros e percentual de recarga válidos.</strong><p>Não calculamos resultados com entradas inválidas.</p>';$p('pi25-recs').innerHTML='';return;}
    const selected = [];
    const cards=[];
    candidates={};
    for (const [key, group] of types){
      const list=availableModels(group,gas,eth,publicShare,km);
      candidates[key]=list;
      const top=list.slice(0,3);
      if (!top.length){cards.push(`<div class="pi25-card"><small>${html(caps[key])}</small><p>Sem modalidade INMETRO comparável para o cenário atual.</p></div>`);continue;}
      selected.push({key,group,...top[0]});
      cards.push(`<div class="pi25-card"><small>${html(caps[key])} · menor custo energético nesta categoria</small><h4>${html(name(top[0].vehicle))}</h4><div class="pi25-value">${moneyV(top[0].mensal)} <span style="font-size:11px">/mês</span></div><small>${moneyV(top[0].perKm)} por km, ${Math.round(km).toLocaleString('pt-BR')} km/mês</small><p>Escolha outra versão no comparador principal ou experimente uma das alternativas:</p>`+
        top.map((v,i)=>`<div class="pi25-option"><span>${i+1}. ${html(name(v.vehicle))}<br><small>${moneyV(v.mensal)} em energia</small></span><button type="button" data-pi25-group="${key}" data-pi25-i="${i}">Comparar</button></div>`).join('')+`</div>`);
    }
    $p('pi25-recs').innerHTML=cards.join('');
    if(typeof decisionRenderCompare==='function')decisionRenderCompare();
    const revenue = num($p('decision-revenue')?.value);
    const confirmed = Boolean($p('decision-confirm')?.checked);
    const allExtra = selected.length===3 && selected.every(x => {
      const v=num($p('decision-'+x.key+'-extra')?.value);
      return v !== null && v>=0;
    });
    const full = confirmed && allExtra && revenue!==null && revenue>=0 && revenue<=150000;
    const measured = selected.map(x => ({...x, total:x.mensal+(num($p('decision-'+x.key+'-extra')?.value)||0)}));
    measured.sort((a,b)=>(full?a.total-b.total:a.mensal-b.mensal));
    const win=measured[0],next=measured[1];
    const localevidence = gas.sample || eth.sample;
    const chargers = loc.z ? num(loc.z.pontos_ocm_cadastrados) : null;
    const chargerNotice = chargers===null ? 'Contagem OCM não definida para o recorte selecionado.' : chargers===0
      ? 'Nenhum ponto OCM encontrado na zona no snapshot; isso NÃO prova ausência de recarga.'
      : `${Math.round(chargers)} ponto(s) OCM cadastrado(s) na zona (não significa disponibilidade imediata).`;
    const caution = threshold===1 && localevidence ? 'ATENÇÃO: preços de bairro com amostra pequena, resultado exploratório.' :
      gas.sample || eth.sample ? 'Preço de posto agrupado por rótulo de bairro, sem geolocalização à Zona OD.' : 'Preço municipal utilizado por falta de amostra local suficiente.';
    $p('pi25-winner').innerHTML=win?
      `<small>${full?'MAIOR RESULTADO HIPOTÉTICO · CUSTOS TOTAIS DECLARADOS':'MENOR GASTO DE ENERGIA SIMULADO · NÃO É O MAIOR LUCRO'}</small><strong>${html(win.group)} · ${html(name(win.vehicle))}</strong><p>${full?`Saldo estimado ${moneyV(revenue-win.total)}/mês, com energia ${moneyV(win.mensal)} e demais despesas declaradas ${moneyV(win.total-win.mensal)}. `:`${moneyV(win.mensal)} de energia estimada para ${Math.round(km).toLocaleString('pt-BR')} km/mês. `}${next?`Diferença para a próxima categoria: ${moneyV((full?next.total-win.total:next.mensal-win.mensal))} por mês. `:''}${html(caution)} ${html(chargerNotice)} ${full?'Resultado condicionado às despesas fornecidas; NÃO é lucro observado.':'Para simular o saldo depois de aluguel, FIPE, IPVA, seguro e outras despesas, use os campos extras e confirme os custos; eles não são imputados automaticamente.'} Não é homologação de veículo para Uber.</p>`:
      '<strong>Sem veículos comparáveis nesta seleção.</strong><p>Revise o cenário energético e as entradas disponíveis.</p>';
  }
  function choose(e){
    const btn=e.target.closest('button[data-pi25-group]');
    if(!btn)return;
    const list=candidates[btn.dataset.pi25Group] || [];
    const v=list[Number(btn.dataset.pi25I)];
    if(!v)return;
    const select=$p('decision-'+btn.dataset.pi25Group);
    if (!select)return;
    select.value=simKey(v.vehicle);
    select.dispatchEvent(new Event('change',{bubbles:true}));
    update();
    if(typeof toast === 'function')toast('Versão carregada no comparador principal');
  }
  $p('pi25-recs').addEventListener('click',choose);
  $p('pi25-evidence').addEventListener('change',update);
  $p('pi25-public').addEventListener('input',update);
  ['decision-km','decision-revenue','decision-confirm','decision-gas-extra','decision-hyb-extra','decision-ev-extra','decision-region','decision-district','decision-search','decision-gas','decision-hyb','decision-ev','decision-layer'].forEach(id=>{
    $p(id)?.addEventListener('input',()=>requestAnimationFrame(update));
    $p(id)?.addEventListener('change',()=>requestAnimationFrame(update));
  });
  // Seleção por clique no mapa também atualiza a recomendação, inclusive fora do filtro corrente.
  $p('decision-map')?.addEventListener('click',()=>requestAnimationFrame(update));
  $p('decision-map')?.addEventListener('keydown',()=>requestAnimationFrame(update));
  const target=$p('decision-name');
  if(target)new MutationObserver(()=>requestAnimationFrame(update)).observe(target,{childList:true,subtree:true,characterData:true});
  window.pi25CostPerKm = vehicle => {
    const loc = selection();
    const threshold = $p('pi25-evidence').value === 'exploratorio' ? 1 : 3;
    const share = num($p('pi25-public').value);
    if (share === null || share < 0 || share > 100) return null;
    return computeEnergy(vehicle,sourcePrice('gasolina',loc,threshold),sourcePrice('etanol',loc,threshold),share/100);
  };
  $p('pi25-apply-fin').addEventListener('click', () => {
    const loc = selection();
    const threshold = $p('pi25-evidence').value === 'exploratorio' ? 1 : 3;
    const gas = sourcePrice('gasolina',loc,threshold).price;
    const eth = sourcePrice('etanol',loc,threshold).price;
    const pct = num($p('pi25-public').value);
    if (!(gas>0 && eth>0) || pct===null || pct<0 || pct>100) return;
    const gasolineInput=$p('fin-gas-price'),ethanolInput=$p('fin-eth-price'),shareInput=$p('fin-public-share');
    if(!gasolineInput || !ethanolInput || !shareInput)return;
    gasolineInput.value=gas;ethanolInput.value=eth;shareInput.value=pct;
    if(typeof renderFinance==='function')renderFinance();
    document.getElementById('simulador')?.scrollIntoView({behavior:'smooth'});
    if(typeof toast==='function')toast('Preços do recorte aplicados como hipótese no simulador');
  });
  requestAnimationFrame(update);
})();
