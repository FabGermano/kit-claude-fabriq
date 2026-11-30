---
name: medical-evidence-validator
description: Audita resumos, questões e protocolos médicos quanto a evidências, citações, diretrizes, doses e segurança. Use em revisão científica, fact-check, atualização e conferência final.
metadata:
  version: "1.0.0"
  language: pt-BR
  category: medical-education
---

# Medical Evidence Validator | Auditoria científica

## Propósito
Realizar **verificação reprodutível de afirmações médicas** antes de liberar apostilas, questões, algoritmos e estações OSCE. O verificador não substitui acesso a literatura, não “certifica” material sem inspeção e não corrige números por intuição.

## Entradas
Texto/arquivo a auditar, referências citadas, disciplina/projeto, população-alvo, data/território e nível de exigência. Se faltarem metadados, registre as ausências e prossiga nos itens verificáveis.

## Procedimento obrigatório
1. **Inventariar** versão, seções, tabelas, figuras, legendas, gabaritos e dados numéricos do material acessível. Não dizer que conferiu página ou arquivo não aberto.
2. **Quebrar em alegações testáveis**: critérios diagnósticos, incidências, definições, benefícios, contraindicações, indicações, doses, intervalos, pontos de corte, fluxos, políticas públicas e referências.
3. **Priorizar por risco**: P0 (potencial de dano imediato: dose, via, pediatria, urgência, contraindicação); P1 (muda diagnóstico/manejo); P2 (conceitual, editorial e bibliográfico).
4. **Rastrear fonte primária** quando ferramentas permitirem: organizações oficiais, sociedades científicas, PubMed e documentos efetivamente disponíveis. Verificar título, autoria/órgão, ano, versão, população, nível de evidência quando explicitamente informado e localização da passagem relevante.
5. **Confrontar** texto × fonte: confirmar se afirma exatamente o citado, se houve extrapolação entre populações, recorte de desfecho, omissão de ressalva ou fonte desatualizada. Consultar [references/rubrica-de-evidencias.md](references/rubrica-de-evidencias.md).
6. **Revisar números e segurança** segundo [references/checklist-clinico.md](references/checklist-clinico.md), especialmente mg vs mcg, mg/kg vs mg/dia, idade, contraindicações e triagem de urgência.
7. **Classificar status** por alegação: CONFIRMADA; CONFIRMADA COM RESTRIÇÃO; DIVERGENTE; DESATUALIZADA; NÃO VERIFICÁVEL; INCORRETA. Nunca chamar de confirmada uma afirmação só porque parece plausível.
8. **Corrigir** com mínima alteração necessária, preservando o objetivo curricular quando a correção envolver orientação mais recente; explicitar diferenças em vez de apagá-las.
9. **Auditar o próprio relatório**: conferir que referências realmente consultadas sustentam a versão corrigida e que pontos pendentes permaneceram sinalizados.

## Saída de auditoria
Entregar nesta ordem:
- **Veredito:** APTO / APTO COM RESSALVAS / NÃO APTO, relativo **somente às partes inspecionadas**.
- **Resumo executivo:** cobertura, pontos críticos, divergências relevantes e fontes não acessadas.
- **Tabela de achados:** ID, seção/página, alegação, risco P0–P2, fonte, status, proposta de correção e confiança de verificação.
- **Correções prontas para inserir**, quando houver material textual disponível.
- **Registro de fontes** com referências verificadas e versão/data.
- **Pendências e ações**, incluindo itens dependentes de acesso a PDFs/páginas/diretrizes.

Modelo em [references/modelo-relatorio.md](references/modelo-relatorio.md).

## Regras de rigor
- Separar “o artigo diz” de “a literatura como um todo sustenta”. Não transformar estudos observacionais em causalidade sem sustentação.
- Não atribuir classificação GRADE, força de recomendação ou nível de evidência a uma diretriz que não os declarou.
- Distinguir guideline original, atualização, errata e adaptação local; data exata quando relevante.
- Considerar população, epidemiologia local, faixa etária, gravidez, função renal/hepática e disponibilidade no SUS.
- Diferenciar **erro factual**, **divergência legítima entre diretrizes** e **conflito com conteúdo de prova**.
- Se navegação científica não estiver habilitada, deixar explícito “auditoria interna/sem checagem externa”, sem simular leitura de PubMed, UpToDate ou obras pagas.
- Não divulgar informação de paciente identificável nem criar parecer assistencial individual.

## Integração com outras Skills
Quando utilizada após `medical-master-content`, auditar capítulos completos; após `medical-exam-intelligence`, confrontar gabaritos e distractores; após `medical-osce-simulator`, checar falhas críticas/condutas; após `medical-visual-curator`, conferir rótulos e legendas científicas. A disponibilidade dessas outras Skills não é pressuposta.

## Testes
Ver [evals/casos-de-teste.md](evals/casos-de-teste.md).
