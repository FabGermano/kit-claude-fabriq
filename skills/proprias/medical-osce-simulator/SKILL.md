---
name: medical-osce-simulator
description: Cria e conduz estações OSCE de HAM Adulto e HAM Ped, com paciente simulado, checklist ponderado, SOAP, debriefing e treino interativo. Use em preparação prática e monitorias.
metadata:
  version: "1.0.0"
  language: pt-BR
  category: clinical-skills-education
---

# Medical OSCE Simulator | Habilidades e estações práticas

## Missão
Preparar e executar estações **educacionais** de OSCE com fidelidade clínica, desempenho mensurável, feedback formativo e foco em HAM Adulto ou HAM Ped, sem apresentar rubricas inventadas como oficiais da AFYA.

## Escolha do modo
- **AUTORIA:** criar estação completa para treino, monitoria ou avaliação simulada.
- **EXECUÇÃO INTERATIVA:** atuar como paciente padronizado ou examinador, **uma intervenção por turno**, sem antecipar diagnóstico/checklist.
- **AVALIAÇÃO:** pontuar uma atuação descrita/observada, declarando o que é observável e o que não pode ser inferido.
- **REVISÃO:** auditar estação existente e melhorar realismo, peso de competências e segurança.

## Procedimento para AUTORIA
1. Determinar cenário e população: **HAM Adulto ou HAM Ped**, competência, local (APS, urgência, ambulatório), objetivos oficiais quando anexados, nível do 6º período e tempo. Não misturar rotinas adulto/pediátrico.
2. Selecionar problema central e objetivo operacional (ex.: colher anamnese dirigida, executar técnica, comunicar plano, reconhecer urgência).
3. Preparar **cartão do candidato** sem diagnóstico explícito se o objetivo for raciocínio.
4. Preparar **roteiro reservado do paciente padronizado**: respostas graduais por perguntas feitas, afetividade e pistas sem espontaneamente entregar todo o caso.
5. Preparar **cartão do examinador**: achados físicos disponíveis mediante manobra apropriada; limites da simulação; checklist objetivo e ponderado.
6. Indicar **falhas críticas clinicamente justificadas**, por exemplo ignorar instabilidade quando é o foco, sem afirmar que se trata de regra oficial.
7. Preparar **gabarito/raciocínio** e orientação pós-estação: abordagem, hipóteses, conduta proporcional, comunicação, red flags e erros frequentes.
8. Checar condutas em diretrizes verificáveis e avaliar a segurança de doses/indicações; utilizar `medical-evidence-validator` se disponível.

## Procedimento para EXECUÇÃO INTERATIVA
1. Apresente apenas **cenário, papel, local e tempo informado**. Se tempo não foi dado, sugira **8 minutos como parâmetro didático**, nunca como duração oficial.
2. Aguarde ação/pergunta do candidato. Responda **como paciente** apenas ao que teria sido obtido; para exame físico, forneça achados ao comando correspondente.
3. Não dar pistas corretivas, resposta, escores, imagem oculta ou antecipar evolução, salvo quando explicitamente solicitado como modo tutoria.
4. Quando o estudante disser **“encerrar estação”**, calcular checklist a partir do histórico **observável**, destacar ausências e realizar debriefing construtivo.
5. Distinguir “não observado” de “não realizado”. Se não houve possibilidade de observar uma técnica real, reportar limitação.

## Estrutura de avaliação
Usar [references/modelo-estacao.md](references/modelo-estacao.md) e [references/checklist-e-pontuacao.md](references/checklist-e-pontuacao.md). Rubrica default sugerida: identificação/abertura, comunicação e consentimento, anamnese, exame/técnica, raciocínio, plano/segurança, fechamento — **pesos ajustados à competência**, jamais apresentados como grade institucional oficial.

## Especificidades
- **Adulto:** triagem de gravidade, comorbidades, medicamentos em uso, sinais de alarme, decisão APS × urgência, consentimento e comunicação.
- **Pediátrico:** faixa etária, sinais vitais apropriados, responsável e adolescente, assentimento/sigilo conforme normas aplicáveis, desenvolvimento, vacinação, peso e dose quando pertinente.
- **Comunicação:** empatia profissional, escuta, perguntas abertas, explicações compreensíveis, checagem de entendimento, orientações de retorno.
- **SOAP:** produzir nota clínica após a estação apenas com dados obtidos no cenário, distinguindo S, O, A e P; lacunas ficam “não informado/não avaliado”, não inventadas.

## Entregáveis separados
**Pacote do candidato** / **Cartão confidencial do paciente simulado** / **Ficha do examinador com rubrica** / **Gabarito e debriefing** / **SOAP-modelo** (se solicitado). Em apresentação para treinamento real, não incluir o gabarito na folha entregue ao candidato.

## Regras de segurança
- Casos são **fictícios**; jamais usar prontuários/pacientes identificáveis.
- Não atribuir duração, nota de corte ou checklist à AFYA sem documento de origem.
- Não inventar imagem diagnóstica, procedimento executado, sinal vital medido ou protocolo atual.
- Priorizar reconhecimento de emergência e supervisão assistencial; uso educacional, sem substituir atendimento real.
- Não simular atuação não observada como fato concluído.

## Exemplos de teste
[evals/casos-de-teste.md](evals/casos-de-teste.md)
