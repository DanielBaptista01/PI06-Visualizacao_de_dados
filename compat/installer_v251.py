r"""Atualização isolada PI06 v2.5.1: corrige comparador sem apagar v2.5.

Na raiz do repositório PI06:
  python .\PI06_v251_correcao_vencedor\instalar_v251.py
  python .\PI06_site_html_v251\preparar_site_offline.py

O instalador lê PI06_site_html_v25/{modelo.html, preparar_site_offline.py},
cria PI06_site_html_v251/ e não altera CSV, dados nem versões anteriores.
"""
from __future__ import annotations
import argparse
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent


def patch_model(content: str, new_html: str, new_css: str, new_js: str) -> str:
    if '/* PI06 v2.5.1:' in content:
        raise ValueError('Este modelo já está atualizado para v2.5.1')
    # Marcadores presentes somente na versão 2.5; não aplicar a templates v2.4.
    html_start = '<div class="pi25-panel" id="pi25"'
    html_end = '<div class="card" style="margin-top:18px"><div class="section-head"'
    css_start = '/* Extensão v2.5:'
    js_start = '/* PI06 v2.5: recomendação CONDICIONAL'
    for key in (html_start, html_end, css_start, js_start, '__PI06_DATA__'):
        if key not in content:
            raise ValueError(f'Modelo v2.5 não compatível: marcador {key!r} ausente')
    i=content.index(html_start)
    j=content.index(html_end, i)
    if j<=i:raise ValueError('Bloco HTML regional mal delimitado')
    content=content[:i]+new_html.strip()+'\n  '+content[j:]
    i=content.index(css_start)
    j=content.index('</style>', i)
    content=content[:i]+new_css.strip()+'\n'+content[j:]
    i=content.index(js_start)
    j=content.index('</script>', i)
    content=content[:i]+new_js.strip()+'\n'+content[j:]
    content=content.replace(' | v2.5</title>', ' | v2.5.1</title>')
    return content


def install(root: Path) -> Path:
    root=root.resolve()
    bases=(root/'PI06_site_html_v25',root/'dados_analiticos'/'PI06_site_html_v25')
    base=next((p for p in bases if (p/'modelo.html').is_file() and (p/'preparar_site_offline.py').is_file()),None)
    if base is None:
        raise FileNotFoundError('Não encontrei PI06_site_html_v25 com modelo.html e preparar_site_offline.py. Gere v2.5 antes de instalar a correção.')
    original=(base/'modelo.html').read_text(encoding='utf-8')
    patched=patch_model(original,
        (HERE/'regional_v251.html').read_text(encoding='utf-8'),
        (HERE/'regional_v251.css').read_text(encoding='utf-8'),
        (HERE/'regional_v251.js').read_text(encoding='utf-8'))
    builder=(base/'preparar_site_offline.py').read_text(encoding='utf-8')
    old='apresentacao_PI06_capital_v25.html'
    if old not in builder:
        raise ValueError('Gerador da v2.5 não reconhecido (nome do arquivo HTML diferente). Não copiei nada.')
    builder=builder.replace(old,'apresentacao_PI06_capital_v251.html')
    target=root/'PI06_site_html_v251'
    if target.exists():
        raise FileExistsError(f'Já existe {target}. Para proteger sua versão atual, não sobrescrevi nada.')
    shutil.copytree(base,target)
    (target/'modelo.html').write_text(patched,encoding='utf-8')
    (target/'preparar_site_offline.py').write_text(builder,encoding='utf-8')
    print('Instalação concluída. Nova versão:',target)
    print('v2.5 preservada:',base)
    print('Para gerar: python .\\PI06_site_html_v251\\preparar_site_offline.py')
    return target


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--raiz',type=Path,default=Path.cwd(),help='Pasta principal do repositório')
    args=ap.parse_args()
    try:install(args.raiz)
    except (ValueError, FileNotFoundError, FileExistsError) as exc:
        raise SystemExit(f'ERRO: {exc}') from None


if __name__ == '__main__':main()
