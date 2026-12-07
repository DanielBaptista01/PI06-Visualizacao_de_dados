# PI06 — Visualização de Dados

## Mobilidade, energia e viabilidade econômica de veículos para motoristas de aplicativo em São Paulo

Projeto Integrador desenvolvido por **Daniel Santos Batista** e **Isaías Maia de Oliveira**.

O projeto investiga a viabilidade econômica de diferentes tecnologias de veículos utilizados por motoristas de aplicativos, comparando veículos a combustão/flex, híbridos convencionais e elétricos.

A entrega visual é uma aplicação interativa em HTML, com mapas, indicadores de mobilidade, filtros territoriais e simuladores de custos.

**Versão de referência: v2.6**

## Objetivo e pergunta de pesquisa

A pergunta central do projeto é:

**Considerando os custos de utilização, energia, manutenção e propriedade, qual tecnologia ou modelo de veículo pode apresentar maior viabilidade econômica para um motorista de aplicativo na cidade de São Paulo?**

A análise considera custos de combustível ou eletricidade, manutenção, pneus, seguro, IPVA, licenciamento, depreciação e aluguel.

Os resultados econômicos são simulações baseadas em parâmetros e hipóteses editáveis. Não representam lucros observados de motoristas reais.

## Visualização

O relatório interativo está disponível no arquivo:

`apresentacao_PI06_capital_v26.html`

O visualizador reúne:

- Mapa interativo da Região Metropolitana de São Paulo.
- Detalhamento territorial do município de São Paulo.
- 343 zonas OD na capital e 96 distritos.
- Indicadores de origem, destino e períodos do dia.
- Comparação de tecnologias e consumo energético.
- Simulador de custos e cenários econômicos.
- Referências de eletropostos e informações sobre veículos.

A Pesquisa Origem e Destino 2023 é utilizada como referência de mobilidade. Seus dados não representam exclusivamente viagens da Uber.

## Fontes de dados

Foram utilizadas bases públicas, portais oficiais e consultas a APIs, incluindo:

- **Metrô de São Paulo:** Pesquisa Origem e Destino 2023.
- **ANP:** preços de gasolina e etanol.
- **ANEEL:** tarifas de energia elétrica.
- **SENATRAN:** dados da frota de veículos.
- **FIPE:** preços de referência de veículos, consultados por API.
- **INMETRO:** consumo e eficiência energética.
- **Uber:** informações de categorias, modelos e referências de locação.
- **Open Charge Map:** registros de pontos de recarga.
- **IBGE, GeoSampa e ABVE:** referências territoriais e informações complementares.

As fontes possuem diferentes períodos de referência e periodicidades. Durante o desenvolvimento, foram incorporadas versões mais recentes quando disponibilizadas, com reprocessamento das tabelas utilizadas no projeto.

## Metodologia

O trabalho utiliza dados secundários já publicados. Não foram realizadas entrevistas ou pesquisas de campo com motoristas.

O processo envolveu:

1. Consulta e obtenção de dados nas fontes.
2. Organização dos arquivos originais.
3. Limpeza e padronização.
4. Integração das informações compatíveis.
5. Construção de tabelas e indicadores.
6. Desenvolvimento de cenários econômicos.
7. Geração da visualização interativa em HTML.

A atualização das fontes não foi realizada continuamente em tempo real. Cada base foi consultada conforme sua disponibilidade e periodicidade.

## Como abrir o relatório

O relatório é um arquivo HTML. Para visualizá-lo, basta abrir:

`apresentacao_PI06_capital_v26.html`

Recomenda-se utilizar uma versão atualizada do Google Chrome, Microsoft Edge ou Firefox.

## Como gerar novamente o visualizador

Com Python instalado e as dependências necessárias disponíveis, abra o terminal na raiz do repositório e execute:

```powershell
python .\PI06_site_html_v26\preparar_site_offline.py --saida apresentacao_PI06_capital_v26.html
```

O comando utiliza os arquivos de dados e recursos esperados pelo gerador da versão 2.6.

Caso alguma base ou dependência esteja ausente, o programa poderá interromper a geração e informar o arquivo necessário.

Para gerar uma versão de teste sem substituir a apresentação principal:

```powershell
python .\PI06_site_html_v26\preparar_site_offline.py --saida apresentacao_PI06_capital_v26_teste.html
```

Depois, abra o HTML gerado no navegador.

## Estrutura da documentação

| Documento | Conteúdo |
|---|---|
| `ROADMAP.md` | Etapas e situação final do projeto |
| `LEIA_ME_V26.md` | Instruções e características do visualizador v2.6 |
| `docs/INVENTARIO_DADOS.md` | Fontes, arquivos, períodos e granularidades |
| `docs/METODOLOGIA_ECONOMICA.md` | Fórmulas, premissas e limitações econômicas |
| `docs/OD2023_METODOLOGIA.md` | Tratamento da Pesquisa OD 2023 |
| `docs/CENARIOS_ANALITICOS_E_BACKEND.md` | Organização dos indicadores e cenários |
| `docs/ARQUITETURA_DADOS.md` | Estrutura e fluxo de dados |
| `docs/NAVEGACAO_MAPA_E_BACKEND.md` | Funcionamento e navegação territorial |

## Limitações importantes

- A Pesquisa OD 2023 não representa exclusivamente viagens da Uber.
- A frota da SENATRAN não representa a frota de motoristas de aplicativo.
- Os dados de eletropostos representam registros consultados, não disponibilidade operacional em tempo real.
- Os preços FIPE utilizados possuem cobertura parcial.
- As correspondências entre versões FIPE e INMETRO devem ser verificadas antes de atribuir consumo a um veículo específico.
- Os resultados financeiros são simulações, pois não existe uma amostra representativa de receitas e despesas reais de motoristas por zona.

## Integrantes

- Daniel Santos Batista
- Isaías Maia de Oliveira