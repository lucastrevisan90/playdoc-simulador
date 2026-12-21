# PLANO.md — Transformador de "PDF Chato" em Simulador Gamificado de Decisões

## 1. Resumo do Projeto (Versão 1)
Uma aplicação web que recebe um PDF (com texto selecionável) ou um texto colado e transforma o conteúdo, na hora, em um jogo rápido de **5 situações reais de decisão (A, B ou C)**.

### Decisões definidas nas perguntas
1. **Escolha de objetivo na tela inicial:** a pessoa escolhe antes de começar se quer **Testar entendimento** (aprender e aplicar regras de manuais/apostilas) ou **Avaliar aceite** (descobrir pegadinhas e decidir se vale aceitar ou recusar contratos/termos).
2. **Botão "Tentar de novo":** gera **5 situações novas e diferentes** usando o mesmo documento já enviado.
3. **Documentos muito grandes ou escaneados como foto:** bloqueados com um **aviso amigável**, pedindo para enviar um arquivo menor, com texto selecionável, ou colar apenas o trecho mais importante.
4. **Exemplos prontos na tela inicial:** um conjunto curado de exemplos (ex.: manual de empresa, resumo de apostila, termos de uso de aplicativo e contrato de serviço), exibidos conforme o objetivo escolhido para a pessoa testar na hora.
5. **Uso da Inteligência Artificial:** funciona direto para quem abrir o site usando a **chave gratuita configurada no servidor**, com proteção simples de limite de uso para permanecer no plano gratuito.

---

## 2. As Peças do Projeto (Mais simples e com plano gratuito)

- **As telas (e o motor por trás delas): Next.js com Tailwind CSS** — permite criar as quatro telas bonitas e fáceis de usar no celular ou computador e, no mesmo projeto, ter uma parte escondida no servidor que lê o PDF e conversa com a IA sem expor sua chave.
- **Onde os dados ficam guardados: Memória temporária do navegador (sem banco de dados)** — como a primeira versão não guarda histórico nem ranking, o texto enviado e as perguntas ficam vivos apenas enquanto a aba está aberta e desaparecem ao fechar.
- **Como funciona o login: Sem login** — qualquer pessoa que abrir o endereço do site pode enviar um arquivo ou jogar um exemplo imediatamente, sem criar conta nem senha.
- **Inteligência Artificial: Google Gemini API (plano gratuito)** — recebe o texto extraído do documento e monta as 5 situações práticas, alternativas e explicações baseadas exclusivamente no arquivo enviado.
- **Onde vai ser publicado (e código guardado): GitHub + Vercel (planos gratuitos)** — o GitHub guarda o código do projeto na nuvem e a Vercel publica o site automaticamente com um link pronto para compartilhar.

---

## 3. Plano de Construção (Etapas pequenas, na ordem)

1. **Criar a estrutura inicial do projeto**
   Montar o projeto Next.js limpo na pasta, configurar o visual base (Tailwind CSS) e garantir que ele abre localmente no navegador.

2. **Construir a Tela 1 (Envio e Configuração)**
   Criar o espaço para arrastar/escolher PDF ou colar texto, o seletor de objetivo (*Testar entendimento* vs. *Avaliar aceite*), o seletor de dificuldade (*Mais leves* vs. *Mais puxadas*), os cartões de exemplos prontos e o botão de começar.

3. **Construir a Tela 2 (Espera) e a Tela 3 (Jogo) com dados de exemplo**
   Fazer a transição curta de carregamento e a tela interativa das 5 rodadas: indicador de rodada, pontuação, situação, botões A/B/C, retorno imediato (acertou ou escorregou + explicação citando a regra) e botão para avançar.

4. **Construir a Tela 4 (Fechamento)**
   Mostrar a nota final, o veredito adequado ao modo escolhido (domínio das regras ou recomendação de atenção/aceite/recusa), o resumo apenas dos erros para tirar dúvidas e os botões *"Tentar de novo"* e *"Jogar outro arquivo"*.

5. **Adicionar a leitura de PDF e as travas amigáveis**
   Implementar a extração de texto de arquivos PDF no servidor e as validações: se for PDF escaneado (sem texto) ou se passar do limite de tamanho da v1, bloquear e mostrar uma mensagem amigável orientando a enviar um arquivo menor ou colar o trecho principal.

6. **Conectar a Inteligência Artificial (Google Gemini)**
   Criar a rota segura no servidor usando a chave gratuita da API do Gemini, com instruções rígidas para gerar 5 situações fiéis ao texto original (sem inventar regras fora do documento), respeitando o objetivo, a dificuldade e gerando perguntas diferentes quando clicar em *"Tentar de novo"*.

7. **Adicionar proteção de limite de uso e revisão de erros**
   Garantir que erros de conexão, limite gratuito ou respostas inesperadas da IA sejam tratados com mensagens claras na tela, sem travar o aplicativo.

8. **Testar com documentos reais**
   Subir pelo menos um manual real de trabalho e um documento real de termos e condições, jogar as 5 rodadas em ambos os modos, testar o *"Tentar de novo"* e verificar se as explicações respeitam 100% o texto original.

9. **Guardar no GitHub e publicar na Vercel**
   Subir o projeto para um repositório no GitHub, configurar a chave secreta da IA na Vercel e publicar o site para testar o link final no computador e no celular.

---

## 4. O que fica fora agora (Evoluções Futuras)
- Suporte a arquivos PDF gigantes (dezenas de páginas) e textos colados muito longos.
- Leitura de PDFs escaneados como foto (OCR).
- Login, cadastro, banco de dados com histórico, ranking entre colegas e painel para gestores.
- Integrações diretas com e-mail, WhatsApp ou sistemas internos.
- Certificados, áudio e modo multiplayer.
