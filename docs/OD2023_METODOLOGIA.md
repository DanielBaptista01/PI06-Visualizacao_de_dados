# Pesquisa Origem e Destino 2023 — metodologia

## 1. Objetivo

A Pesquisa Origem e Destino 2023, disponibilizada pelo Metrô de São Paulo, foi utilizada para contextualizar os deslocamentos na Região Metropolitana de São Paulo e permitir a exploração territorial das viagens.

A base fornece informações sobre deslocamentos, origens, destinos, horários e zonas.

## 2. Recorte utilizado

O projeto utiliza registros com:

`MODOPRIN = 12`

Esse código corresponde a táxi não convencional/aplicativo. Portanto, não identifica exclusivamente viagens realizadas pela Uber.

O fator `FE_VIA` é utilizado para representar a expansão estatística das viagens.

A soma dos fatores de expansão representa estimativas de viagens, não uma contagem direta de motoristas ou veículos.

## 3. Organização territorial

A referência geográfica possui:

- 527 zonas OD na Região Metropolitana.
- 39 municípios.
- 343 zonas OD no município de São Paulo.
- 96 distritos na capital.

Os códigos municipais utilizados pela Pesquisa OD possuem codificação própria e não devem ser confundidos com códigos IBGE.

## 4. Variáveis principais

| Campo | Significado |
|---|---|
| `MODOPRIN` | Código do modo principal |
| `FE_VIA` | Fator de expansão da viagem |
| `ZONA_O` | Zona de origem |
| `ZONA_D` | Zona de destino |
| `MUNI_O` | Município de origem na codificação OD |
| `MUNI_D` | Município de destino na codificação OD |
| `H_SAIDA` | Horário de saída |
| `DURACAO` | Duração da viagem em minutos |
| `DISTANCIA` | Distância em linha reta, em metros |

## 5. Faixas horárias

Os horários são agrupados em quatro períodos:

- Madrugada: 0h às 5h.
- Manhã: 6h às 11h.
- Tarde: 12h às 17h.
- Noite: 18h às 23h.

Registros com horários ausentes ou inválidos devem permanecer identificados como desconhecidos.

## 6. Tratamento e validação

O processamento envolve:

1. Filtragem dos registros do modo principal utilizado.
2. Conferência das zonas de origem e destino.
3. Integração com a referência territorial.
4. Organização das faixas horárias.
5. Cálculo de indicadores ponderados pelo fator de expansão.
6. Preparação das informações para mapas e gráficos.

As médias ponderadas utilizam o fator de expansão somente entre registros com valores válidos para a variável analisada.

## 7. Cuidados de interpretação

- A Pesquisa OD 2023 não representa exclusivamente viagens Uber.
- Viagens expandidas não equivalem à quantidade de motoristas.
- Distâncias registradas em linha reta não correspondem necessariamente ao percurso realizado nas vias.
- Uma zona sem registros na amostra não deve ser interpretada automaticamente como zona sem deslocamentos.
- Dados OD 2023 e preços econômicos de 2026 possuem períodos diferentes.

## 8. Utilização na visualização

A base permite explorar origens, destinos, distribuição territorial e horários dos deslocamentos.

O mapa possibilita navegar pela Região Metropolitana, pelos municípios, distritos e zonas OD, respeitando a granularidade das informações disponíveis.

Os dados de mobilidade são apresentados separadamente dos cenários econômicos, evitando atribuir ganhos financeiros reais a regiões sem dados observados de receita.