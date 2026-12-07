# Inventário de dados — PI06

## 1. Objetivo

Este documento apresenta as principais fontes de dados utilizadas no Projeto Integrador, seus conteúdos, períodos de referência e cuidados metodológicos.

O projeto utiliza dados secundários obtidos em bases públicas, portais oficiais e APIs. Não foi realizada coleta direta com motoristas.

## 2. Fontes utilizadas

| Fonte | Dados utilizados | Referência e periodicidade |
|---|---|---|
| Metrô — Pesquisa OD | Viagens, origens, destinos, horários e zonas | Pesquisa OD 2023; levantamento específico |
| ANP | Preços de gasolina e etanol | Levantamentos periódicos, com referência semanal |
| ANEEL | Tarifas de energia elétrica | Tarifas com períodos de vigência definidos |
| SENATRAN | Frota de veículos por município e características | Arquivos mensais, conforme publicação |
| FIPE | Preços de referência de veículos | Consultas à API por mês de referência |
| INMETRO | Consumo e eficiência energética | Registros por modelo e versão, conforme catálogo |
| Uber | Modelos, categorias e referências de locação | Consulta às informações disponíveis no período |
| Open Charge Map | Localização e cadastro de eletropostos | Consulta pontual à API |
| IBGE | Informações territoriais e municipais | Conforme edição dos arquivos |
| GeoSampa | Referências cartográficas municipais | Conforme dados geográficos disponíveis |
| ABVE | Informações sobre o mercado de eletrificados | Conforme publicações disponíveis |

## 3. Períodos e atualização

As bases possuem diferentes periodicidades e não foram consultadas continuamente em tempo real.

O desenvolvimento começou aproximadamente em agosto de 2026. Durante o projeto, a equipe procurou utilizar as versões mais recentes disponíveis de cada fonte.

Quando novas publicações eram disponibilizadas, os arquivos eram consultados ou baixados novamente e as etapas de tratamento e geração das tabelas eram reexecutadas.

As versões anteriores também foram preservadas como histórico de trabalho. A versão utilizada na análise final depende da disponibilidade de cada fonte, com referências que podem chegar a outubro ou novembro de 2026, sem que todas tenham necessariamente o mesmo período.

## 4. Consultas por API

### FIPE

A API foi utilizada para consultar preços de referência de veículos por marca, modelo, ano e período de referência.

As consultas respeitaram os limites de acesso disponíveis. A coleta não representa atualização automática semanal do relatório.

A cobertura obtida é parcial e deve ser identificada como tal.

### Open Charge Map

A API foi consultada para obter registros de pontos de recarga elétrica.

Os resultados representam os registros disponíveis no momento da consulta, não um monitoramento contínuo da disponibilidade dos eletropostos.

## 5. Tratamento dos dados

O fluxo geral foi:

1. Obtenção dos arquivos ou consultas às APIs.
2. Preservação das bases originais.
3. Limpeza e organização.
4. Padronização de nomes, tipos e unidades.
5. Integração de fontes compatíveis.
6. Geração de tabelas CSV para utilização na análise e visualização.

Nem todas as fontes possuem a mesma granularidade ou período de referência. As integrações devem respeitar as chaves e os níveis de detalhe de cada base.

## 6. Limitações

- A Pesquisa OD 2023 não identifica exclusivamente viagens da Uber.
- Os dados SENATRAN não representam exclusivamente veículos utilizados em aplicativos.
- Os preços FIPE possuem cobertura parcial.
- O cadastro de eletropostos não comprova disponibilidade operacional.
- Os registros do INMETRO devem ser associados à versão correta do veículo.
- As fontes podem apresentar períodos diferentes entre si.

## 7. Natureza das informações

As informações do projeto podem ser classificadas como:

- **Observadas:** publicadas diretamente pelas fontes.
- **Derivadas:** calculadas a partir dos dados originais.
- **Simuladas:** produzidas por hipóteses e parâmetros editáveis.
- **Pendentes:** informações sem cobertura ou correspondência suficiente.

Essa distinção é fundamental para interpretar corretamente os resultados.