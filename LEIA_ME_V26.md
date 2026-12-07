# PI06 — Visualizador interativo v2.6

## 1. Apresentação

A versão 2.6 é a versão de referência da visualização interativa do Projeto Integrador.

O relatório analisa a mobilidade urbana, os custos de utilização de veículos e a viabilidade econômica de diferentes tecnologias para motoristas de aplicativos na cidade de São Paulo.

O arquivo principal é:

`apresentacao_PI06_capital_v26.html`

## 2. Conteúdo da visualização

O relatório apresenta:

- Mapa interativo da Região Metropolitana de São Paulo.
- Navegação por município, distrito e zona OD.
- 343 zonas OD no município de São Paulo.
- Indicadores de origens, destinos e horários.
- Comparação entre gasolina/flex, híbridos convencionais e elétricos.
- Custos energéticos por quilômetro.
- Simulador de despesas e resultado econômico.
- Cenários comparativos com parâmetros editáveis.
- Informações de referência sobre eletropostos.

## 3. Como abrir

Não é necessário executar um servidor para abrir o relatório estático.

Basta abrir `apresentacao_PI06_capital_v26.html` em um navegador atualizado.

## 4. Como gerar novamente

Abra o terminal na raiz do repositório e execute:

```powershell
python .\PI06_site_html_v26\preparar_site_offline.py --saida apresentacao_PI06_capital_v26.html
```

Para gerar uma cópia de teste:

```powershell
python .\PI06_site_html_v26\preparar_site_offline.py --saida apresentacao_PI06_capital_v26_teste.html
```

A geração depende dos arquivos de dados e recursos esperados pelo script.

Se ocorrer erro de arquivo ausente, verifique as pastas de dados e as dependências do gerador.

## 5. Funcionamento do mapa

O mapa permite explorar a distribuição territorial dos deslocamentos registrados na Pesquisa OD 2023.

O usuário pode selecionar regiões, municípios, distritos e zonas, consultar origens e destinos e observar os períodos do dia.

Os dados expandidos são estimativas produzidas pelo fator de expansão da pesquisa. Não devem ser interpretados como contagem direta de veículos ou corridas da Uber.

## 6. Cenários econômicos

O painel econômico compara tecnologias e modelos a partir de dados de consumo e parâmetros de custos.

As hipóteses podem incluir:

- Quilometragem mensal.
- Preço de combustível.
- Tarifa de energia.
- Recarga pública.
- Manutenção.
- Pneus.
- Seguro.
- IPVA e licenciamento.
- Depreciação.
- Aluguel.
- Receita informada pelo usuário.

Os resultados são simulações condicionadas às premissas selecionadas.

## 7. Limitações

- Não há dados observados de receita de motoristas por zona OD.
- Os perfis regionais são hipóteses demonstrativas.
- A frota municipal não representa a frota de aplicativos.
- A presença de um eletroposto cadastrado não garante funcionamento.
- Correspondências FIPE–INMETRO não devem ser tratadas como homologadas sem validação individual.
- Os resultados não constituem recomendação comercial definitiva.

## 8. Versão

**PI06 — Visualizador v2.6**

Versão de referência da entrega visual do Projeto Integrador.