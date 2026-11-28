# PI06 · v2.5 — preços observados por bairro e recomendações condicionais

## Objetivo

Sem alterar o site v2.4, esta extensão acrescenta na seção **07 · Teste da hipótese do PI06**:

- painel ANP com gasolina comum e etanol por BAIRRO **declarado pelo posto**, com contagem de estabelecimentos distintos e intervalo de preços;
- modo **Conservador**: só usa a média de bairro com **3 ou mais postos distintos para aquele combustível**; caso contrário, preço médio oficial do **município de São Paulo**;
- modo **Exploratório**: permite ver e usar a amostra local mesmo com 1–2 postos, **explicitamente rotulada como indicativa**; não equivale à média do distrito ou da zona;
- custo por km e por mês dos modelos INMETRO nas três tecnologias, recalculado quando há diferença de preço do combustível; o comparador original passa a usar esses mesmos preços;
- percentual editável de recarga pública, sem pressupor que postos OCM estão funcionando ou que a tarifa cadastrada é conhecida;
- **três opções de modelos distintos por tecnologia**, com botão para enviar a versão ao comparador da v2.4;
- destaque da tecnologia/modelo de **menor gasto energético simulado**, com motivo e diferença para a segunda categoria; se os três valores de demais despesas estiverem completos e confirmados, o destaque passa a ser **maior resultado econômico hipotético**, nunca lucro observado;
- botão **Usar os preços selecionados no simulador financeiro**;
- atualização automática ao clicar em qualquer zona no mapa e ao trocar região, distrito e quilometragem.

**Atenção:** este componente NÃO afirma que o preço da gasolina, FIPE ou aluguel foi medido dentro da Zona OD, nem recomenda o veículo mais lucrativo na região. O OCM não mede disponibilidade/filas ou preço da recarga. Para *resultado líquido hipotético* use o simulador financeiro v2.4, informando aluguel/depreciação, seguro, IPVA, manutenção, pneus e demais custos. Os modelos apresentados são opções técnicas INMETRO e sua aceitação na Uber precisa de verificação própria.

## Instalação em seu repositório (PowerShell)

1. Extraia `PI06_atualizacao_v25/` **na raiz** do mesmo repositório onde estão `modelo.html`, `preparar_site_offline.py` e `dados_limpos/`.
2. Execute:

```powershell
python .\PI06_atualizacao_v25\instalar_v25.py
python -m unittest discover -s PI06_atualizacao_v25 -p "testes_v25.py" -v
python .\PI06_site_html_v25\preparar_site_offline.py
Start-Process .\apresentacao_PI06_capital_v25.html
```

3. Clique nas zonas de **Santo Amaro**, **Interlagos**, **Jabaquara** e **Jardim Paulista**, compare o modo conservador e o exploratório e altere a porcentagem de recarga pública.
4. Compare os três modelos apresentados por tecnologia; o botão **Comparar** sincroniza a escolha com os controles originais do site. Clique em **Usar os preços selecionados no simulador financeiro** para copiar preços de gasolina/etanol e a porcentagem de recarga pública antes de calcular custos totais.
5. Teste também com a janela do navegador estreita (celular/tablet). O HTML final incorpora seus dados e é **offline**.

### Onde ficam os arquivos?

O instalador lê os fontes v2.4, cria `PI06_site_html_v25/` com cópias incrementadas, e **não apaga nem edita** `modelo.html`, `preparar_site_offline.py`, `index.html`, os CSVs nem o HTML v2.4. O arquivo para abrir, compartilhar ou publicar no GitHub Pages é **`apresentacao_PI06_capital_v25.html`**, gerado na raiz.

Se a v2.4 estiver em `dados_analiticos/` em vez da raiz, o instalador também detecta essa organização. Requer uma das versões v2.4 do template e do gerador, com identificadores de comparação existentes.

O gerador lê `dados_limpos/03_ANP_SP_NOV2026.csv` e `dados_limpos/03_ANP_PRECOS_CAPITAL_NOV2026.csv`, ambos já usados no projeto. Os preços do mesmo período são preservados. Sem esses arquivos válidos, ele apresenta erro de entrada, em vez de preencher preços arbitrários.

## Justificativas e limitações

**Por que nem todas as regiões têm preço diferente?** A fonte ANP contém `BAIRRO` em texto, não coordenadas validadas ou zona OD. Na semana de 08–14/11/2026, o bairro declarado como Santo Amaro tem uma amostra pequena; Interlagos também. Diferenças locais só são exibidas como fato do conjunto de postos amostrados; por padrão, elas só entram na comparação após o limite de três postos. O usuário pode escolher modo exploratório, mas a conclusão continua de baixa confiança.

**Por que certos carros podem se repetir em zonas diferentes?** Porque uma diferença geográfica só deve alterar o ranking quando houver variável relevante e observada, ou premissa escolhida pelo usuário. Alternar arbitrariamente os nomes dos carros para forçar diversidade enfraqueceria o trabalho.

**Por que o preço FIPE não muda por zona?** FIPE é uma referência nacional por versão/ano/mês; a pesquisa do projeto também está incompleta e o match FIPE–INMETRO não foi homologado automaticamente. Não existe uma cotação FIPE específica para Santo Amaro/Interlagos no conjunto atual. Essa comparação continua disponível no simulador com escolha manual da versão.

**Por que a região pode não mudar a recomendação de energia?** Energia elétrica residencial usa a tarifa de referência da Enel SP; ANP possui amostras esparsas de bairros. A infraestrutura OCM pode sugerir limites de uso, mas não fornece preço real de recarga nem determina o carro do motorista.

## Testes do pacote

- 2 testes automatizados em Python: leitura regional, filtro de municípios/períodos, deduplicação de postos, consistência do instalador;
- JavaScript testado com Chromium (Playwright) em 1440, 768, 390 e 320 pixels, simulando seleção entre Santo Amaro e Interlagos, amostra pequena, recarga 100%, botões de modelos e ausência de overflow horizontal;
- **Ainda pendente:** executar o gerador com todas as entradas reais e avaliar visualmente o HTML no computador da equipe. Os testes de navegador usaram uma amostra sintética para a nova interface, não o mapa real de 343 zonas.

## Próximas melhorias opcionais (não implementadas)

- geocodificar endereços de postos ANP com avaliação de qualidade e associar geometrias às Zonas OD usando PostGIS; só assim obter preços realmente espacializados por zona;
- calcular o cenário híbrido plug-in combinado elétrico + combustível do **mesmo modelo/versão**, sem misturar modalidades de outros veículos;
- acrescentar elegibilidade Uber confirmada por ano, modelo, versão e categoria;
- caso haja dados confiáveis: comparar custos totais por versão e regime (próprio/alugado) com critérios transparentes e emitir recomendação econômica, não somente energética.
