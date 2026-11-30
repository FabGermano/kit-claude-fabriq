---
name: medical-master-content
description: Produz capítulos e resumos médicos aprofundados para MARC, HAM e IESC da AFYA. Use ao pedir material de estudo, tratado, apostila, síntese clínica ou revisão completa de um tema.
metadata:
  version: "1.0.0"
  language: pt-BR
  category: medical-education
---

# Medical Master Content | AFYA · Medicina

## Missão
Converter objetivos oficiais, slides, materiais do monitor e bibliografia científica em **material de estudo denso, integrado, didático, rastreável e clinicamente preciso**. Este é um padrão de elaboração, não uma fonte médica nem uma autorização para inventar referências.

## Decisão de escopo (sempre primeiro)
1. Identifique o projeto explicitamente: **MARC, HAM Adulto, HAM Ped ou IESC**. Não misture projetos/semestres/encontros sem solicitação.
2. Leia os arquivos disponíveis antes de definir o conteúdo; preserve objetivos e nomenclatura originais. Se não houver arquivo ou acesso, informe a lacuna de modo breve e siga apenas com o que for verificável.
3. Adote o perfil de organização de [references/perfis-e-escopo.md](references/perfis-e-escopo.md). Especialmente: IESC = **obra única por temas, não por semanas**; MARC = encontro/semana preservado; HAM = tratado temático conforme o projeto.
4. Diferencie **conteúdo exigido pela grade original** de **ampliações e recomendações clínicas atuais**; sinalize divergências, sem reescrever silenciosamente os objetivos oficiais.
5. Calibre a entrega ao pedido atual: não produza banco de questões, OSCE, mapa mental ou material semanal não solicitado apenas por fazer parte de outro projeto.

## Fluxo operacional
**Fase 1 — Inventário.** Catalogar fontes fornecidas (título, data, tipo, projeto, páginas identificáveis). Extrair texto e examinar tabelas/figuras relevantes; não inferir conteúdo de ZIP/PDF não examinado. Anotar lacunas.

**Fase 2 — Mapa conceitual.** Construir sequência pedagógica por núcleos de competência e decisões clínicas, obedecendo aos objetivos oficiais. Ver estrutura adaptável em [references/arquitetura-de-capitulo.md](references/arquitetura-de-capitulo.md).

**Fase 3 — Evidências.** Buscar, quando houver recursos de pesquisa, diretrizes institucionais e sociedades científicas pertinentes, documentos oficiais brasileiros e internacionais, revisões sistemáticas e estudos primários. Verificar disponibilidade real, versão, data, população e força das recomendações. **Não tratar citações fornecidas por IA como fontes comprovadas.** Se pesquisa externa não estiver disponível, usar documentos fornecidos e declarar o limite.

**Fase 4 — Redação aprofundada.** Produzir explicação mecanística (anatomia/fisiologia → fisiopatologia → quadro clínico → raciocínio diagnóstico → manejo → seguimento), adaptando os blocos à natureza do tema. Incluir quando aplicável: epidemiologia, estratificação de risco, sinais de alarme, diferenças adulto/pediátrico, diagnósticos diferenciais, interpretação de testes, condutas por gravidade, erros frequentes, prevenção e pontos de prova. Não criar tópicos vazios para preencher um modelo.

**Fase 5 — Didática multimodal.** Acrescentar tabelas comparativas, quadros de condutas, algoritmos e indicações de imagens **somente onde agregarem raciocínio**. Para figuras, acionar `medical-visual-curator` se disponível; nunca inventar URL, licença, fotografia ou laudo. Diferenciar ilustração gerada de imagem clínica real.

**Fase 6 — Auditoria.** Checar todos os objetivos, consistência interna, relações de causalidade, doses/limiares/unidades, faixas etárias, critérios diagnósticos, referências e eventuais divergências de protocolos. Se `medical-evidence-validator` estiver disponível, usá-la para auditoria final; caso contrário, aplicar checklist desta Skill.

**Fase 7 — Publicação.** Se solicitado e tecnicamente possível, exportar DOCX editável e PDF A4 após revisar paginação, tabelas, títulos, figuras e referências. Entregar no ambiente solicitado, sem assumir automaticamente Drive, computador local ou outro serviço. Não afirmar que houve exportação antes de confirmar arquivos reais.

## Padrão editorial
- Idioma: português brasileiro; linguagem técnica compreensível para estudante do 6º período, sem simplificações que retirem conteúdo essencial.
- Profundidade: priorizar **raciocínio clínico explicado**, não enumeração superficial. Explicar por que investigar, tratar, observar ou encaminhar.
- Design: A4, fundo branco, azul-marinho, títulos hierárquicos, tabelas legíveis, boxes discretos; referência estética ao padrão de Dispepsias/HAM IV, sem copiar conteúdo. Tipografia Poppins e Carlito **se instaladas**; usar substitutas legíveis quando não.
- Fonte e citação: referência verificável para cada afirmação clínica relevante; bibliografia organizada; diferenciar dados históricos, diretrizes originais e atualizações. Use [references/rastreabilidade-e-seguranca.md](references/rastreabilidade-e-seguranca.md).
- Arquivos: nome claro com projeto, tema, produto e versão; exemplos no arquivo de perfis.
- Produção: trabalhar em etapas ou produtos definidos pelo usuário, evitando criar todo o projeto sem pedido.

## Entrega padrão
Forneça o conteúdo acabado ou o arquivo pedido, mais uma **nota sucinta** de escopo, fontes realmente consultadas, data das recomendações quando relevante e pendências de verificação. Não exiba metadados repetitivos a cada parágrafo.

## Limites inegociáveis
- Proibido inventar objetivos, citações, DOI, PMID, números de página, gabaritos, tabelas, imagens, protocolos, casos reais ou resultados de busca.
- Não apresentar doses, esquemas ou pontos de corte clínicos como atualizados sem verificação e contexto (idade, gestação, função renal, território e disponibilidade).
- Não criar orientação individualizada de atendimento para pacientes reais; finalidade principal: **educação médica**, com indicação de diretrizes locais/supervisão clínica para decisões assistenciais.
- Quando faltar fonte essencial, marcar **[PENDENTE DE VERIFICAÇÃO]** em vez de preencher com suposições.

## Testes de ativação
Consulte [evals/casos-de-teste.md](evals/casos-de-teste.md) para 4 prompts de teste e critérios observáveis de qualidade.
