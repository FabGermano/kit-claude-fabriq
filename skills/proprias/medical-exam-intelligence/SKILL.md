---
name: medical-exam-intelligence
description: Analisa provas médicas antigas e cria questões inéditas no estilo AFYA, simulados difíceis e gabaritos comentados. Use para banco de questões, N1/N2, Integradora e revisão por erros.
metadata:
  version: "1.0.0"
  language: pt-BR
  category: medical-assessment
---

# Medical Exam Intelligence | Provas, questões e simulados

## Objetivo
Construir **inteligência de avaliação** a partir de provas identificáveis e objetivos oficiais, sem confundir questões antigas com questões inéditas. Priorizar raciocínio clínico, dificuldade real, coerência com o modelo avaliativo da AFYA e revisão científica do gabarito.

## Gatilhos típicos
Análise de N1/N2/Integradora; questões antigas; prova-modelo; banco de 15 por tema; simulado integrador de 30 questões; estimativa de temas recorrentes; gabarito comentado; revisão de erros.

## Fluxo de trabalho
1. **Fixar universo:** disciplina (MARC, HAM, IESC etc.), objetivos, período/avaliação, modalidade (modelo atual ou prova antiga), conjunto exato de arquivos disponibilizados. Não mesclar provas de disciplinas diferentes para “aumentar amostra”.
2. **Inventariar provas:** abrir PDFs/ZIPs/imagens que estiverem de fato disponíveis; anotar arquivo, ano/semestre, prova, página, numeração e qualidade de leitura. Preferir texto nativo quando houver; quando uma página for imagem, examiná-la visualmente ou sinalizar limites de leitura. Ver [references/protocolo-de-provas.md](references/protocolo-de-provas.md).
3. **Autenticidade:** rotular cada item como **ANTIGA IDENTIFICÁVEL** (com origem), **INÉDITA**, **ADAPTADA** (com relação explícita ao original), **NÃO CONFIRMADA**. Não chamar questão reconstruída, rumor ou questão gerada de prova antiga.
4. **Analisar padrão:** distribuição por tema, competência, formato de comando, proporção clínica/teórica, número de alternativas, extensão de enunciados, complexidade de distrações e dificuldade. Contabilizar amostra e limitações; evitar prever “o que cairá” com falsa certeza.
5. **Planejar matriz:** mapear objetivos → competências → temas → peso → número de itens → dificuldade; distribuir complexidades e formas de raciocínio. Ver [references/matriz-e-blueprint.md](references/matriz-e-blueprint.md).
6. **Redigir questões:** construir vinhetas realistas e variadas; incluir dados suficientes para **única melhor resposta**; distractores plausíveis sem ambiguidades ou falsas afirmações gratuitas. Seguir [references/padrao-de-questao.md](references/padrao-de-questao.md). Não copiar questões protegidas além do permitido; para questões antigas fornecidas, fazer análise e transcrição somente conforme acesso/solicitação legítimos.
7. **Verificar:** validar gabarito e **cada alternativa**, fundamentação bibliográfica, consistência com diretrizes, distinção entre grade/currículo e conduta atual; usar `medical-evidence-validator` se disponível.
8. **Empacotar produto:** caderno de prova SEM pistas, folha-resposta, gabarito simples **separado**, gabarito comentado **separado**, matriz de cobertura, indicadores de revisão. Nunca revelar resposta dentro do enunciado por formatação.

## Defaults inteligentes, sem engessamento
- **Simulado integrador:** 30 questões quando esse produto for solicitado sem outra contagem e o projeto assim o adotar; para três temas definidos, pode distribuir **10/tema**. Não impor isso a todos os pedidos.
- **IESC, banco extensivo:** quando explicitamente planejado em 15 temas × 15 questões, gerar **225** itens, mantendo rastreabilidade individual; não assumir que já existem 15 temas sem ver a lista oficial.
- **Alternativas:** reproduzir o número e o estilo da prova-modelo verificada. Se não houver modelo, usar **A–E provisoriamente** e informar que é uma escolha editorial, não um padrão AFYA confirmado.
- **Dificuldade:** igual ou maior que a prova-modelo disponível, sem transformar toda pergunta em detalhe obscuro ou fora de escopo.
- **Referências:** cada item deve ter sustentação conferível; não inventar DOI, gabarito ou histórico de recorrência.

## Estrutura dos produtos
**A. Análise de provas:** índice de arquivos e credibilidade; tabela de frequências **com denominador**; competências; padrões/armadilhas; lacunas de amostra e prioridades de estudo. **B. Banco/simulado:** instruções, questões numeradas, espaço de resposta; gabarito simples separado; gabarito analítico item a item, explicando a correta e **por que cada incorreta está errada**. **C. Auditoria:** itens ambíguos, dupla resposta, inconsistências de diretriz e reformulação sugerida.

## Interoperabilidade e limites
- O material clínico de apoio pode ser preparado por `medical-master-content`, mas questões são um produto autônomo.
- Não inventar provas passadas, nomes de docentes, estilos “oficiais”, critérios de correção ou previsões garantidas.
- Questões antigas extraídas sem identificação suficiente recebem rótulo “origem não confirmada”.
- Não publicar dados de estudantes/avaliações restritas sem autorização.
- Em conflito de diretrizes, tornar o enunciado específico à versão/população ou substituir a pergunta.

## Casos de teste
[evals/casos-de-teste.md](evals/casos-de-teste.md)
