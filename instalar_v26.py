r"""Instala v2.6 sem sobrescrever as versões antigas.

Na raiz do projeto PI06, após extrair o ZIP:
  python .\PI06_atualizacao_v26\instalar_v26.py
  python .\PI06_site_html_v26\preparar_site_offline.py
  Start-Process .\apresentacao_PI06_capital_v26.html

Aceita como origem uma pasta PI06_site_html_v251, v25, v24 ou arquivos v2.4
na raiz do projeto / dados_analiticos, verificando os marcadores antes de alterar.
"""
from __future__ import annotations
import argparse
from pathlib import Path
import shutil
from compat.installer_v25 import patch_source as patch25, patch_builder as builder25
from compat.installer_v251 import patch_model as patch251

HERE=Path(__file__).resolve().parent
NAME='PI06_site_html_v26'
COMPAT=HERE/'compat'


def patch_model(text: str, css: str, html: str, js: str) -> str:
    if 'id="pi26"' in text:
        raise ValueError('A extensão v2.6 já existe neste modelo')
    start='<div class="pi25-panel" id="pi25"'
    end='<div class="card" style="margin-top:18px"><div class="section-head"'
    if text.count(start)!=1 or text.count(end)!=1 or text.find(start)>text.find(end):
        raise ValueError('Modelo base incompatível: não localizei exatamente o bloco regional v2.5.1')
    a=text.index(start);b=text.index(end,a)
    text=text[:a]+html.strip()+'\n  '+text[b:]
    old_js='/* PI06 v2.5.1:'
    if text.count(old_js)!=1:
        raise ValueError('Não encontrei o script da v2.5.1: revise a origem')
    j=text.index(old_js);stop=text.index('</script>',j)
    script_start=text.rfind('<script',0,j)
    if script_start<0 or text.find('>',script_start)>j:
        raise ValueError('Não consegui delimitar o script v2.5.1')
    text=text[:script_start]+text[stop+len('</script>'):]
    if 'window.pi25CostPerKm' not in text:
        raise ValueError('A função de preço regional da v2.5 não foi localizada na comparação original')
    text=text.replace('window.pi25CostPerKm','window.pi26CostPerKm')
    if '</head>' not in text or '</body>' not in text:
        raise ValueError('Modelo HTML incompleto')
    text=text.replace('</head>','<style>\n'+css.strip()+'\n</style>\n</head>',1)
    idx=text.lower().rfind('</body>')
    text=text[:idx]+'<script>\n'+js.strip()+'\n</script>\n'+text[idx:]
    text=text.replace('capital_v251.html','capital_v26.html')
    text=text.replace(' | v2.5.1</title>',' | v2.6</title>')
    return text


def read_compat(name):return (COMPAT/name).read_text(encoding='utf-8')

def upgrade_to_251(model: str,builder: str):
    # Aplicar apenas as etapas ausentes, mantendo todo o site original.
    if 'id="pi25"' not in model:
        model=patch25(model,read_compat('regional_v25.css'),read_compat('regional_v25.html'),read_compat('regional_v25.js'))
        builder=builder25(builder)
    if '/* PI06 v2.5.1:' not in model:
        model=patch251(model,read_compat('regional_v251.html'),read_compat('regional_v251.css'),read_compat('regional_v251.js'))
        if 'apresentacao_PI06_capital_v25.html' in builder:
            builder=builder.replace('apresentacao_PI06_capital_v25.html','apresentacao_PI06_capital_v251.html')
    if 'apresentacao_PI06_capital_v24.html' in builder:
        # Proteção para projeto com nome v24 e HTML que já recebeu correção.
        builder=builder.replace('apresentacao_PI06_capital_v24.html','apresentacao_PI06_capital_v251.html')
    if 'apresentacao_PI06_capital_v251.html' not in builder:
        raise ValueError('Não reconheci o parâmetro padrão --saida do gerador; revise a versão antes de atualizar')
    return model,builder

def install(root: Path) -> Path:
    root=root.resolve()
    sources=[root/'PI06_site_html_v251',root/'PI06_site_html_v25',root/'PI06_site_html_v24',root,root/'dados_analiticos']
    base=next((p for p in sources if (p/'modelo.html').is_file() and (p/'preparar_site_offline.py').is_file()),None)
    if base is None:
        raise FileNotFoundError('Não encontrei modelo.html e preparar_site_offline.py. Confira os arquivos no projeto e execute na pasta raiz.')
    dst=root/NAME
    if dst.exists():
        raise FileExistsError(f'{dst} já existe; não sobrescrevi uma versão anterior. Renomeie a pasta existente se quiser reinstalar.')
    model=(base/'modelo.html').read_text(encoding='utf-8')
    builder=(base/'preparar_site_offline.py').read_text(encoding='utf-8')
    model,builder=upgrade_to_251(model,builder)
    patched=patch_model(model,(HERE/'painel_v26.css').read_text(encoding='utf-8'),(HERE/'painel_v26.html').read_text(encoding='utf-8'),(HERE/'painel_v26.js').read_text(encoding='utf-8'))
    builder=builder.replace('apresentacao_PI06_capital_v251.html','apresentacao_PI06_capital_v26.html')
    path_region=next((p/'regioes_sp_2025.csv' for p in (base,root,root/'dados_analiticos') if (p/'regioes_sp_2025.csv').is_file()),None)
    if path_region is None:raise FileNotFoundError('Falta regioes_sp_2025.csv, essencial ao recorte da capital')
    # Copia apenas os arquivos da apresentação — nunca os dados pesados da raiz.
    dst.mkdir(parents=True)
    try:
        (dst/'modelo.html').write_text(patched,encoding='utf-8')
        (dst/'preparar_site_offline.py').write_text(builder,encoding='utf-8')
        shutil.copy2(path_region,dst/'regioes_sp_2025.csv')
        src_reg=base/'regionais_v25.py'
        shutil.copy2(src_reg if src_reg.is_file() else COMPAT/'regionais_v25.py',dst/'regionais_v25.py')
        for dir_ in (base/'assets',root/'assets',root/'dados_analiticos'/'assets'):
            if dir_.is_dir():shutil.copytree(dir_,dst/'assets');break
    except Exception:
        shutil.rmtree(dst,ignore_errors=True)
        raise
    print('OK — versão 2.6 criada:',dst)
    print('Origem preservada:',base)
    print('Execute: python .\\PI06_site_html_v26\\preparar_site_offline.py')
    print('Depois abra: .\\apresentacao_PI06_capital_v26.html')
    return dst

def main():
    ap=argparse.ArgumentParser(description='Atualização isolada PI06 BI visual 2.6')
    ap.add_argument('--raiz',type=Path,default=Path.cwd(),help='Diretório raiz do repositório PI06')
    args=ap.parse_args()
    try:install(args.raiz)
    except (ValueError,FileNotFoundError,FileExistsError) as ex:raise SystemExit('ERRO: '+str(ex)) from None

if __name__=='__main__':main()
