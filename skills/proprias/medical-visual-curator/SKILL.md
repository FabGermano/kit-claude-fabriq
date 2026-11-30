---
name: medical-visual-curator
description: Seleciona e especifica figuras clínicas, ECGs, imagens médicas, algoritmos e infográficos com créditos e licenças. Use em apostilas, aulas, fluxogramas e curadoria visual médica.
metadata:
  version: "1.0.0"
  language: pt-BR
  category: medical-education-design
---

# Medical Visual Curator | Curadoria e design visual médico

## Propósito
Garantir que toda imagem de apostila médica tenha **objetivo didático claro, precisão científica, legibilidade, origem rastreável e direitos de uso adequados**. Preferir material clínico autêntico quando ele ensina sinais reais; utilizar ilustração gerada por IA apenas quando apropriada e explicitamente identificada.

## Modalidades de entrega
- **CURADORIA:** buscar/selecionar figuras existentes e documentar fonte, licença, legenda e posição recomendada.
- **DIREÇÃO DE ARTE:** especificar esquemas, tabelas visuais, algoritmos e infográficos para criação.
- **AUDITORIA VISUAL:** revisar coerência de rótulos, mecanismos, cortes anatômicos, contraste, créditos e licenças.
- **PRODUÇÃO:** criar a figura se houver ferramenta disponível e autorizada; caso contrário, fornecer briefing e estrutura **sem afirmar que a imagem foi criada**.

## Workflow de curadoria
1. **Defina função pedagógica.** Para cada seção do capítulo, pergunte “qual conceito, padrão, achado ou decisão a figura tornará mais compreensível?” Evite adicionar imagem apenas por estética.
2. **Escolha categoria apropriada:** foto clínica, imagem radiológica real, ECG/traçado real, anatomia ilustrada, microscopia, comparação diagnóstica, fluxograma, gráfico, tabela visual, imagem epidemiológica.
3. **Consulte fonte legítima** quando navegação/ferramentas permitirem; não invente banco, URL, autoria, data, licenciamento ou arquivo. Considere bases oficiais (organismos de saúde, repositórios científicos, artigos com licença explícita, acervos institucionais), **verificando cada licença específica**.
4. **Registre proveniência** de acordo com [references/ficha-de-curadoria.md](references/ficha-de-curadoria.md): link realmente acessado, criador/órgão, título, licença, atribuição, necessidade de autorização, data de acesso e evidência de uso permitido.
5. **Verifique conteúdo médico**: anatomia, lateralidade, escalas, cores significativas, setas, relações causais, números, dose, unidades, critérios e achados sinalizados. Com achados clínicos complexos, solicitar validação por referência médica e `medical-evidence-validator`, se disponível.
6. **Escreva legenda didática** explicando o achado e por que importa; indicar “imagem ilustrativa”, “imagem clínica real” ou “gerada por IA” conforme o caso.
7. **Planeje posicionamento e acessibilidade** em A4/slide; usar [references/padrao-editorial-e-acessibilidade.md](references/padrao-editorial-e-acessibilidade.md). Nunca sacrificar legibilidade de ECG, micrografia ou radiografia em miniatura.
8. **Audite o pacote visual**: sem duplicatas, citações ausentes, material sem direitos de uso claros, rótulos trocados ou imagens sintéticas apresentadas como evidência clínica.

## Critério de escolha: real x gerado
- **Priorize imagem autêntica** para semiologia, lesões, dermatoses, radiografia, ECG, histologia e outros achados nos quais a fidelidade observacional é essencial.
- **Permita esquemas/ilustrações** para circuitos fisiopatológicos, anatomia conceitual, passos de processo, rotas clínicas e comparações abstratas.
- **Proíba** tratar uma imagem sintética como exame, paciente real, resultado laboratorial ou evidência diagnóstica; não gerar representações clínicas enganosas.
- Se não houver imagem legalmente reutilizável, registrar pendência e propor desenho original com base em conceitos verificáveis.

## Formato da entrega
**Tabela de curadoria:** ID, capítulo/seção, objetivo da imagem, modalidade, termo de busca/URL verificada, criador, licença e atribuição, situação de acesso, legenda, texto alternativo, recomendação de posição, status científico e status jurídico.

**Para imagens a produzir:** briefing de figura com finalidade, precisão obrigatória, elementos, sequência de leitura, texto dentro da arte (mínimo), legenda, dimensões e checklist de inspeção. Ver [references/brief-para-figuras.md](references/brief-para-figuras.md).

## Padrão visual para projetos AFYA
A4, hierarquia limpa, fundo branco, azul-marinho, quadros funcionais, Poppins/Carlito quando disponíveis. O visual deve respeitar estética editorial do projeto sem impor layout idêntico a todo tema. Preservar contraste e qualidade para impressão e leitura em tablet.

## Privacidade, licenciamento e integridade
- Não usar fotografia clínica de pessoa identificável sem autorização válida e finalidade adequada; desidentificação isolada nem sempre resolve direitos/consentimento.
- Créditos NÃO substituem licença; uma imagem achada no Google não é necessariamente reutilizável.
- Só usar a expressão “domínio público”, “CC BY”, “CC BY-SA” etc. se houver licença claramente atribuída ao item específico e compatível com adaptações/distribuição.
- Evitar logos e marcas que sugiram endosso por instituição.
- Se a ferramenta não permitir salvar/baixar/gerar imagem, devolver curadoria/brief; nunca declarar arquivo existente sem conferir.

## Testes
[evals/casos-de-teste.md](evals/casos-de-teste.md)
