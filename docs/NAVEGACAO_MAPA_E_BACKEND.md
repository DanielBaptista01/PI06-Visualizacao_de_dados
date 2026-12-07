# Navegação do mapa interativo — PI06

## 1. Objetivo

O mapa interativo permite explorar os deslocamentos registrados na Pesquisa Origem e Destino 2023, observando sua distribuição territorial na Região Metropolitana de São Paulo.

O foco de detalhamento é o município de São Paulo.

## 2. Organização territorial

A estrutura geográfica utilizada possui:

- 39 municípios da Região Metropolitana.
- 527 zonas OD no total.
- 343 zonas OD no município de São Paulo.
- 96 distritos na capital.

## 3. Navegação

O usuário pode explorar o mapa por meio de:

1. Seleção de município.
2. Seleção de região ou distrito.
3. Seleção de zona OD.
4. Consulta de origens e destinos.
5. Aplicação de filtros de horário.
6. Pesquisa e aproximação do mapa.

Os filtros permitem observar diferentes recortes da mobilidade.

## 4. Indicadores apresentados

Conforme a disponibilidade dos dados, podem ser apresentados:

- Viagens de origem.
- Viagens de destino.
- Fluxos entre zonas.
- Distribuição por período do dia.
- Indicadores de duração e distância.
- Informações territoriais complementares.

Os valores expandidos da Pesquisa OD são estimativas estatísticas, não contagens diretas de veículos.

## 5. Interpretação

A variável `MODOPRIN = 12` representa táxi não convencional/aplicativo, e não exclusivamente Uber.

A distância disponibilizada na pesquisa é em linha reta, não necessariamente a distância percorrida pelas vias.

Zonas sem observações na amostra não devem ser interpretadas automaticamente como zonas sem deslocamentos.

## 6. Relação com o simulador econômico

O mapa territorial e o simulador econômico possuem finalidades complementares.

O primeiro apresenta informações de mobilidade observadas na Pesquisa OD 2023.

O segundo permite comparar custos e resultados financeiros simulados a partir de parâmetros editáveis.

A seleção de uma zona não significa que exista uma receita ou lucro real de motoristas medido naquela região.

## 7. Observação técnica

O relatório v2.6 utiliza visualização HTML, CSS e JavaScript.

A documentação de possíveis endpoints e integrações com PostgreSQL/PostGIS representa uma arquitetura complementar, não uma API operacional obrigatória para abrir o relatório.