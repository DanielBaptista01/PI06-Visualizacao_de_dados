from pathlib import Path
import csv
import tempfile
import unittest
from regionais_v25 import regional_price_data
from instalar_v25 import patch_source,patch_builder


def csv_out(path, fields, rows):
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)


class TestV25(unittest.TestCase):
    def test_precos_bairro_e_fallback(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            csv_out(root/'dados_limpos/03_ANP_PRECOS_CAPITAL_NOV2026.csv',
                    ['municipio','produto','preco_medio_rs_litro','periodo_inicio','periodo_fim'],[
                {'municipio':'SAO PAULO','produto':'GASOLINA COMUM','preco_medio_rs_litro':'6.34','periodo_inicio':'2026-11-08','periodo_fim':'2026-11-14'},
                {'municipio':'SAO PAULO','produto':'ETANOL','preco_medio_rs_litro':'4.09','periodo_inicio':'2026-11-08','periodo_fim':'2026-11-14'},
            ])
            rows=[]
            for bairro,prices in [('SANTO AMARO',[6.49,6.69]),('INTERLAGOS',[6.19]),('JABAQUARA',[6.39,6.49,6.59])]:
                for j, price in enumerate(prices):
                    rows.append({'cnpj':bairro+str(j),'BAIRRO':bairro,'municipio':'SAO PAULO','produto':'GASOLINA COMUM','preco_rs_litro':str(price), 'periodo_inicio':'2026-11-08','periodo_fim':'2026-11-14'})
                    rows.append({'cnpj':bairro+str(j),'BAIRRO':bairro,'municipio':'SAO PAULO','produto':'ETANOL','preco_rs_litro':str(price*.65),'periodo_inicio':'2026-11-08','periodo_fim':'2026-11-14'})
            rows.append({'cnpj':'xxx','BAIRRO':'JABAQUARA','municipio':'BARUERI','produto':'GASOLINA COMUM','preco_rs_litro':'1.0','periodo_inicio':'2026-11-08','periodo_fim':'2026-11-14'})
            csv_out(root/'dados_limpos/03_ANP_SP_NOV2026.csv',
                    ['cnpj','BAIRRO','municipio','produto','preco_rs_litro','periodo_inicio','periodo_fim'],rows)
            result=regional_price_data(root)
            self.assertEqual(result['bairro']['SANTO AMARO']['gasolina']['n_postos'],2)
            self.assertEqual(result['bairro']['INTERLAGOS']['gasolina']['n_postos'],1)
            self.assertEqual(result['bairro']['JABAQUARA']['gasolina']['n_postos'],3)
            self.assertEqual(result['bairro']['JABAQUARA']['gasolina']['preco'],6.49)
            self.assertEqual(result['municipal']['gasolina'],6.34)
            self.assertEqual(result['bairros_cadastrados'],3)

    def test_patch_nao_sobrescreve_e_injeta_dados(self):
        src='''<html><head></head><body><div id="decision-map"></div><div id="decision-winner"></div><div class="card" style="margin-top:18px"><div class="section-head"></div></div><script>let e=null,per=e?n(e.custo_energia_rs_km):null;</script></body></html>'''
        html=patch_source(src,'.foo{}','<div id="pi25"></div>','void 0;')
        self.assertIn('<div id="pi25">',html)
        self.assertIn('void 0;',html)
        self.assertIn('window.pi25CostPerKm',html)
        self.assertTrue(html.index('id="pi25"')<html.index('margin-top:18px'))
        with self.assertRaises(ValueError):patch_source(html,'.foo{}','<div id="pi25"></div>','void 0;')
        src2='import sys\nobj={\'financialSources\':financial_sources(root)}\n'
        generated=patch_builder(src2)
        self.assertIn("'regionalFuel':regional_price_data(root)",generated)
        self.assertIn('from regionais_v25 import regional_price_data',generated)
        with self.assertRaises(ValueError):patch_builder(generated)

if __name__ == '__main__':unittest.main()
