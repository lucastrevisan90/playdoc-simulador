# Briefing Final — PlayDoc (Desafio ETEK)

> Atualizado em: 16/12/2026

## O que você vai construir: site ou sistema
Um sistema web chamado PlayDoc. A proposta dele é simples: pegar aqueles PDFs, manuais ou comunicados que ninguém tem paciência de ler e transformar em um joguinho de decisões rápidas.

## Quem vai usar, e em que momento
Na prática, qualquer pessoa que esbarra num texto longo e importante que dá preguiça de ler até o fim. Pode ser alguém em casa antes de clicar em "aceito" num contrato ou nos termos e condições de um serviço, alguém estudando uma apostila pesada ou, no trabalho, eu e o resto da equipe quando entra gente nova ou muda alguma regra interna. Isso acontece tanto no meio do expediente quanto na correria do dia a dia, bem naquela hora em que a pessoa precisa entender o que está assinando ou seguindo, mas não tem tempo nem cabeça para encarar páginas corridas. Hoje esse tipo de material chega por todo lado: anexo de e-mail, PDF solto em mensagem, página de regulamento na internet ou arquivo guardado no sistema interno da empresa.

## A única coisa que a primeira versão precisa fazer
Receber um PDF ou texto colado e transformar o conteúdo, na hora, em cinco situações reais para a pessoa decidir como reagiria, mostrando o que o documento diz de verdade na prática e indicando se ela mandou bem nas regras ou se deveria aceitar ou recusar aquilo.

## As telas
1. Tela de envio: um espaço limpo para arrastar o PDF ou colar um texto, escolher se quer algo mais leve ou mais puxado, dois exemplos já prontos para quem quiser só testar rápido e o botão de começar.
2. Tela de espera: uma passagem curta enquanto o documento é lido e as cinco situações são montadas.
3. Tela do jogo: mostra em qual rodada a pessoa está e como está indo até ali. No meio aparece uma situação real tirada do texto com três caminhos possíveis (A, B ou C). Assim que escolhe, já vê o que o documento realmente prevê para aquele caso, se acertou a regra ou qual o impacto prático daquilo, com uma explicação curta antes de seguir para a próxima.
4. Tela de fechamento: traz o resultado final adaptado ao tipo de arquivo (a nota com o resumo do que errou, se for um manual ou regra, ou um veredito claro sugerindo se faz sentido aceitar ou recusar, se for um contrato ou termo de uso) e dois botões, um para jogar de novo e outro para testar outro documento.

## O que fica de fora da primeira versão
Login, senha e cadastro de usuário. Também não entra banco de dados para guardar histórico, ranking entre colegas ou painel para gestor ficar acompanhando nota. Não vai puxar nada direto do e-mail, do WhatsApp nem do sistema interno; por enquanto a pessoa sobe o arquivo ou cola o texto na mão mesmo. Ficam de fora também PDFs escaneados como foto, documentos gigantes com dezenas de páginas, certificado, áudio e modo multiplayer.

## Como você sabe que ficou pronto
Quando eu conseguir subir um PDF real (seja um manual de trabalho ou uns termos e condições cheios de letra miúda) e, em poucos segundos, passar pelas cinco situações sem nenhum travamento. Se as perguntas fizerem sentido com o texto original, as explicações não inventarem nada fora do arquivo e, no fim, eu sair entendendo de verdade as regras ou sabendo se vale a pena aceitar ou recusar aquele documento, pronto, cumpriu o papel.

---

## Notas de Personalidade e Tom de Voz
- **Contraste com o documento chato:** traduzir juridiquês e burocracia para cenas reais do cotidiano.
- **Feedback direto ("amigo sincerão"):** em vez de respostas robóticas, reagir com personalidade citando a regra/cláusula real.
- **Títulos finais memoráveis:** selos com bom humor no fechamento (ex.: *"Assinaria até a venda do próprio rim sem ler"*, *"Escapou da cilada por pouco"*, *"Fiscal de letra miúda"*).
