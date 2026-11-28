"""Instala extensão v2.5 ao lado dos arquivos v2.4, sem sobrescrevê-los.

Rodar a partir da raiz do repositório PI06 após extrair este pacote:
  python PI06_atualizacao_v25/instalar_v25.py
  python PI06_site_html_v25/preparar_site_offline.py
"""
from __future__ import annotations
from pathlib import Path
import shutil
import sys

HERE = Path(__file__).resolve().parent


def patch_source(source: str, ext_css: str, ext_html: str, ext_js: str) -> str:
    if 'id="pi25"' in source:
        raise ValueError('O modelo já possui a atualização regional v2.5; não aplicar duas vezes')
    markers = [
        '<div class="card" style="margin-top:18px"><div class="section-head"',
        '</head>', '</body>', 'id="decision-map"', 'id="decision-winner"',
    ]
    missing = [m for m in markers if m not in source]
    if missing:
        raise ValueError('modelo.html incompatível, marcadores ausentes: '+repr(missing))
    marker = '<div class="card" style="margin-top:18px"><div class="section-head"'
    s = source.replace(marker,ext_html+'\n  '+marker,1)
    old_per='per=e?n(e.custo_energia_rs_km):null;'
    if s.count(old_per)!=1:
        raise ValueError('Comparador financeiro original não encontrado para atualizar com preço regional')
    s=s.replace(old_per,"per=e?(typeof window.pi25CostPerKm==='function'?window.pi25CostPerKm(e):n(e.custo_energia_rs_km)):null;",1)
    s = s.replace('</head>', '<style>\n'+ext_css+'\n</style>\n</head>',1)
    # O script é adicionado DEPOIS dos handlers originais, sem alterar o mapa existente.
    i=s.lower().rfind('</body>')
    s=s[:i]+'<script>\n'+ext_js+'\n</script>\n'+s[i:]
    s=s.replace('capita_v24.html','capita_v25.html').replace('capital_v24.html','capital_v25.html')
    s=s.replace(' | v2.4',' | v2.5')
    return s


def patch_builder(source: str) -> str:
    if 'regional_price_data(root)' in source:
        raise ValueError('O gerador já possui a atualização v2.5')
    start = 'import sys\n'
    if start not in source:
        raise ValueError('Gerador v2.4 incompatível: import sys não encontrado')
    source = source.replace(start, start+'from regionais_v25 import regional_price_data\n',1)
    before="'financialSources':financial_sources(root)}"
    after="'financialSources':financial_sources(root),\n         'regionalFuel':regional_price_data(root)}"
    if source.count(before)!=1:
        raise ValueError('Gerador v2.4 incompatível: objeto de saída não encontrado exatamente uma vez')
    source=source.replace(before,after,1)
    source=source.replace('apresentacao_PI06_capital_v24.html','apresentacao_PI06_capital_v25.html')
    return source


def main(root: Path | None = None):
    root = (root or HERE.parent).resolve()
    bases=[root,root/'dados_analiticos',root/'PI06_site_html_v24']
    base=next((p for p in bases if (p/'modelo.html').is_file() and (p/'preparar_site_offline.py').is_file()),None)
    if base is None:
        raise FileNotFoundError('Não localizei modelo.html e preparar_site_offline.py v2.4. Execute na raiz do PI06 após atualizar o GitHub.')
    target=root/'PI06_site_html_v25'
    target.mkdir(parents=True,exist_ok=True)
    for p in ('regionais_v25.py',):
        shutil.copy2(HERE/p,target/p)
    for path in ['regioes_sp_2025.csv']:
        src = next((q/path for q in (base,root,root/'dados_analiticos') if (q/path).is_file()), None)
        if src is None:
            raise FileNotFoundError('Falta '+path+' (versão v2.4)')
        shutil.copy2(src,target/path)
    for srcdir in (base/'assets',root/'assets'):
        if srcdir.is_dir():
            shutil.copytree(srcdir,target/'assets',dirs_exist_ok=True)
            break
    model=patch_source((base/'modelo.html').read_text(encoding='utf-8'),
                       (HERE/'regional_v25.css').read_text(encoding='utf-8'),
                       (HERE/'regional_v25.html').read_text(encoding='utf-8'),
                       (HERE/'regional_v25.js').read_text(encoding='utf-8'))
    (target/'modelo.html').write_text(model,encoding='utf-8')
    builder=patch_builder((base/'preparar_site_offline.py').read_text(encoding='utf-8'))
    (target/'preparar_site_offline.py').write_text(builder,encoding='utf-8')
    print('Nova versão criada:',target)
    print('A versão anterior permanece intacta em:',base)
    print('Execute: python PI06_site_html_v25/preparar_site_offline.py')


if __name__ == '__main__':
    try:
        main()
    except (ValueError,FileNotFoundError) as err:
        print('ERRO: '+str(err),file=sys.stderr)
        sys.exit(2)
