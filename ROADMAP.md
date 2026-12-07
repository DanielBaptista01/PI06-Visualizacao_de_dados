# ROADMAP — PI06 Visualização de Dados

**Versão de referência:** v2.6  
**Status:** entrega da visualização interativa concluída.

## 1. Desenvolvimento do projeto

| Etapa | Situação |
|---|---|
| Levantamento das fontes de dados | Concluído |
| Consulta e obtenção das bases públicas | Concluído |
| Organização dos arquivos originais | Concluído |
| Limpeza e padronização | Concluído |
| Integração das bases territoriais OD 2023 | Concluído |
| Organização dos dados de veículos e energia | Concluído |
| Desenvolvimento dos cenários econômicos | Concluído no escopo da visualização |
| Desenvolvimento dos mapas e filtros | Concluído |
| Desenvolvimento dos simuladores | Concluído no escopo da visualização |
| Preparação do relatório HTML v2.6 | Concluído |
| Documentação do projeto | Concluída nesta revisão |

## 2. Produto entregue

A versão 2.6 reúne:

- Visualização territorial da Região Metropolitana de São Paulo.
- Detalhamento das 343 zonas OD da capital.
- Indicadores de deslocamentos por origem, destino e período.
- Comparação de tecnologias veiculares.
- Indicadores de consumo e custo energético.
- Simulador de despesas e cenários financeiros.
- Comparações hipotéticas entre tecnologias e modelos.

## 3. Infraestrutura e componentes complementares

Os scripts, arquivos SQL e documentos de arquitetura relacionados a PostgreSQL/PostGIS e API são mantidos como documentação técnica e estrutura de evolução do projeto.

A existência desses componentes não significa que o banco esteja populado ou que uma API esteja operacional. A entrega principal é o visualizador HTML independente.

## 4. Limitações metodológicas

- Não foram realizadas entrevistas ou pesquisas de campo com motoristas.
- As bases utilizadas possuem diferentes períodos de referência.
- Os indicadores OD representam a pesquisa de mobilidade de 2023.
- Os cenários econômicos dependem de hipóteses e parâmetros editáveis.
- Os resultados simulados não representam lucros observados por região.

## 5. Encerramento

A versão 2.6 representa a versão de referência da entrega visual do Projeto Integrador.

O repositório preserva os códigos, dados disponíveis e documentação necessários para compreender o desenvolvimento e, respeitadas as dependências, gerar novamente o relatório.