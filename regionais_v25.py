"""Preços ANP por BAIRRO declarado no cadastro do posto: jamais geometria por Zona OD.

Somente observações de GASOLINA COMUM e ETANOL da mesma semana municipal.
Uma amostra de um ou dois postos NÃO deve ser chamada de preço médio distrital.
"""
from __future__ import annotations
from collections import defaultdict
import csv
import math
from pathlib import Path
import re
import statistics
import unicodedata


def normalize(text: object) -> str:
    s = unicodedata.normalize('NFD', str(text or ''))
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').upper()
    return re.sub(r'[^A-Z0-9]+', ' ', s).strip()


def number(raw) -> float | None:
    try:
        f = float(str(raw).strip().replace(',', '.'))
        return f if math.isfinite(f) and 0 < f < 25 else None
    except (ValueError, TypeError):
        return None


def regional_price_data(root: Path) -> dict:
    """Leitura com csv.DictReader respeitando aspas, CEP/ruas e vírgulas.

    Rótulos de BAIRRO não provam correspondência cartográfica com distritos
    OD nem com zonas. Indicar sempre origem e contagem amostral.
    """
    root = Path(root)
    period_file = root / 'dados_limpos/03_ANP_PRECOS_CAPITAL_NOV2026.csv'
    observations = root / 'dados_limpos/03_ANP_SP_NOV2026.csv'
    prices = {}
    with period_file.open(encoding='utf-8-sig', newline='') as f:
        for row in csv.DictReader(f):
            if normalize(row.get('municipio')) != 'SAO PAULO':
                continue
            prod = normalize(row.get('produto'))
            group = {'GASOLINA COMUM': 'gasolina', 'ETANOL': 'etanol'}.get(prod)
            if group:
                if group in prices:
                    raise ValueError(f'ANP capital: duplicata para {prod}')
                val = number(row.get('preco_medio_rs_litro'))
                if val is None:
                    raise ValueError(f'ANP capital: preço inválido para {prod}')
                prices[group] = val
                prices['periodo'] = [row.get('periodo_inicio'), row.get('periodo_fim')]
    if set(prices).difference({'gasolina', 'etanol', 'periodo'}) or not {'gasolina', 'etanol'} <= set(prices):
        raise ValueError('Referências municipais ANP incompletas')
    groups: dict[str, dict[str, dict[str, float]]] = defaultdict(lambda: defaultdict(dict))
    skipped = 0
    with observations.open(encoding='utf-8-sig', newline='') as f:
        needed = {'cnpj', 'BAIRRO', 'municipio', 'produto', 'preco_rs_litro', 'periodo_inicio', 'periodo_fim'}
        reader = csv.DictReader(f)
        if not needed <= set(reader.fieldnames or []):
            raise ValueError('CSV ANP sem colunas: ' + str(sorted(needed-set(reader.fieldnames or []))))
        for row in reader:
            if normalize(row.get('municipio')) != 'SAO PAULO':
                continue
            if [row.get('periodo_inicio'), row.get('periodo_fim')] != prices['periodo']:
                skipped += 1
                continue
            bairro = normalize(row.get('BAIRRO'))
            prod = {'GASOLINA COMUM': 'gasolina', 'ETANOL': 'etanol'}.get(normalize(row.get('produto')))
            val = number(row.get('preco_rs_litro'))
            cnpj = re.sub(r'\D', '', row.get('cnpj') or '')
            if not bairro or not prod or val is None or not cnpj:
                skipped += 1
                continue
            # Um único valor por CNPJ e produto; nunca duplicar posto no denominador.
            groups[bairro][prod][cnpj] = val
    out = {}
    for bairro, types in groups.items():
        vals = {}
        for prod in ('gasolina', 'etanol'):
            observed = list(types.get(prod, {}).values())
            if observed:
                vals[prod] = {'preco': round(statistics.mean(observed), 4),
                              'n_postos': len(observed),
                              'min': round(min(observed), 4), 'max': round(max(observed), 4)}
        if vals:
            out[bairro] = vals
    return {
        'fonte': 'ANP, preços por posto; BAIRRO textual fornecido no cadastro',
        'territorio': 'Município de São Paulo',
        'data_inicio': prices['periodo'][0], 'data_fim': prices['periodo'][1],
        'municipal': {'gasolina': prices['gasolina'], 'etanol': prices['etanol']},
        'bairro': out, 'bairros_cadastrados': len(out), 'observacoes_descartadas': skipped,
        'aviso': 'Bairro textual não equivale a Zona OD nem a distrito oficial. Média amostral dos postos identificados, não preço de todos os postos.'
    }
