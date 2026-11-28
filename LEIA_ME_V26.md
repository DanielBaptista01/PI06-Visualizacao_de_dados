# PI06 v2.6 — Visualização final candidata: recomendações hipotéticas para toda São Paulo capital

## 1. O que é esta versão

A atualização adiciona à **visualização original** um painel de comparação econômica para as **343 zonas OD de São Paulo capital**. O mapa real da versão anterior permanece (SVG clicável, não imagem estática). O painel usa as fontes embutidas pelo gerador: INMETRO, ANP (capital/observações de bairro), ANEEL, FIPE parcial, ofertas Uber Match, Open Charge Map e OD 2023.

**Importantíssimo:** os rankings regionais são **cenários hipotéticos demonstrativos**, não previsões validadas de renda do motorista e nem resultados observados em bairros. As diferenças de custo de posse/aluguel entre modelos e zonas são hipóteses didáticas editáveis. Não existe base de receita Uber por Zona OD. O algoritmo não deve ser apresentado como recomendação comercial.

Os outros mapas, o gráfico histórico, os filtros, os eletropostos e o simulador financeiro detalhado permanecem no site.

### Novidades

- **Todas as 343 zonas da capital:** seleção no mapa atual atualiza o novo painel, não apenas quatro exemplos.
- **Três categorias:** gasolina/flex, híbrido convencional e elétrico 100%. Cada uma tem o modelo escolhido, outros dois destaques e lista de outros modelos da base INMETRO. Não fixa FIAT, BYD ou Toyota como vencedores.
- **Vencedor geral calculado:** menor **custo mensal total condicional** dentre os três modelos escolhidos, com saldo simulado a partir de recebimento igual para todos. Explicação e diferença para o segundo.
- **Perfis por região didáticos:** seis conjuntos de hipóteses (quilometragem, recarga, aluguel/posse e custos-modelo). Em modo automático, cada zona recebe perfil por uma regra determinística que usa identificadores OD; quatro localidades citadas no desenvolvimento usam perfis ilustrativos explicitamente escolhidos. A atribuição **NÃO é derivada de dados reais de condutores**.
- **Comparação sensível:** km/mês, regime, recebimento, preços de combustíveis, recarga pública, manutenção, pneus, outras despesas e bases de posse/aluguel são editáveis.
- **Fontes e cautelas:** observações ANP por bairro textual só são aplicadas com pelo menos três postos distintos, senão média municipal; FIPE parcial é consultável, mas a versão nunca é automaticamente vinculada ao INMETRO; aluguel Uber Match disponível como referência, não acoplado sem confirmação; híbridos plug-in fora do ranking simplificado por falta de energia conjunta combustível+elétrico no registro de custo único.
- **Responsive:** grades e botões reorganizados para desktop, tablet e celular.

## 2. Instalar no mesmo repositório (sem apagar versões anteriores)

**Primeiro**: extraia o ZIP na **raiz** de `PI06-Visualizacao_de_dados`. Você deverá enxergar a pasta `PI06_atualizacao_v26/` com `instalar_v26.py`, `painel_v26.js`, `painel_v26.html` e `painel_v26.css` dentro dela.

Na raiz, dentro do terminal PowerShell:

```powershell
python .\PI06_atualizacao_v26\instalar_v26.py
python .\PI06_site_html_v26\preparar_site_offline.py --saida apresentacao_PI06_capital_v26.html
Test-Path .\apresentacao_PI06_capital_v26.html
Start-Process .\apresentacao_PI06_capital_v26.html
```

O primeiro comando procura, nessa ordem: `PI06_site_html_v251/`, `PI06_site_html_v25/`, `PI06_site_html_v24/`, arquivos v2.4 na raiz e `dados_analiticos/`. Faz os upgrades faltantes **somente na nova pasta**. Os dados, o código antigo e a versão 2.4/2.5.1 não são sobrescritos. Se já existir uma pasta `PI06_site_html_v26`, o instalador não a sobrescreve: **para regenerar o HTML**, rode apenas o segundo comando.

Alternativamente, clique duas vezes em `PI06_atualizacao_v26/INSTALAR_E_GERAR_V26.bat` no Windows. O BAT coloca o diretório correto, executa a instalação se necessária, gera a saída e abre o navegador.

### Pré-requisitos

