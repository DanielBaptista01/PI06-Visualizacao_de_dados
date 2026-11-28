"""Testes independentes de empacotamento e navegador (mapa sintético só para QA)."""
from pathlib import Path
import json
import sys
import tempfile
import unittest

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from instalar_v26 import upgrade_to_251,patch_model,install


def make_html_synthetic():
    names={1:('Santana',71,'Santana'),2:('Moema',53,'Moema'),3:('Santo Amaro',72,'Santo Amaro'),4:('Interlagos',23,'Cidade Dutra')}
    z=[]
    for i in range(1,344):
        n,did,d=names.get(i,(f'Zona OD {i}',(i%96)+1,f'Distrito {(i%96)+1}'))
        z.append({'zona_od_id':i,'zona_nome':n,'distrito_od_id':did,'distrito_nome':d,'regiao_sp':'Sul' if i%2 else 'Norte','pontos_ocm_cadastrados':i%7})
    energy=[];models={
       'Gasolina':[('FIAT','MOBI',.405),('FIAT','ARGO',.44),('CHEVROLET','ONIX',.42),('VW','TERA',.47),('VW','NIVUS',.48),('VW','POLO',.46),('HYUNDAI','HB20',.414),('RENAULT','KWID',.43),('TOYOTA','COROLLA',.51)],
       'Híbrido':[('TOYOTA','COROLLA',.35),('TOYOTA','COROLLA CROSS',.38),('HYUNDAI','KONA',.345),('KIA','NIRO',.347),('HONDA','CIVIC HYBRID',.35),('TOYOTA','YARIS CROSS',.38)],
       'Elétrico':[('BYD','DOLPHIN MINI',.095),('BYD','DOLPHIN',.11),('RENAULT','E-KWID',.108),('GEELY','EX2',.095),('MG','MG4',.097),('CHEVROLET','SPARK EUV',.12)]
    }
    i=0
    for group,items in models.items():
        for brand,name,cost in items:
            i+=1;energy.append({'grupo_interface':group,'tecnologia':'Hibrido' if group=='Híbrido' else 'Eletrico' if group=='Elétrico' else 'Combustao','marca_inmetro':brand,'modelo_inmetro':name,'versao_inmetro':'A','modalidade':'eletricidade' if group=='Elétrico' else 'etanol' if group=='Gasolina' else 'gasolina','custo_energia_rs_km':cost,'inmetro_id':i})
    regional={'municipal':{'gasolina':6.34219,'etanol':4.08995},'data_inicio':'2026-11-08','data_fim':'2026-11-14','bairro':{'SANTANA':{'gasolina':{'preco':5.99,'n_postos':3},'etanol':{'preco':3.82,'n_postos':3}},'MOEMA':{'gasolina':{'preco':6.80,'n_postos':2}},'SANTO AMARO':{'gasolina':{'preco':6.59,'n_postos':2}},'INTERLAGOS':{'gasolina':{'preco':6.19,'n_postos':1}}}}
    data={'zones':z,'distritos':[],'energia':energy,'regionalFuel':regional,'financialSources':{'reference':{'gasoline':6.34219,'ethanol':4.08995,'home_kwh':.78938,'public_kwh':2.1,'maintenance_km':.1,'tires_km':.03},'fipe':[{'brand':'FIAT','model':'Mobi Like','year':2024,'price':48500,'reference':'nov/2026'},{'brand':'Chevrolet','model':'Onix LT','year':2024,'price':69000,'reference':'nov/2026'}],'offers':[{'vehicle':'Fiat Mobi','company':'Locadora de teste','monthly':2450,'date':'2026-11-07'}]}}
    cells=[]
    for i in range(1,344):
        row=(i-1)//21;col=(i-1)%21
        cells.append(f'<rect tabindex="0" role="button" data-zone="{i}" x="{col*43}" y="{row*28}" width="39" height="25" fill="#19434a" stroke="#5aada1"><title>Zona {i}</title></rect>')
    def datajson(x):return json.dumps(x,ensure_ascii=False).replace('<','\\u003c')
    html=f'''<!DOCTYPE html><html lang="pt-BR"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>
        *{{box-sizing:border-box}}html{{scroll-behavior:smooth}}body{{margin:0;padding:18px;background:#090e16;color:#f2f7f8;font-family:Arial,sans-serif}}.container{{max-width:1180px;margin:0 auto}}svg{{width:100%;max-height:250px}}.btn{{padding:10px 14px;border-radius:8px;background:#173a41;color:#e8f9ef;border:1px solid #3d7970;cursor:pointer}}.primary{{background:#77dbb8;color:#122}}.field{{display:flex;flex-direction:column}}.box{{border:1px solid #426575;border-radius:10px;padding:15px;margin:10px 0}}.mobile-list{{margin:10px 0}}
        </style><style>{(HERE/'painel_v26.css').read_text()}</style></head><body><div class="container"><h1>Teste sintético · 343 zonas OD simuladas</h1><p>NÃO PUBLICAR: geometrias e perfis são sintéticos para validar o comportamento de navegação.</p>
        <div class="box"><label>Região <select id="decision-region"><option value="">Todas</option><option>Sul</option><option>Norte</option></select></label><label>Distrito <select id="decision-district"><option value="">Todos</option></select></label><label>Buscar <input id="decision-search" /></label><h3 id="decision-name">São Paulo</h3><div id="decision-map"><svg viewBox="0 0 903 476">{''.join(cells)}</svg></div></div>
        {(HERE/'painel_v26.html').read_text()}
        <div id="simulador" class="box"><h3>Simulador financeiro detalhado (demonstração)</h3><select id="fin-vehicle"></select><select id="fin-regime"><option value="proprio">Próprio</option><option value="alugado">Alugado</option></select><input id="fin-km"><input id="fin-revenue"><input id="fin-gas-price"><input id="fin-eth-price"><input id="fin-public-share"><p id="fin-updated">—</p></div></div>
        <script>const DATA={datajson(data)};const energy=DATA.energia;const districts=DATA.distritos;const zones=DATA.zones;let decisionZone=null;let selectedZone=null;function simKey(v){{return v.inmetro_id+'|'+v.modalidade}};let originalUpdates=0;function decisionRenderCompare(){{originalUpdates++}}function renderFinance(){{document.getElementById('fin-updated').textContent='Atualizado '+document.getElementById('fin-vehicle').value}}function financialRegime(){{renderFinance()}};</script>
        <script>{(HERE/'painel_v26.js').read_text()}</script>
        <script>const map=document.getElementById('decision-map');map.addEventListener('click',e=>{{let rect=e.target.closest('[data-zone]');if(!rect)return;let z=zones.find(x=>x.zona_od_id===+rect.dataset.zone);decisionZone=z;selectedZone=z;document.getElementById('decision-name').textContent=z.zona_nome+' · Zona OD '+z.zona_od_id;}});map.addEventListener('keydown',e=>{{let rect=e.target.closest('[data-zone]');if(rect&&e.key==='Enter')rect.click()}});document.getElementById('fin-vehicle').innerHTML=energy.map(e=>`<option value="${{simKey(e)}}">${{e.modelo_inmetro}}</option>`).join('');</script></body></html>'''
    return html


