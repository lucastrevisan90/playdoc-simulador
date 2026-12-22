# Entregas do Desafio ETEK — PlayDoc

- **Endereço público no ar:** https://playdoc-simulador.vercel.app/
- **Repositório no GitHub:** https://github.com/lucastrevisan90/playdoc-simulador
- **Integração principal:** Google Gemini API (`gemini-3.5-flash-lite`, plano gratuito)
- **Hospedagem:** Vercel (plano gratuito, deploy automático pelo GitHub)

---

## Etapa 4 — Plano do Projeto
- **Ferramenta instalada:** Antigravity
- **Peças propostas:** Telas em Next.js com Tailwind CSS, sem banco de dados externo (histórico local no navegador), sem login, IA com Google Gemini API, código guardado no GitHub e publicação na Vercel. Tudo no plano gratuito.
- **Plano completo:** ver `PLANO.md`.

---

## Etapa 5 — Primeira Versão
- **O que já funciona:**
  Já estão funcionando todas as telas no meu computador e também no link que subi na Vercel (https://playdoc-simulador.vercel.app/). Na primeira tela dá para subir um PDF de até 100 páginas (inclusive escaneado via OCR gratuito), colar um texto, colar um link da internet ou escolher um dos quatro exemplos prontos. Também dá para escolher se quero aprender o conteúdo primeiro (Fofoca no Grupo, Quadrinhos, Cartões Cômicos, Mito ou Verdade ou Escolha por mim) ou já ir direto para o teste de conhecimento, de regras ou para avaliar se vale aceitar um contrato (com análise de aderência e avisos "Não recomendo se..."). No final, dá para compartilhar o resumo direto no WhatsApp, por e-mail ou copiar o texto.

- **O erro que mais deu trabalho:**
  Quando fui testar o formato de conversa em grupo, os ícones dos personagens quebraram e apareceu um texto de link vazando na tela, além de várias palavras virem sem acento. Mandei um print explicando, ajustamos os avatares para aceitar só emoji e reforçamos a regra de acentuação. Depois deu erro de cache na pasta `.next` e falha ao montar o material interativo; limpamos o cache e reduzimos o modo "Escolha por mim" para 1 chamada de API com nova tentativa automática.

---

## Etapa 6 — Dados e Acesso
- **O que o projeto guarda:**
  Só o histórico recente das análises feitas, salvo direto no navegador da pessoa mesmo (`localStorage`), sem banco externo. Cada registro guarda o título do documento, qual modo foi usado, a data, o resultado (nota ou porcentagem de aderência) e a frase curta do veredito. O texto completo do PDF não fica guardado.
- **Quem vê o quê:**
  Qualquer pessoa que abrir o link consegue usar a ferramenta na hora. Como o histórico fica só no navegador de quem acessou, cada pessoa enxerga apenas o que ela mesma testou e pode apagar clicando em limpar.
- **O que nunca entra ou é exposto:**
  O arquivo PDF original e o texto colado nunca ficam salvos em servidor nenhum. A chave da API do Gemini também nunca entra no código do GitHub nem no navegador, ficando só em `.env.local` (local) e nas variáveis protegidas da Vercel.
- **Login:**
  Sem login nesta versão.

---

## Etapa 8 — Coloque no Ar e Revisão
- **Endereço público:** https://playdoc-simulador.vercel.app/
- **O que a revisão encontrou e consertou:**
  Nas chaves de API não tinha nada vazado (`.env.local` fora do GitHub). Na revisão, adicionamos limite de requisições por minuto na rota de PDF (por causa do OCR gratuito via Gemini) e, na rota nova de ler links da internet (`/api/extract-url`), bloqueio anti-SSRF contra endereços internos (`127.0.0.1`, `localhost`, IPs privados) e timeout de 12 segundos.
- **Teste real no ar:**
  Testado direto no endereço público lendo os Termos de Serviço do Google por URL (32.865 caracteres) no modo Avaliar se vale aceitar e testando Fofoca no Grupo no manual de exemplo. Pontos observados: sites que exigem login pedem para colar o texto manualmente e textos gigantes levam ~20s na tela de espera.

---

## Etapa 9 — Conclusão
- **O que mudou com o projeto no ar:**
  Antes eu pulava manual longo e clicava em "aceito" em contrato no susto sem ler direito, e agora jogo o PDF ou o link no PlayDoc e em menos de um minuto entendo o que interessa e vejo se vale a pena assinar.
- **Rotina semanal para manter vivo:**
  Usar sempre que aparecer PDF chato, regulamento ou contrato no trabalho e em casa, mandar o link para colegas testarem com os arquivos deles e conferir uma vez por semana se a cota gratuita do Gemini segue rodando liso na Vercel.
- **Opções de próximo problema grande na fila:**
  1. Criar uma versão pra empresas com login e painel pro gestor subir manuais internos e acompanhar se o time realmente aprendeu as regras.
  2. Fazer o PlayDoc comparar duas versões de um contrato ou regulamento, mostrar o que mudou de verdade e sugerir o que vale negociar antes de assinar.
  3. Conectar direto com WhatsApp e e-mail pra pessoa só encaminhar o PDF chato por lá e já receber o resumo e o joguinho na hora, sem precisar abrir o site.
