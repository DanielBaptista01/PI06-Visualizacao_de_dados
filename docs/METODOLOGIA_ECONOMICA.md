# Metodologia econômica — PI06

## 1. Objetivo

A análise econômica compara diferentes tecnologias de veículos utilizadas por motoristas de aplicativos, considerando custos operacionais e de propriedade.

A pergunta de pesquisa é:

**Considerando os custos de utilização e manutenção, qual tecnologia ou modelo de veículo pode apresentar maior viabilidade econômica para um motorista de aplicativo em São Paulo?**

O estudo não utiliza uma amostra de receitas e despesas reais de motoristas. Portanto, os resultados financeiros são simulações.

## 2. Fontes de informação

- **FIPE:** preços de referência dos veículos.
- **INMETRO:** consumo e eficiência energética.
- **ANP:** preços de combustíveis.
- **ANEEL:** tarifa de energia elétrica.
- **Uber:** categorias, modelos e referências de locação.
- **Fontes complementares:** manutenção, seguro, pneus, impostos e demais despesas.

## 3. Custo energético

Para veículos a combustão, quando o consumo está em km/l:

`custo_por_km = preço_por_litro / rendimento_km_por_litro`

Para veículos elétricos, quando o consumo está em MJ/km:

`consumo_kWh_km = consumo_MJ_km / 3,6`

`custo_eletrico_km = consumo_kWh_km × tarifa_kWh / eficiência_recarga`

A eficiência de recarga é uma hipótese e deve ser aplicada de acordo com a definição do indicador utilizado.

O custo mensal de energia é calculado por:

`custo_mensal_energia = custo_por_km × km_mensais`

A quilometragem mensal é um parâmetro editável.

## 4. Componentes econômicos

A simulação pode considerar:

| Componente | Critério |
|---|---|
| Combustível ou eletricidade | Consumo multiplicado pelo preço da energia |
| Manutenção | Provisão mensal ou por quilômetro |
| Pneus | Provisão de desgaste |
| Seguro | Valor mensal informado |
| IPVA | Valor anual dividido por 12, quando aplicável |
| Licenciamento | Valor anual dividido por 12 |
| Lavagem e celular | Despesas mensais |
| Depreciação | Estimativa de perda de valor do veículo próprio |
| Aluguel | Valor mensal do contrato |

Os custos podem variar conforme o regime de utilização, próprio ou alugado.

## 5. Receita e resultado econômico

A receita da plataforma é um parâmetro de entrada da simulação.

O resultado é calculado por:

`resultado_economico = receita_mensal - custos_totais_mensais`

O resultado só deve ser apresentado como completo quando todas as informações necessárias estiverem preenchidas.

Valores ausentes não devem ser interpretados como zero.

## 6. Hipóteses e parâmetros

Os parâmetros de quilometragem, horas trabalhadas, receita, manutenção, seguro e demais despesas podem ser alterados pelo usuário.

Os valores demonstrativos não representam médias comprovadas de todos os motoristas de São Paulo.

Os cenários servem para avaliar como diferentes condições de utilização podem alterar os custos e o resultado financeiro.

## 7. Comparação entre tecnologias

A visualização considera:

- Gasolina e flex.
- Híbridos convencionais.
- Veículos elétricos a bateria.

Veículos híbridos plug-in podem exigir tratamento separado, pois combinam consumo de combustível e energia elétrica.

A comparação deve respeitar o modelo, a versão e a unidade de consumo disponibilizada pelo INMETRO.

Os preços FIPE não devem ser automaticamente associados a uma versão INMETRO sem correspondência validada.

## 8. Limitações metodológicas

- Não foram coletados rendimentos reais de motoristas por região.
- Não há receita observada da Uber por zona OD.
- Custos de seguro, manutenção e aluguel podem variar por contrato e perfil.
- A tarifa residencial não representa necessariamente o preço da recarga pública.
- A frota municipal não representa a frota efetivamente utilizada por aplicativos.
- A Pesquisa OD não permite inferir lucro ou receita por zona.

## 9. Interpretação

Os resultados apresentados são cenários econômicos condicionados às informações e hipóteses utilizadas.

A visualização permite comparar tecnologias e testar parâmetros, mas não determina automaticamente qual veículo será mais rentável para todos os motoristas ou em todas as regiões.