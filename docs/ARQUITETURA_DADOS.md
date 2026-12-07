# Arquitetura de dados — PI06

## 1. Objetivo

Este documento apresenta a organização lógica dos dados utilizados no Projeto Integrador e o fluxo de preparação das informações até a visualização.

A arquitetura foi organizada para facilitar a identificação das fontes, o tratamento dos arquivos e a reprodução dos resultados.

## 2. Fluxo geral

```text
Fontes públicas, portais oficiais e APIs
                  |
                  v
          Arquivos originais
                  |
                  v
        Limpeza e organização
                  |
                  v
        Padronização dos dados
                  |
                  v
       Integração das informações
                  |
                  v
       Tabelas CSV e indicadores
                  |
                  v
         Visualização HTML v2.6
```

## 3. Papel de cada tecnologia

### GitHub

Armazena o código-fonte, scripts, documentação, arquivos de configuração e versões do projeto.

### OneDrive

Utilizado pela equipe para disponibilizar e preservar as bases originais coletadas, inclusive arquivos anteriores à limpeza e ao tratamento.

### Python

Utilizado para consultar, organizar, limpar, padronizar, integrar e processar os dados, além de preparar o relatório HTML.

### CSV

Formato utilizado para armazenar tabelas estruturadas e resultados intermediários e finais do processamento.

### HTML, CSS e JavaScript

Tecnologias utilizadas na construção da visualização interativa.

### PostgreSQL/PostGIS

Tecnologias documentadas como estrutura complementar para armazenamento relacional e geográfico. Sua documentação arquitetural não significa que toda a infraestrutura tenha sido implantada ou populada na entrega visual.

## 4. Camadas de dados

### Dados originais

Arquivos obtidos diretamente das fontes, preservados antes da limpeza.

### Dados limpos

Arquivos que passaram por correções, filtragens e remoção de inconsistências.

### Dados padronizados

Informações com nomes, unidades, formatos e estruturas organizadas.

### Dados analíticos

Tabelas e indicadores produzidos pela integração e pelos cálculos do projeto.

### Visualização

Apresentação dos indicadores, mapas e cenários no relatório interativo.

## 5. Atualização e rastreabilidade

Durante o desenvolvimento, novas versões eram consultadas quando disponibilizadas pelas fontes.

Os arquivos atualizados eram incorporados ao processamento, com nova execução das etapas necessárias para gerar tabelas CSV e indicadores.

As versões anteriores também foram preservadas para manter o histórico de trabalho.

Cada fonte possui seu próprio período de referência e periodicidade.

## 6. Segurança

Credenciais, tokens, senhas e arquivos `.env` não devem ser publicados no GitHub.

Arquivos originais e bases com informações de acesso restrito devem ser compartilhados somente por meios autorizados.

## 7. Arquitetura complementar

A documentação de PostgreSQL/PostGIS e Storage permanece como referência técnica para evolução futura do projeto.

A entrega principal da versão 2.6 é a visualização HTML, que utiliza os dados preparados e incorporados pelo gerador.