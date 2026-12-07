# Cenários analíticos e estrutura de dados — PI06

## 1. Objetivo

Este documento descreve a organização dos indicadores utilizados na visualização, as relações entre as fontes e os cuidados necessários para interpretar os resultados.

O projeto trabalha com dois conjuntos principais de informações:

1. Mobilidade territorial, baseada na Pesquisa OD 2023.
2. Análise econômica, baseada em dados de veículos, energia e hipóteses de custos.

Esses conjuntos são apresentados de forma complementar, sem pressupor relações geográficas que não estejam comprovadas pelas fontes.

## 2. Cenários de análise

### A. Mobilidade territorial

Utiliza a Pesquisa OD 2023 para explorar:

- Distribuição de viagens por origem.
- Distribuição de viagens por destino.
- Fluxos entre zonas.
- Faixas horárias.
- Indicadores de deslocamento.

### B. Consumo energético

Compara tecnologias e versões de veículos utilizando informações do INMETRO, ANP e ANEEL.

Os resultados incluem custo energético por quilômetro e cenários de utilização mensal.

### C. Custos do motorista

Considera despesas como:

- Combustível ou eletricidade.
- Manutenção.
- Pneus.
- Seguro.
- IPVA.
- Licenciamento.
- Depreciação.
- Aluguel.
- Outras despesas.

A receita é um parâmetro editável, pois não existe uma base observacional de ganhos por zona OD.

### D. Comparação regional

A visualização permite explorar diferentes regiões e cenários.

Quando os resultados econômicos são apresentados por zona, devem ser interpretados como hipóteses demonstrativas, e não como diferenças de lucro comprovadas entre bairros.

### E. Recarga elétrica

Os registros do Open Charge Map permitem visualizar pontos cadastrados de recarga.

A existência de um registro não comprova disponibilidade, funcionamento ou preço atualizado.

## 3. Granularidade e integração

As fontes devem manter suas próprias unidades de análise:

| Informação | Granularidade |
|---|---|
| Pesquisa OD | Zona, origem, destino e faixa horária |
| ANP | Posto, produto, município e período |
| ANEEL | Distribuidora, tarifa e vigência |
| FIPE | Marca, modelo, versão, ano e mês de referência |
| INMETRO | Modelo, versão e modalidade de energia |
| SENATRAN | Município e dimensões publicadas da frota |
| Open Charge Map | Ponto georreferenciado |

Não se deve realizar junções apenas por semelhança de nomes quando não houver correspondência validada.

## 4. Natureza dos indicadores

Os indicadores podem ser:

- Observados: publicados diretamente pelas fontes.
- Derivados: calculados a partir de dados observados.
- Simulados: calculados a partir de premissas editáveis.
- Pendentes: sem informação suficiente para cálculo confiável.

## 5. PostgreSQL/PostGIS e API

O repositório mantém scripts SQL e documentação de arquitetura para uma possível organização dos dados em PostgreSQL/PostGIS.

Essa estrutura é complementar à entrega visual em HTML.

A presença de scripts SQL ou especificações de endpoints não comprova que o banco esteja populado ou que uma API esteja operacional.

## 6. Cuidados metodológicos

- Não multiplicar viagens OD expandidas por lucro hipotético para estimar ganhos totais por zona.
- Não associar automaticamente preços FIPE a consumo INMETRO sem correspondência validada.
- Não interpretar frota municipal como frota de aplicativos.
- Não considerar pontos cadastrados como eletropostos necessariamente disponíveis.
- Não apresentar cenários simulados como resultados financeiros observados.