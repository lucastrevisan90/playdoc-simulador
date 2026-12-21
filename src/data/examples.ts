import type { ExampleDocument } from "@/types/game";

export const EXAMPLE_DOCUMENTS: ExampleDocument[] = [
  {
    id: "manual-home-office",
    title: "Manual de Home Office e Conduta",
    subtitle: "Regras de reembolso, horário, segurança de notebook e férias.",
    category: "Manual de Trabalho",
    recommendedMode: "entendimento",
    readingTime: "3 min de leitura original",
    sourceText: `MANUAL DE TRABALHO REMOTO E CONDUTA INTERNA — EMPRESA HORIZONTE (v2.4)

1. JORNADA E DISPONIBILIDADE
1.1. O horário núcleo de disponibilidade síncrona é das 10h às 16h (horário de Brasília), de segunda a sexta-feira. As demais 2 horas diárias são flexíveis.
1.2. Ausências superiores a 60 minutos durante o horário núcleo devem ser avisadas previamente no canal #status-equipe e registradas na agenda compartilhada.
1.3. Horas extras só podem ser realizadas mediante aprovação prévia por escrito do gestor direto. Horas trabalhadas sem autorização não geram banco de horas nem pagamento adicional.

2. EQUIPAMENTOS E SEGURANÇA DA INFORMAÇÃO
2.1. O notebook corporativo é de uso exclusivo profissional. É proibido instalar programas pessoais ou emprestá-lo a familiares.
2.2. Em redes Wi-Fi públicas (cafés, aeroportos, hotéis), o uso da VPN corporativa é obrigatório antes de acessar qualquer sistema interno ou e-mail.
2.3. Em caso de perda, furto ou roubo do equipamento, o colaborador deve avisar o time de TI pelo telefone de plantão em até 2 horas e registrar Boletim de Ocorrência em até 24 horas.

3. REEMBOLSO DE DESPESAS
3.1. A empresa oferece ajuda de custo mensal fixa de R$ 150,00 para internet e energia, paga em folha sem necessidade de nota fiscal.
3.2. Compras pontuais de ergonomia (cadeira, suporte de notebook, teclado) possuem teto anual de R$ 800,00, mas exigem aprovação prévia no portal de compras e nota fiscal emitida no CPF do colaborador. Compras feitas sem aprovação prévia não são reembolsadas.

4. COMUNICAÇÃO E REUNIÕES
4.1. Reuniões com clientes externos exigem câmera ligada, exceto em caso de instabilidade comprovada de internet.
4.2. Assuntos urgentes devem ser tratados por ligação ou mensagem direta com a tag [URGENTE]; e-mails têm prazo padrão de resposta de até 24 horas úteis.`,
    fallbackSets: [
      {
        verdict: {
          headline: "Manual direto ao ponto, mas exige atenção em aprovações prévias",
          summary:
            "As regras dão flexibilidade parcial de horário, mas são rígidas com aprovações prévias (horas extras e compras de ergonomia) e com segurança do notebook.",
          keyPoints: [
            "Horário núcleo obrigatório das 10h às 16h; ausências acima de 60 min exigem aviso prévio.",
            "Horas extras e compras de ergonomia só valem com aprovação antes.",
            "Wi-Fi público sempre exige VPN ligada antes de abrir sistemas internos.",
          ],
        },
        scenarios: [
          {
            id: 1,
            title: "Consulta médica no meio da tarde",
            situation:
              "Você marcou um dentista às 14h de terça-feira e vai ficar cerca de 1h30 fora. Como você deve agir segundo o manual?",
            options: [
              {
                id: "A",
                text: "Não precisa avisar ninguém, basta compensar as horas trabalhando até mais tarde.",
              },
              {
                id: "B",
                text: "Avisar antes no canal #status-equipe e bloquear o horário na agenda compartilhada.",
              },
              {
                id: "C",
                text: "Pedir autorização formal por e-mail para o RH com 48 horas de antecedência.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "Como 14h está dentro do horário núcleo (10h às 16h) e a ausência passa de 60 minutos, é obrigatório avisar previamente no #status-equipe e registrar na agenda.",
            ruleCitation: "Item 1.1 e 1.2 — Jornada e Disponibilidade",
            riskTag: "Horário núcleo",
          },
          {
            id: 2,
            title: "Promoção relâmpago de cadeira ergonômica",
            situation:
              "Você achou uma cadeira ergonômica excelente por R$ 750,00 numa promoção que acaba em 1 hora. Você compra logo para não perder o desconto e manda a nota fiscal depois?",
            options: [
              {
                id: "A",
                text: "Sim, está abaixo do teto de R$ 800,00 e a nota no meu CPF garante o reembolso.",
              },
              {
                id: "B",
                text: "Não compro ainda: o manual exige aprovação prévia no portal de compras antes de pagar.",
              },
              {
                id: "C",
                text: "Compro usando a ajuda de custo mensal de R$ 150,00 acumulada.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "Mesmo dentro do teto de R$ 800,00, compras de ergonomia feitas sem aprovação prévia no portal não são reembolsadas.",
            ruleCitation: "Item 3.2 — Reembolso de Despesas",
            riskTag: "Sem reembolso",
          },
          {
            id: 3,
            title: "Trabalhando de uma cafeteria",
            situation:
              "Sua internet de casa caiu e você foi responder e-mails corporativos usando o Wi-Fi gratuito de um café perto de casa. O que você precisa fazer primeiro?",
            options: [
              {
                id: "A",
                text: "Ligar a VPN corporativa antes de abrir o e-mail ou qualquer sistema da empresa.",
              },
              {
                id: "B",
                text: "Abrir o e-mail rápido pelo navegador em aba anônima, que já resolve.",
              },
              {
                id: "C",
                text: "Avisar o cliente que você está no café e desligar o antivírus para a rede ficar mais rápida.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "Em qualquer Wi-Fi público (cafés, aeroportos, hotéis), a VPN corporativa precisa estar ativa antes de acessar sistemas internos ou e-mail.",
            ruleCitation: "Item 2.2 — Equipamentos e Segurança",
            riskTag: "Segurança",
          },
          {
            id: 4,
            title: "Projeto atrasado na sexta-feira",
            situation:
              "Às 18h de sexta-feira, você percebe que falta trabalho e decide ficar mais 3 horas por conta própria para adiantar e somar no banco de horas. O que diz a regra?",
            options: [
              {
                id: "A",
                text: "Ótima iniciativa: as 3 horas entram automaticamente no banco de horas.",
              },
              {
                id: "B",
                text: "Sem aprovação prévia por escrito do gestor, essas horas não geram banco de horas nem pagamento.",
              },
              {
                id: "C",
                text: "Você pode fazer até 2 horas sem avisar, só a terceira precisa de aprovação.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "O manual deixa claro que hora extra só vale com aprovação prévia por escrito do gestor direto.",
            ruleCitation: "Item 1.3 — Jornada e Disponibilidade",
            riskTag: "Hora extra",
          },
          {
            id: 5,
            title: "Notebook furtado no trajeto",
            situation:
              "Infelizmente sua mochila com o notebook corporativo foi furtada às 19h. Qual é o primeiro prazo crítico que você precisa cumprir?",
            options: [
              {
                id: "A",
                text: "Avisar o time de TI no telefone de plantão em até 2 horas (e fazer o B.O. em até 24 horas).",
              },
              {
                id: "B",
                text: "Esperar o expediente do dia seguinte às 10h para abrir um chamado normal.",
              },
              {
                id: "C",
                text: "Apenas mandar um e-mail para o gestor contando o que aconteceu.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "Em caso de perda, furto ou roubo, o plantão de TI deve ser acionado em até 2 horas para proteger os dados, seguido de Boletim de Ocorrência em até 24 horas.",
            ruleCitation: "Item 2.3 — Equipamentos e Segurança",
            riskTag: "Prazo crítico",
          },
        ],
      },
      {
        verdict: {
          headline: "Manual direto ao ponto, mas exige atenção em aprovações prévias",
          summary:
            "Nesta nova rodada, revisamos detalhes de comunicação, uso pessoal do equipamento e ajuda de custo fixa.",
          keyPoints: [
            "Notebook corporativo é exclusivo para trabalho e não pode ser emprestado.",
            "Ajuda de custo de R$ 150,00 cai em folha sem nota fiscal.",
            "Assuntos urgentes não devem ficar parados esperando resposta de e-mail.",
          ],
        },
        scenarios: [
          {
            id: 1,
            title: "Filho pedindo o notebook para jogar",
            situation:
              "No domingo à tarde, seu sobrinho pede o notebook da empresa emprestado por 1 hora para instalar um jogo leve. Pode emprestar?",
            options: [
              {
                id: "A",
                text: "Pode, desde que desinstale o jogo antes de segunda-feira.",
              },
              {
                id: "B",
                text: "Não pode: o notebook é de uso exclusivo profissional e é proibido emprestar a familiares ou instalar apps pessoais.",
              },
              {
                id: "C",
                text: "Pode, se você ligar a VPN antes.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "O equipamento corporativo não pode ser emprestado a familiares nem receber programas pessoais.",
            ruleCitation: "Item 2.1 — Equipamentos e Segurança",
            riskTag: "Uso indevido",
          },
          {
            id: 2,
            title: "Nota fiscal da conta de luz",
            situation:
              "No fim do mês, um colega novo pergunta onde deve enviar a conta de internet e energia para receber os R$ 150,00 de ajuda de custo. O que você responde?",
            options: [
              {
                id: "A",
                text: "Não precisa enviar nota fiscal: a ajuda de custo de R$ 150,00 é fixa e paga direto em folha.",
              },
              {
                id: "B",
                text: "Precisa subir as duas contas no portal de compras até o dia 5.",
              },
              {
                id: "C",
                text: "Só recebe se a conta de luz estiver no nome da empresa.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "A ajuda de custo mensal de R$ 150,00 é paga em folha sem exigência de nota fiscal (diferente dos itens de ergonomia).",
            ruleCitation: "Item 3.1 — Reembolso de Despesas",
            riskTag: "Benefício",
          },
          {
            id: 3,
            title: "Sistema fora do ar com cliente esperando",
            situation:
              "Um cliente relata um problema urgente que precisa ser resolvido em 15 minutos. Você manda um e-mail normal para o responsável e aguarda?",
            options: [
              {
                id: "A",
                text: "Sim, e-mail é o canal oficial para tudo e deve ser lido na hora.",
              },
              {
                id: "B",
                text: "Não: e-mails têm prazo de até 24h úteis; urgências pedem ligação ou mensagem direta com [URGENTE].",
              },
              {
                id: "C",
                text: "Basta postar no canal #status-equipe.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "O manual define prazo de 24 horas úteis para e-mails e orienta usar ligação ou mensagem direta com a tag [URGENTE] em casos críticos.",
            ruleCitation: "Item 4.2 — Comunicação e Reuniões",
            riskTag: "Comunicação",
          },
          {
            id: 4,
            title: "Reunião externa com câmera fechada",
            situation:
              "Você está numa call com um cliente novo. Sua internet está ótima, mas você prefere deixar a câmera desligada porque não arrumou o cabelo. Está tudo bem?",
            options: [
              {
                id: "A",
                text: "Sim, câmera é sempre opcional no home office.",
              },
              {
                id: "B",
                text: "Não: reuniões com clientes externos exigem câmera ligada, salvo instabilidade comprovada de internet.",
              },
              {
                id: "C",
                text: "Só precisa ligar a câmera nos primeiros 2 minutos.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A câmera ligada é obrigatória em reuniões com clientes externos, exceto quando há instabilidade real de conexão.",
            ruleCitation: "Item 4.1 — Comunicação e Reuniões",
            riskTag: "Postura",
          },
          {
            id: 5,
            title: "Começar mais cedo para sair mais cedo",
            situation:
              "Você quer trabalhar das 8h às 17h (com 1h de almoço) para ir à academia às 17h30. Essa organização respeita o manual?",
            options: [
              {
                id: "A",
                text: "Sim, porque você cobre 100% do horário núcleo (10h às 16h) e usa as 2 horas flexíveis no início do dia.",
              },
              {
                id: "B",
                text: "Não, todos são obrigados a trabalhar exatamente das 9h às 18h.",
              },
              {
                id: "C",
                text: "Só pode fazer isso se pedir aprovação escrita todo dia.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "O horário núcleo obrigatório é das 10h às 16h; as outras 2 horas diárias são flexíveis.",
            ruleCitation: "Item 1.1 — Jornada e Disponibilidade",
            riskTag: "Flexibilidade",
          },
        ],
      },
    ],
  },
  {
    id: "termos-app-fotos",
    title: "Termos de Uso — App de Fotos Grátis",
    subtitle: "Cláusulas escondidas sobre direitos de imagem, renovação e dados.",
    category: "Termos e Condições",
    recommendedMode: "aceite",
    readingTime: "4 min de letra miúda",
    sourceText: `TERMOS DE USO E POLÍTICA DE LICENCIAMENTO — PIXELMAGIC APP (VERSÃO 4.1)

1. LICENÇA SOBRE SUAS FOTOS E VÍDEOS
1.1. Ao enviar qualquer foto ou vídeo para edição no aplicativo gratuito, o usuário concede à PixelMagic licença mundial, irrevogável, perpétua, gratuita e transferível para usar, reproduzir, modificar, exibir publicamente e utilizar tais imagens para treinamento de modelos de inteligência artificial e campanhas publicitárias próprias ou de parceiros comerciais.
1.2. A exclusão da conta pelo usuário não revoga a licença concedida para conteúdos já processados ou incorporados em bases de treinamento e anúncios ativos.

2. PERÍODO DE TESTE E ASSINATURA
2.1. O aplicativo oferece 3 dias de teste gratuito do plano Pro mediante cadastro de cartão de crédito.
2.2. Caso o cancelamento não seja solicitado com no mínimo 24 horas de antecedência antes do fim do 3º dia, a assinatura anual de R$ 299,90 será cobrada integralmente em parcela única, sem direito a reembolso proporcional após a cobrança.

3. COMPARTILHAMENTO DE DADOS
3.1. O aplicativo coleta localização precisa em segundo plano, lista de contatos e metadados de todas as fotos da galeria, podendo compartilhar essas informações com corretoras de dados e redes de anúncios terceirizadas.

4. ALTERAÇÃO DOS TERMOS E FORO
4.1. A PixelMagic pode alterar estes termos a qualquer momento sem aviso prévio. Continuar com o aplicativo instalado no celular equivale à aceitação automática das novas regras.
4.2. Qualquer disputa judicial deverá ser resolvida exclusivamente em arbitragem privada no Estado de Delaware (EUA), renunciando o usuário a ações coletivas.`,
    fallbackSets: [
      {
        verdict: {
          headline: "Sinal vermelho: termos muito abusivos para um app gratuito",
          summary:
            "Este contrato pede cessão perpétua das suas fotos (inclusive para anúncios), cobra assinatura anual inteira se você esquecer de cancelar 24h antes e coleta dados excessivos.",
          recommendation: "recusar",
          keyPoints: [
            "Suas fotos podem ser usadas em anúncios e treino de IA mesmo depois de apagar a conta.",
            "Teste de 3 dias vira cobrança anual de R$ 299,90 se não cancelar 24h antes.",
            "Coleta localização em segundo plano e lista de contatos para vender/compartilhar com terceiros.",
          ],
        },
        scenarios: [
          {
            id: 1,
            title: "Sua foto de família num anúncio",
            situation:
              "Você editou uma foto sua na praia usando o app grátis. Meses depois, vê essa mesma foto num anúncio pago do app nas redes sociais. Pelos termos, eles podem fazer isso?",
            options: [
              {
                id: "A",
                text: "Não, porque o app é só um editor e a foto continua 100% privada.",
              },
              {
                id: "B",
                text: "Sim — você deu licença mundial, perpétua e gratuita para usarem suas fotos até em campanhas publicitárias.",
              },
              {
                id: "C",
                text: "Só podem usar se te pagarem direitos autorais antes.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 1.1 transfere licença irrevogável e perpétua para a empresa e parceiros usarem suas fotos em anúncios e treino de IA.",
            ruleCitation: "Cláusula 1.1 — Licença sobre Fotos e Vídeos",
            riskTag: "Direito de imagem",
          },
          {
            id: 2,
            title: "Cancelando no último dia do teste grátis",
            situation:
              "Você ativou o teste de 3 dias na segunda-feira e resolve cancelar na quarta-feira à noite, 5 horas antes de completar 3 dias. O que acontece?",
            options: [
              {
                id: "A",
                text: "A cobrança anual de R$ 299,90 ainda é feita, porque o cancelamento precisava ser pedido 24 horas antes do fim.",
              },
              {
                id: "B",
                text: "Você não paga nada porque cancelou antes de completar 72 horas.",
              },
              {
                id: "C",
                text: "Eles cobram apenas 1 mês proporcional e devolvem o resto.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "Os termos exigem cancelamento com pelo menos 24h de antecedência; fora desse prazo, cobram o valor anual inteiro de R$ 299,90 sem reembolso proporcional.",
            ruleCitation: "Cláusula 2.2 — Período de Teste e Assinatura",
            riskTag: "Cobrança surpresa",
          },
          {
            id: 3,
            title: "Apagar a conta resolve?",
            situation:
              "Você se arrependeu de subir suas fotos e apagou a conta do aplicativo. Isso cancela a autorização para usarem as fotos que você já enviou?",
            options: [
              {
                id: "A",
                text: "Sim, apagar a conta apaga imediatamente todas as licenças e cópias.",
              },
              {
                id: "B",
                text: "Não: o contrato diz que excluir a conta não revoga a licença para fotos já processadas ou em anúncios ativos.",
              },
              {
                id: "C",
                text: "Só cancela se você mandar carta registrada.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 1.2 explicita que excluir a conta não cancela a licença de imagens já processadas ou incorporadas em bases de IA e anúncios.",
            ruleCitation: "Cláusula 1.2 — Exclusão da Conta",
            riskTag: "Cláusula irrevogável",
          },
          {
            id: 4,
            title: "Privacidade da galeria e contatos",
            situation:
              "O aplicativo só usa a foto que você escolheu editar ou ele coleta outros dados do seu celular?",
            options: [
              {
                id: "A",
                text: "Só acessa a foto selecionada no momento da edição.",
              },
              {
                id: "B",
                text: "Coleta localização em segundo plano, lista de contatos e metadados da galeria e pode compartilhar com corretoras de dados.",
              },
              {
                id: "C",
                text: "Coleta apenas o modelo do celular para evitar travamentos.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 3.1 autoriza coleta ampla de localização contínua, contatos e metadados da galeria com repasse a terceiros.",
            ruleCitation: "Cláusula 3.1 — Compartilhamento de Dados",
            riskTag: "Privacidade",
          },
          {
            id: 5,
            title: "Mudança nas regras sem avisar",
            situation:
              "Se a empresa mudar o contrato amanhã sem te mandar nenhum aviso e você apenas deixar o app instalado no celular, o que diz o termo?",
            options: [
              {
                id: "A",
                text: "Nada muda até você clicar em 'Aceito' de novo.",
              },
              {
                id: "B",
                text: "Só de manter o app instalado já conta como aceitação automática das novas regras.",
              },
              {
                id: "C",
                text: "Você tem 30 dias para decidir se aceita as mudanças.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 4.1 permite alterar o contrato sem aviso prévio e considera manter o app instalado como aceite automático.",
            ruleCitation: "Cláusula 4.1 — Alteração dos Termos",
            riskTag: "Pegadinha",
          },
        ],
      },
      {
        verdict: {
          headline: "Sinal vermelho: termos muito abusivos para um app gratuito",
          summary:
            "Mesmo olhando por outro ângulo, o contrato retira direitos importantes de reembolso, foro e controle sobre suas imagens.",
          recommendation: "recusar",
          keyPoints: [
            "Disputas são jogadas para arbitragem privada nos EUA.",
            "Não há reembolso proporcional depois da cobrança anual.",
            "A licença sobre suas imagens pode ser transferida a parceiros comerciais.",
          ],
        },
        scenarios: [
          {
            id: 1,
            title: "Se precisar processar a empresa",
            situation:
              "Você teve um prejuízo sério com o app e quer entrar com uma ação no Brasil ou participar de uma ação coletiva. O que o contrato tenta impor?",
            options: [
              {
                id: "A",
                text: "Arbitragem privada exclusiva nos EUA (Delaware) e renúncia a ações coletivas.",
              },
              {
                id: "B",
                text: "Atendimento obrigatório no Procon da sua cidade.",
              },
              {
                id: "C",
                text: "Mediação gratuita pelo próprio aplicativo em 5 dias.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "A cláusula 4.2 tenta obrigar arbitragem privada em Delaware (EUA) e proíbe ações coletivas.",
            ruleCitation: "Cláusula 4.2 — Foro e Arbitragem",
            riskTag: "Foro abusivo",
          },
          {
            id: 2,
            title: "Parceiros comerciais usando suas fotos",
            situation:
              "A licença que você concede serve apenas para a própria PixelMagic ou ela pode repassar suas fotos para outras empresas?",
            options: [
              {
                id: "A",
                text: "É exclusiva da PixelMagic e intransferível.",
              },
              {
                id: "B",
                text: "É transferível e permite uso em campanhas de parceiros comerciais.",
              },
              {
                id: "C",
                text: "Só pode ser compartilhada com universidades sem fins lucrativos.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 1.1 afirma que a licença é transferível e abrange campanhas de parceiros comerciais.",
            ruleCitation: "Cláusula 1.1 — Licença Transferível",
            riskTag: "Cessão ampla",
          },
          {
            id: 3,
            title: "Teste grátis pede cartão?",
            situation:
              "Um amigo disse que o teste de 3 dias não tem risco porque não pede forma de pagamento. Isso confere com o documento?",
            options: [
              {
                id: "A",
                text: "Não confere: o teste de 3 dias exige cadastro de cartão de crédito e renova automaticamente para o plano anual.",
              },
              {
                id: "B",
                text: "Confere: o app só pede cartão depois de 30 dias.",
              },
              {
                id: "C",
                text: "O teste é pago via Pix avulso sem renovação.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "As cláusulas 2.1 e 2.2 mostram que o teste de 3 dias exige cartão e converte automaticamente em cobrança anual.",
            ruleCitation: "Cláusulas 2.1 e 2.2 — Teste e Assinatura",
            riskTag: "Renovação automática",
          },
          {
            id: 4,
            title: "Desistiu no 2º mês do plano anual",
            situation:
              "Você foi cobrado pelos R$ 299,90 do plano anual, usou só por 1 mês e pediu devolução dos 11 meses restantes. O que diz o contrato?",
            options: [
              {
                id: "A",
                text: "Devolvem 100% proporcional aos meses não usados.",
              },
              {
                id: "B",
                text: "Não há direito a reembolso proporcional após a cobrança.",
              },
              {
                id: "C",
                text: "Devolvem metade do valor em créditos no app.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 2.2 afirma que a cobrança é em parcela única sem direito a reembolso proporcional.",
            ruleCitation: "Cláusula 2.2 — Sem Reembolso",
            riskTag: "Financeiro",
          },
          {
            id: 5,
            title: "Treinamento de Inteligência Artificial",
            situation:
              "Você não quer que seu rosto seja usado para treinar modelos de IA. Se usar o app gratuito, você está protegido disso?",
            options: [
              {
                id: "A",
                text: "Sim, o app não menciona Inteligência Artificial nos termos.",
              },
              {
                id: "B",
                text: "Não: ao enviar qualquer foto ou vídeo, você autoriza o uso para treinamento de modelos de IA.",
              },
              {
                id: "C",
                text: "Só vídeos são usados para IA; fotos ficam de fora.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 1.1 inclui expressamente fotos e vídeos para treinamento de modelos de IA.",
            ruleCitation: "Cláusula 1.1 — Treinamento de IA",
            riskTag: "Dados biométricos/IA",
          },
        ],
      },
    ],
  },
  {
    id: "contrato-freelance",
    title: "Contrato de Prestação de Serviço Freelance",
    subtitle: "Prazo de pagamento, alterações ilimitadas e multa de rescisão.",
    category: "Contrato de Serviço",
    recommendedMode: "aceite",
    readingTime: "3 min de leitura original",
    sourceText: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE DESIGN — AGÊNCIA NOVA ONDA

1. ESCOPO E REVISÕES
1.1. O Contratado entregará a identidade visual completa em até 15 dias corridos a partir da assinatura.
1.2. Estão incluídas revisões ilimitadas até a aprovação final do cliente, sem acréscimo no valor acordado.

2. VALOR E PAGAMENTO
2.1. O valor total do projeto é de R$ 4.000,00.
2.2. O pagamento será realizado em parcela única, 45 dias após a aprovação final do cliente, mediante emissão de nota fiscal. Não há pagamento de sinal/entrada.

3. PROPRIEDADE INTELECTUAL E PORTFÓLIO
3.1. Todos os direitos autorais e arquivos editáveis passam a ser da Contratante assim que entregues, mesmo antes da quitação financeira.
3.2. O Contratado não poderá exibir o projeto em seu portfólio pessoal ou redes sociais sem autorização expressa por escrito.

4. CANCELAMENTO E MULTA
4.1. A Contratante pode cancelar o projeto a qualquer momento sem pagar multa, quitando apenas etapas que considerar aproveitáveis.
4.2. Se o Contratado desistir antes da aprovação final, deverá pagar multa de 50% do valor total (R$ 2.000,00) em até 5 dias úteis.`,
    fallbackSets: [
      {
        verdict: {
          headline: "Atenção alta: contrato muito desequilibrado contra quem presta o serviço",
          summary:
            "Antes de assinar, vale negociar pontos críticos: revisões ilimitadas, zero sinal, pagamento só 45 dias depois e multa de 50% apenas para o prestador.",
          recommendation: "atencao",
          keyPoints: [
            "Revisões ilimitadas sem custo extra podem travar o projeto para sempre.",
            "Sem entrada e pagamento só 45 dias após aprovação final.",
            "Direitos e arquivos editáveis vão para o cliente antes mesmo de você receber.",
          ],
        },
        scenarios: [
          {
            id: 1,
            title: "Cliente pedindo a 12ª versão do logotipo",
            situation:
              "Você já fez 11 rodadas de ajustes no logotipo e o cliente pediu para refazer tudo de novo do zero. Você pode cobrar hora extra por esse contrato?",
            options: [
              {
                id: "A",
                text: "Não: o contrato prevê revisões ilimitadas até a aprovação final sem nenhum acréscimo de valor.",
              },
              {
                id: "B",
                text: "Sim, após 3 rodadas você pode cobrar adicional automaticamente.",
              },
              {
                id: "C",
                text: "Você pode encerrar o contrato sem multa depois da 5ª revisão.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "A cláusula 1.2 inclui revisões ilimitadas sem custo extra — um risco enorme de escopo infinito se não for limitado antes de assinar.",
            ruleCitation: "Cláusula 1.2 — Escopo e Revisões",
            riskTag: "Escopo infinito",
          },
          {
            id: 2,
            title: "Quando o dinheiro cai na conta?",
            situation:
              "Você assina hoje e entrega tudo certinho em 15 dias. Quando você recebe a primeira parcela?",
            options: [
              {
                id: "A",
                text: "50% na assinatura e 50% na entrega.",
              },
              {
                id: "B",
                text: "Não há entrada: você recebe tudo de uma vez só 45 dias depois da aprovação final.",
              },
              {
                id: "C",
                text: "Em 7 dias úteis após enviar o primeiro rascunho.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 2.2 elimina o sinal e joga o pagamento único para 45 dias após a aprovação final.",
            ruleCitation: "Cláusula 2.2 — Valor e Pagamento",
            riskTag: "Fluxo de caixa",
          },
          {
            id: 3,
            title: "Cliente cancelou no meio do trabalho",
            situation:
              "Você já trabalhou 12 dias, mas a agência decidiu cancelar o projeto porque perdeu o cliente final. Ela precisa pagar multa?",
            options: [
              {
                id: "A",
                text: "Sim, paga 50% de multa igual ao prestador.",
              },
              {
                id: "B",
                text: "Não paga multa nenhuma e só paga o que ela mesma considerar 'aproveitável'.",
              },
              {
                id: "C",
                text: "Paga obrigatoriamente 100% do valor do contrato.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 4.1 isenta a contratante de multa e deixa subjetivo o que será pago, enquanto a cláusula 4.2 aplica multa de 50% se você desistir.",
            ruleCitation: "Cláusulas 4.1 e 4.2 — Cancelamento e Multa",
            riskTag: "Desequilíbrio",
          },
          {
            id: 4,
            title: "Postar o trabalho no seu portfólio",
            situation:
              "O projeto ficou lindo e foi aprovado. Você já pode publicar as imagens no seu Instagram e portfólio para atrair novos clientes?",
            options: [
              {
                id: "A",
                text: "Sim, todo designer pode divulgar o próprio trabalho após a entrega.",
              },
              {
                id: "B",
                text: "Não sem autorização expressa por escrito da agência.",
              },
              {
                id: "C",
                text: "Pode, desde que espere 45 dias.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 3.2 proíbe exibir o trabalho no portfólio ou redes sociais sem autorização expressa por escrito.",
            ruleCitation: "Cláusula 3.2 — Portfólio",
            riskTag: "Divulgação",
          },
          {
            id: 5,
            title: "Arquivos editáveis antes do pagamento",
            situation:
              "O cliente pede os arquivos abertos/editáveis logo na entrega, mas só vai pagar 45 dias depois. O contrato te protege para segurar os editáveis até receber?",
            options: [
              {
                id: "A",
                text: "Sim, os direitos só passam ao cliente depois do pagamento.",
              },
              {
                id: "B",
                text: "Não: os direitos autorais e arquivos editáveis já passam a ser da contratante na entrega, antes da quitação.",
              },
              {
                id: "C",
                text: "Arquivos editáveis não fazem parte deste contrato.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 3.1 transfere direitos e arquivos editáveis já na entrega, mesmo antes do pagamento cair.",
            ruleCitation: "Cláusula 3.1 — Propriedade Intelectual",
            riskTag: "Risco de calote",
          },
        ],
      },
      {
        verdict: {
          headline: "Atenção alta: contrato muito desequilibrado contra quem presta o serviço",
          summary:
            "Vale renegociar prazo de entrega, multa unilateral e emissão de nota fiscal antes de fechar.",
          recommendation: "atencao",
          keyPoints: [
            "Prazo conta em dias corridos (inclui fins de semana e feriados).",
            "Multa de R$ 2.000,00 vence em apenas 5 dias úteis se o prestador desistir.",
            "Pagamento exige emissão de nota fiscal e aprovação formal.",
          ],
        },
        scenarios: [
          {
            id: 1,
            title: "Contagem do prazo de 15 dias",
            situation:
              "O contrato fala em 15 dias para entrega. Finais de semana e feriados entram na conta?",
            options: [
              {
                id: "A",
                text: "Sim, o prazo é de 15 dias corridos a partir da assinatura.",
              },
              {
                id: "B",
                text: "Não, são 15 dias úteis.",
              },
              {
                id: "C",
                text: "O prazo só começa depois que o cliente aprova o briefing.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "A cláusula 1.1 especifica 15 dias corridos contados direto da assinatura.",
            ruleCitation: "Cláusula 1.1 — Prazo de Entrega",
            riskTag: "Prazo",
          },
          {
            id: 2,
            title: "Desistência por imprevisto pessoal",
            situation:
              "Se você precisar desistir do projeto no 10º dia por um imprevisto, qual o custo previsto?",
            options: [
              {
                id: "A",
                text: "Nenhum, já que você ainda não recebeu nada.",
              },
              {
                id: "B",
                text: "Multa de 50% do valor total (R$ 2.000,00) paga em até 5 dias úteis.",
              },
              {
                id: "C",
                text: "Multa de 10% descontada do próximo projeto.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 4.2 prevê multa pesada de R$ 2.000,00 em até 5 dias úteis se o prestador desistir antes da aprovação final.",
            ruleCitation: "Cláusula 4.2 — Multa de Desistência",
            riskTag: "Multa pesada",
          },
          {
            id: 3,
            title: "Recebimento sem nota fiscal",
            situation:
              "Você trabalha como pessoa física e não emite nota fiscal. Consegue receber normalmente segundo o texto?",
            options: [
              {
                id: "A",
                text: "Sim, basta mandar a chave Pix.",
              },
              {
                id: "B",
                text: "Não: o pagamento está condicionado à emissão de nota fiscal.",
              },
              {
                id: "C",
                text: "A agência desconta 5% e paga sem nota.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 2.2 exige emissão de nota fiscal para liberar o pagamento.",
            ruleCitation: "Cláusula 2.2 — Nota Fiscal",
            riskTag: "Burocracia",
          },
          {
            id: 4,
            title: "Cliente demorou 30 dias para aprovar",
            situation:
              "Você entregou no prazo, mas o cliente demorou 30 dias para responder e aprovar. Os 45 dias para pagamento contam da sua entrega ou da aprovação dele?",
            options: [
              {
                id: "A",
                text: "Da sua entrega inicial.",
              },
              {
                id: "B",
                text: "Apenas após a aprovação final do cliente — ou seja, você pode esperar 75 dias ou mais.",
              },
              {
                id: "C",
                text: "Se o cliente não responder em 5 dias, aprova automaticamente.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "Como não há aprovação automática e os 45 dias só contam após a aprovação final, qualquer atraso do cliente empurra seu pagamento.",
            ruleCitation: "Cláusula 2.2 — Gatilho de Pagamento",
            riskTag: "Atraso oculto",
          },
          {
            id: 5,
            title: "Mostrar o rascunho nos Stories",
            situation:
              "Durante a criação, você quer postar um bastidor rápido nos Stories mostrando a tela do projeto sem autorização. Pode?",
            options: [
              {
                id: "A",
                text: "Pode, porque ainda é só um rascunho.",
              },
              {
                id: "B",
                text: "Não: o contrato proíbe exibir o projeto em redes sociais ou portfólio sem autorização expressa por escrito.",
              },
              {
                id: "C",
                text: "Pode se marcar o perfil da agência.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "A cláusula 3.2 barra exibição tanto em portfólio quanto em redes sociais sem autorização por escrito.",
            ruleCitation: "Cláusula 3.2 — Redes Sociais",
            riskTag: "Confidencialidade",
          },
        ],
      },
    ],
  },
  {
    id: "apostila-lgpd",
    title: "Resumo de Apostila: LGPD no Dia a Dia",
    subtitle: "Conceitos práticos sobre dados sensíveis, consentimento e vazamentos.",
    category: "Estudo / Apostila",
    recommendedMode: "conhecimento",
    readingTime: "3 min de leitura original",
    sourceText: `APOSTILA PRÁTICA DE PROTEÇÃO DE DADOS (LGPD — LEI 13.709/2018)

1. DADO PESSOAL VS. DADO SENSÍVEL
1.1. Dado pessoal é qualquer informação que identifica ou pode identificar uma pessoa natural (nome, CPF, e-mail, endereço, placa de carro).
1.2. Dado pessoal sensível exige proteção reforçada: origem racial ou étnica, convicção religiosa, opinião política, filiação a sindicato, dado referente à saúde ou à vida sexual, dado genético ou biométrico.

2. BASES LEGAIS E CONSENTIMENTO
2.1. O consentimento não é a única base legal. Uma empresa pode tratar dados sem pedir consentimento quando precisa cumprir obrigação legal (ex.: emitir nota fiscal), executar contrato ou proteger a vida.
2.2. Quando o tratamento depende de consentimento, ele deve ser livre, informado e para finalidade específica. Autorizações genéricas ("aceito que usem meus dados para qualquer fim") são nulas.

3. DIREITOS DO TITULAR
3.1. O titular pode pedir a qualquer momento: confirmação de existência de tratamento, acesso aos dados, correção de dados incompletos e revogação do consentimento.
3.2. A empresa não é obrigada a apagar dados cuja guarda seja exigida por lei (por exemplo, registros fiscais ou trabalhistas dentro do prazo legal).

4. INCIDENTES DE SEGURANÇA
4.1. Em caso de incidente que possa gerar risco ou dano relevante aos titulares, o controlador deve comunicar tanto a ANPD (Autoridade Nacional de Proteção de Dados) quanto os titulares afetados em prazo razoável.`,
    fallbackSets: [
      {
        verdict: {
          headline: "Conceitos essenciais da LGPD revisados na prática",
          summary:
            "A LGPD não proíbe usar dados, mas exige finalidade clara, cuidado redobrado com dados sensíveis e transparência em vazamentos.",
          keyPoints: [
            "Saúde e biometria são dados sensíveis e pedem proteção reforçada.",
            "Consentimento não é a única base legal (obrigação legal e contrato também valem).",
            "Vazamento com risco relevante exige aviso à ANPD e às pessoas afetadas.",
          ],
        },
        scenarios: [
          {
            id: 1,
            title: "Cadastro com digital na portaria",
            situation:
              "Um prédio comercial começa a coletar a impressão digital (biometria) de visitantes. Como a LGPD classifica esse dado?",
            options: [
              {
                id: "A",
                text: "Dado pessoal comum, igual ao nome completo.",
              },
              {
                id: "B",
                text: "Dado pessoal sensível, que exige proteção reforçada.",
              },
              {
                id: "C",
                text: "Dado público, porque é coletado na portaria.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "Dados biométricos entram na categoria de dados pessoais sensíveis, exigindo cuidados extras de segurança.",
            ruleCitation: "Item 1.2 — Dado Pessoal Sensível",
            riskTag: "Dado sensível",
          },
          {
            id: 2,
            title: "Cliente pedindo para apagar nota fiscal",
            situation:
              "Um cliente comprou um produto há 6 meses e agora pede para a loja apagar todos os dados dele, incluindo o registro da nota fiscal. A loja deve apagar a nota?",
            options: [
              {
                id: "A",
                text: "Sim, o titular sempre pode mandar apagar qualquer registro.",
              },
              {
                id: "B",
                text: "Não: a empresa não é obrigada a apagar dados cuja guarda é exigida por lei, como registros fiscais.",
              },
              {
                id: "C",
                text: "Só pode manter se o cliente assinar um novo consentimento.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "O direito de exclusão não se sobrepõe a obrigações legais de guarda, como documentos fiscais ou trabalhistas.",
            ruleCitation: "Item 3.2 — Direitos do Titular",
            riskTag: "Obrigação legal",
          },
          {
            id: 3,
            title: "Cláusula 'use meus dados para tudo'",
            situation:
              "Um formulário online tem uma caixinha dizendo: 'Aceito que a empresa use meus dados para qualquer finalidade futura'. Esse consentimento vale?",
            options: [
              {
                id: "A",
                text: "Não: autorizações genéricas são nulas; o consentimento precisa ter finalidade específica.",
              },
              {
                id: "B",
                text: "Sim, desde que a pessoa tenha marcado a caixinha voluntariamente.",
              },
              {
                id: "C",
                text: "Vale apenas para dados não sensíveis.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "Pelo item 2.2, consentimentos genéricos são nulos; o titular precisa saber exatamente para quê o dado será usado.",
            ruleCitation: "Item 2.2 — Consentimento",
            riskTag: "Nulidade",
          },
          {
            id: 4,
            title: "Vazamento de planilha de clientes",
            situation:
              "Uma planilha com CPF e dados de saúde de clientes vazou na internet, gerando alto risco. Quem precisa ser avisado?",
            options: [
              {
                id: "A",
                text: "Apenas a diretoria interna, para evitar desgaste de imagem.",
              },
              {
                id: "B",
                text: "Tanto a ANPD quanto os titulares afetados, em prazo razoável.",
              },
              {
                id: "C",
                text: "Somente a ANPD, nunca os clientes.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "Quando o incidente traz risco ou dano relevante, a comunicação deve ser feita à ANPD e aos titulares afetados.",
            ruleCitation: "Item 4.1 — Incidentes de Segurança",
            riskTag: "Vazamento",
          },
          {
            id: 5,
            title: "Precisa de consentimento para entregar compra?",
            situation:
              "Uma loja precisa do endereço do comprador para entregar o pedido. Ela depende de consentimento separado ou existe outra base legal?",
            options: [
              {
                id: "A",
                text: "Depende obrigatoriamente de consentimento separado.",
              },
              {
                id: "B",
                text: "Pode tratar o endereço com base na execução do contrato de compra e venda, sem precisar de consentimento separado.",
              },
              {
                id: "C",
                text: "Endereço não é considerado dado pessoal.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "O consentimento não é a única base legal; executar um contrato (como entregar um produto comprado) autoriza o uso dos dados necessários.",
            ruleCitation: "Item 2.1 — Bases Legais",
            riskTag: "Base legal",
          },
        ],
      },
      {
        verdict: {
          headline: "Conceitos essenciais da LGPD revisados na prática",
          summary:
            "Excelente segunda revisão sobre identificação de dados pessoais, direitos do titular e limites de consentimento.",
          keyPoints: [
            "Qualquer dado que possa identificar alguém (até placa de carro) é dado pessoal.",
            "O titular pode corrigir dados incompletos e revogar consentimentos.",
            "Opinião política e filiação sindical também são dados sensíveis.",
          ],
        },
        scenarios: [
          {
            id: 1,
            title: "Placa de carro é dado pessoal?",
            situation:
              "Um estacionamento grava a placa do carro dos clientes e afirma que isso não tem nada a ver com LGPD porque não tem nome nem CPF. Isso está certo?",
            options: [
              {
                id: "A",
                text: "Está errado: a placa pode identificar uma pessoa natural e, portanto, é dado pessoal.",
              },
              {
                id: "B",
                text: "Está certo: só nome e CPF são dados pessoais.",
              },
              {
                id: "C",
                text: "Placa de carro é dado pessoal sensível.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "O item 1.1 inclui expressamente placa de carro como dado pessoal por permitir identificar a pessoa.",
            ruleCitation: "Item 1.1 — Dado Pessoal",
            riskTag: "Conceito-chave",
          },
          {
            id: 2,
            title: "Pesquisa sobre opinião política",
            situation:
              "Uma empresa quer guardar no cadastro dos funcionários a opinião política de cada um. Que tipo de dado é esse?",
            options: [
              {
                id: "A",
                text: "Dado comum de RH.",
              },
              {
                id: "B",
                text: "Dado pessoal sensível, que exige proteção reforçada.",
              },
              {
                id: "C",
                text: "Informação fora do escopo da LGPD.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "Opinião política, religião e filiação sindical são classificados como dados pessoais sensíveis.",
            ruleCitation: "Item 1.2 — Dado Pessoal Sensível",
            riskTag: "Dado sensível",
          },
          {
            id: 3,
            title: "Mudando de ideia sobre receber promoções",
            situation:
              "Você autorizou uma loja a usar seu e-mail para promoções, mas mudou de ideia. Você tem direito de voltar atrás?",
            options: [
              {
                id: "A",
                text: "Sim, o titular pode revogar o consentimento a qualquer momento.",
              },
              {
                id: "B",
                text: "Não, o consentimento vale por no mínimo 1 ano.",
              },
              {
                id: "C",
                text: "Só pode revogar se nunca tiver comprado na loja.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "A revogação do consentimento a qualquer momento é um dos direitos básicos do titular.",
            ruleCitation: "Item 3.1 — Direitos do Titular",
            riskTag: "Direito do titular",
          },
          {
            id: 4,
            title: "Cadastro com sobrenome errado",
            situation:
              "Um cliente percebe que seu cadastro está com dados incompletos e desatualizados. O que a LGPD garante a ele?",
            options: [
              {
                id: "A",
                text: "Direito de pedir a correção de dados incompletos a qualquer momento.",
              },
              {
                id: "B",
                text: "Ele precisa cancelar a conta e criar outra do zero.",
              },
              {
                id: "C",
                text: "A empresa só corrige se houver ordem judicial.",
              },
            ],
            correctOptionId: "A",
            explanation:
              "A apostila lista a correção de dados incompletos entre os direitos garantidos ao titular a qualquer momento.",
            ruleCitation: "Item 3.1 — Correção de Dados",
            riskTag: "Direito do titular",
          },
          {
            id: 5,
            title: "Atendimento de emergência médica",
            situation:
              "Um paciente chega desacordado ao hospital e não pode assinar termo de consentimento. O hospital pode tratar os dados dele?",
            options: [
              {
                id: "A",
                text: "Não, sem consentimento assinado é proibido registrar qualquer dado.",
              },
              {
                id: "B",
                text: "Sim, porque a proteção da vida é uma base legal que dispensa consentimento.",
              },
              {
                id: "C",
                text: "Só depois de pedir autorização à ANPD.",
              },
            ],
            correctOptionId: "B",
            explanation:
              "O item 2.1 destaca que a proteção da vida é uma das bases legais válidas sem necessidade de consentimento.",
            ruleCitation: "Item 2.1 — Bases Legais",
            riskTag: "Proteção da vida",
          },
        ],
      },
    ],
  },
];

export function getExampleById(id: string): ExampleDocument | undefined {
  return EXAMPLE_DOCUMENTS.find((example) => example.id === id);
}