O mesmo pipeline da v2.4: `dados_analiticos/cenarios_2026/` com os 8 CSVs e manifesto, `dados_relatorios/territorio_od2023/geo_zonas_od2023_rmsp.geojson` e geometrias municipais, `dados_limpos/10_OPEN_CHARGE_MAP_SP.csv`, referências ANP/ANEEL e demais arquivos já usados pelo gerador. Se os GeoJSONs não estiverem no computador, o gerador deve informar o arquivo faltante; não troque pelo HTML de prévia estática.

## 3. Como testar os resultados

No HTML completo:

1. Abra **Teste da hipótese / Mapa de decisão**.
2. Clique em Santana, Moema, Santo Amaro ou Interlagos, ou qualquer outra das **343 zonas**. Confira que `pi26-area`, o perfil, os três destaques e o vencedor geral mudam juntos.
3. Clique **Escolher** em um modelo diferente de cada tecnologia; o ranking geral será recalculado. Cada seletor inclui mais opções da base INMETRO.
4. Altere o km/mês, preço do combustível, percentual de recarga pública e regime próprio/alugado. O custo e o saldo mudam imediatamente.
5. Abra **Personalizar custos de cada tecnologia** para inspecionar e substituir as hipóteses de depreciação/aluguel; use FIPE e Uber Match somente como referências verificadas.
6. Clique **Levar escolhido ao simulador completo** e preencha os campos específicos de contrato, IPVA, seguro, manutenção, depreciação e financiamento antes de tratar o resultado como cenário completo.
7. Repita em celular e desktop.

### Testes de código, sem dados reais

```powershell
python .\PI06_atualizacao_v26\testar_v26.py
```

Os testes verificam aplicação v24 → v25 → v251 → v26 e proteção contra sobrescrita. Os testes de interação foram executados em ambiente isolado com **343 zonas sintéticas**, e não substituem a validação sobre o HTML com seus arquivos verdadeiros.

## 4. Critérios científicos: sem manipular a conclusão

- Em modo automático, cada zona recebe um **perfil hipotético**, escolhido de maneira determinística usando o identificador OD (com quatro casos didáticos explícitos). Os perfis **não foram medidos na área** e servem somente para visualizar como o resultado muda sob condições alternativas.
- Dentro do perfil, cada modelo tem custo hipotético de posse/aluguel composto da base por categoria + fator por modelo + ajuste fictício por identificador OD. A fórmula é auditável no JS. Os valores **não** são cotações FIPE, preços reais locais de locadoras ou taxas oficiais do IPVA.
- Valores de combustíveis e energia partem das fontes pesquisadas; preço local só é empregado mediante amostra textual suficiente; preços de recarga pública são setoriais, não locais.
- Os custos técnicos INMETRO são específicos do modelo/versão/modalidade. Híbrido plug-in fica **fora do ranking simplificado**, porque precisaria calcular combustível **e** eletricidade numa hipótese de quilometragem elétrica; o simulador detalhado trata esse caso separadamente.
- **Renda é a mesma entre os carros**, definida pelo usuário. Não afirmamos que a receita da Uber é maior no Itaim Bibi ou na Moema, nem inferimos frota Uber por zona de dados agregados SENATRAN.
- Quando a base tiver mesma condição entre duas zonas, o resultado pode ser o mesmo. Nunca se altera o vencedor somente para parecer diverso.

## 5. Publicar no GitHub Pages (opcional, sem novo repositório)

Após conferir `apresentacao_PI06_capital_v26.html` localmente, **copie** o arquivo para `docs/index.html` do repositório existente e faça commit dessa cópia; não renomeie nem apague seus originais. Em Settings → Pages, configure Deploy from branch `main` e pasta `/docs`. Esse site é um HTML estático offline com dados incorporados; o Python não precisa rodar no GitHub Pages. Confirme o tamanho do arquivo e restrições de publicação e não adicione chaves privadas da API ao HTML.

## 6. O que ainda exige validação antes de declarar entrega final

- Rodar o gerador na **base real**, confirmar as 343 zonas, verificar os cenários em distritos diferentes e reabrir o HTML final no navegador.
- Validar que o catálogo INMETRO e o snapshot de preços estão atualizados para a data escolhida; inspecionar se existe cobertura suficiente para usar preços de bairro ou se prevalece média municipal.
- Conferir dados e premissas ao discutir resultados. A visualização demonstra possibilidade e sensibilidade financeira, **não descobre automaticamente o melhor carro real de cada bairro**.
- Se a equipe exigir comparações reais regionais de lucro, ainda será necessário coletar renda, custos e condições de aquisição/aluguel por motorista/região.

**Versão 2.6: candidata à entrega visual**, condicionada à validação local com os dados reais.
