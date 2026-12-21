# Plano de Execução — PlayDoc (Desafio ETEK)

> Documento pronto para disparar a construção assim que você autorizar.

---

## 1. Visão do Produto (MVP v1)
**Nome:** PlayDoc  
**Objetivo:** Receber um PDF ou texto colado (manual, comunicado, apostila, contrato ou termos e condições), identificar automaticamente a natureza do documento e gerar um simulador jogável de **5 decisões práticas** com feedback imediato e veredito final adaptado.

### Dois modos automáticos detectados pela IA
1. **Modo Regra / Manual / Estudo (`quiz_regras`):**
   - Cada rodada testa uma situação prática baseada nas regras do texto.
   - O usuário escolhe A, B ou C e descobre se acertou ou escorregou, com explicação citando o trecho/regra real.
   - **Fechamento:** nota (ex.: 4/5), título com personalidade e resumo apenas do que a pessoa errou.
2. **Modo Termos / Contrato / Regulamento (`radar_aceite`):**
   - Cada rodada coloca o usuário frente a uma consequência real escondida nas letras miúdas (multa, renovação automática, uso de dados, cancelamento, foro, etc.) e testa sua reação/tolerância.
   - Ao escolher, o app revela o que o documento realmente diz sobre aquela situação e o impacto prático.
   - **Fechamento:** veredito claro (**Vale aceitar**, **Aceite com ressalvas** ou **Melhor recusar**), lista dos pontos críticos/ciladas encontradas e título memorável.

---

## 2. Arquitetura e Stack Recomendada (Rápida e Confiável)
- **Frontend + API:** Next.js (App Router) + TypeScript + Tailwind CSS (ou Vite + React + backend leve em Node/Next API Route para proteger a chave da IA).
- **Extração de PDF:** `pdf-parse` (no backend) ou `pdfjs-dist` no cliente com limite seguro de tamanho (~20 páginas / ~25.000 caracteres) e mensagem amigável para PDFs escaneados sem texto selecionável.
- **Motor de IA:** Chamada estruturada com **Structured Output / JSON Schema** (Gemini API ou OpenAI API) garantindo 100% de fidelidade ao formato das 5 rodadas e **proibição explícita de inventar regras fora do texto enviado**.
- **Áudio / Micro-interações:** Web Audio API (sons sintéticos leves e sutis de clique, acerto, alerta e vitória, sem depender de arquivos MP3 externos, com botão de mudo).
- **Persistência:** Zero banco de dados na v1 (estado em memória/sessionStorage).
- **Deploy:** Vercel (URL pública pronta em minutos).

---

## 3. Fluxo das 4 Telas

### Tela 1 — Tela de Envio (Início)
- Cabeçalho limpo com logo/nome **PlayDoc** e subtítulo curto.
- Área de **arrastar e soltar PDF** + aba/campo alternativo para **colar texto** (e-mail, mensagem, termos copiados da web).
- Seletor de intensidade: **Leve** vs. **Puxado** (ajusta o nível de pegadinha e detalhe das situações).
- Seletor opcional de tom: **Sincerão** (padrão — ácido na medida certa) vs. **Sério** (para ambientes formais).
- **2 exemplos pré-carregados (1 clique cada):**
  1. *Termos e Condições de um App "Grátis"* (cheio de letras miúdas clássicas — ótimo para testar o modo `radar_aceite`).
  2. *Manual Interno de Atendimento e Reembolso* (ótimo para testar o modo `quiz_regras`).
- Botão principal: **Começar**.

### Tela 2 — Tela de Espera (Carregamento)
- Transição curta e animada com mensagens de status reais (*"Lendo o documento..."*, *"Caçando letras miúdas e regras críticas..."*, *"Montando suas 5 situações..."*).
- Tratamento claro de erro (ex.: PDF vazio/escaneado ou texto muito curto), com botão imediato para voltar e tentar outro arquivo.

### Tela 3 — Tela do Jogo (Simulador)
- **Topo:** barra de progresso (`Rodada 1 de 5`), indicador de modo (Regra ou Contrato/Termos), placar/alerta acumulado e botão discreto de som (ligar/desligar).
- **Centro:** cartão com a situação prática tirada do documento + 3 opções clicáveis (**A**, **B**, **C**).
- **Após clicar:**
  - Feedback visual imediato (verde, amarelo ou vermelho conforme o caso).
  - Reação curta no tom escolhido + explicação fiel citando o trecho/cláusula do texto original.
  - Botão **Próxima rodada** (ou **Ver resultado final** na rodada 5).

### Tela 4 — Tela de Fechamento (Resultado)
- **Selo/Título com personalidade** (ex.: *"Fiscal de letra miúda"*, *"Escapou da cilada por pouco"*, *"Assinaria até a venda do próprio rim sem ler"*).
- **Se for `quiz_regras`:** nota final (X de 5) + lista compacta apenas das rodadas erradas com a regra certa.
- **Se for `radar_aceite`:** veredito em destaque (**Vale aceitar** / **Atenção antes de aceitar** / **Melhor recusar**) baseado nas respostas do usuário + resumo das cláusulas mais sensíveis encontradas.
- **Ações:** botão **Jogar de novo** e botão **Testar outro documento**.

---

## 4. Contrato JSON da IA (Estrutura das 5 Rodadas)
```json
{
  "modo": "quiz_regras | radar_aceite",
  "tituloDocumento": "string curta",
  "resumoUmaLinha": "string",
  "rodadas": [
    {
      "numero": 1,
      "cenario": "Situação prática do dia a dia baseada no documento",
      "opcoes": [
        {
          "letra": "A",
          "texto": "Ação ou decisão do usuário",
          "tipo": "correta | alerta | cilada",
          "reacao": "Comentário curto no tom escolhido",
          "explicacao": "O que o documento realmente diz (citando trecho/regra)",
          "impactoAceite": 0
        }
      ]
    }
  ],
  "clausulasCriticas": ["lista curta de alertas reais encontrados no texto"]
}
```

---

## 5. Checklist de Execução (Quando você der o OK)
- [ ] **Etapa 1 — Scaffold e Design System:** Criar projeto em pasta dedicada, configurar visual moderno (dark/clean com alto contraste), tipografia e layout responsivo das 4 telas.
- [ ] **Etapa 2 — Extração de Texto e Exemplos:** Implementar upload de PDF, campo de colar texto, validação de limites e os 2 documentos de exemplo prontos.
- [ ] **Etapa 3 — API de IA com JSON Estruturado:** Criar endpoint que recebe texto + intensidade + tom, valida fidelidade ao documento (zero alucinação) e retorna as 5 rodadas.
- [ ] **Etapa 4 — Motor do Jogo e Fechamento:** Implementar progressão das 5 rodadas, cálculo de placar / veredito de aceite, sons sutis via Web Audio API e animações.
- [ ] **Etapa 5 — Testes Reais:** Validar com 1 PDF de manual real, 1 termos e condições real e 1 texto colado curto, garantindo velocidade (<15s) e zero travamentos.
- [ ] **Etapa 6 — Deploy:** Publicar na web e validar link final no navegador.

---

## 6. O que NÃO fazer na v1 (Guarda de Escopo)
- Nada de login/autenticação.
- Nada de banco de dados ou painel admin.
- Nada de integrações externas (WhatsApp, e-mail, Drive).
- Nada de OCR pesado para PDF escaneado como imagem.
- Nada de certificados em PDF, narração em voz ou multiplayer.