class InstallerTest(unittest.TestCase):
    def test_transformacao_da_v24_ate_v26(self):
        old='''<html><head></head><body><div id="decision-map"></div><div id="decision-winner"></div>
         <div class="card" style="margin-top:18px"><div class="section-head">c</div></div>
         <script>let per=e?n(e.custo_energia_rs_km):null;</script><script id="pi06-data">__PI06_DATA__</script></body></html>'''
        builder="import sys\nobj={'financialSources':financial_sources(root)}\n'other'\n'apresentacao_PI06_capital_v24.html'\n"
        mid,b=upgrade_to_251(old,builder)
        self.assertIn('PI06 v2.5.1:',mid)
        self.assertIn('apresentacao_PI06_capital_v251.html',b)
        after=patch_model(mid,(HERE/'painel_v26.css').read_text(),(HERE/'painel_v26.html').read_text(),(HERE/'painel_v26.js').read_text())
        self.assertIn('id="pi26"',after)
        self.assertNotIn('id="pi25"',after)
        self.assertNotIn('/* PI06 v2.5.1:',after)
        self.assertIn('window.pi26CostPerKm',after)
        self.assertIn('PI06 v2.6:',after)
    def test_instalacao_nao_destrutiva(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);base=root/'PI06_site_html_v251';base.mkdir()
            mid,b=upgrade_to_251('''<html><head></head><body><div id="decision-map"></div><div id="decision-winner"></div><div class="card" style="margin-top:18px"><div class="section-head"></div></div><script>let per=e?n(e.custo_energia_rs_km):null;</script><script>__PI06_DATA__</script></body></html>''',"import sys\nobj={'financialSources':financial_sources(root)}\n'apresentacao_PI06_capital_v24.html'\n")
            (base/'modelo.html').write_text(mid);(base/'preparar_site_offline.py').write_text(b);(root/'regioes_sp_2025.csv').write_text('a,b\n1,2\n')
            folder=install(root)
            self.assertTrue((folder/'regionais_v25.py').is_file())
            self.assertIn('v26.html',(folder/'preparar_site_offline.py').read_text())
            self.assertIn('id="pi26"',(folder/'modelo.html').read_text())
            self.assertEqual((base/'modelo.html').read_text(),mid)
            with self.assertRaises(FileExistsError):install(root)

if __name__=='__main__':unittest.main()
