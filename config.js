/* =====================================================================
   CONFIGURAÇÃO DO SITE — este é o único arquivo que você precisa editar
   para colocar os dados do estúdio. O que ficar vazio ('') aparece no
   site como "a definir" ou simplesmente não aparece.
   ===================================================================== */
window.CONFIG = {

  /* Marca (nome provisório: troque pelo nome real do estúdio) */
  nome: 'Lúnula',
  complemento: 'Estúdio de unhas',

  /* WhatsApp: só números, com 55 + DDD. Exemplo: '5581900000000'
     Enquanto estiver vazio, o WhatsApp abre para você escolher o contato. */
  whatsapp: '',

  /* Contato e localização */
  email: '',
  instagram: '',            // só o usuário, sem @. Exemplo: 'meuestudio'
  endereco: '',             // Exemplo: 'Rua das Flores, 100 - Sala 2, Centro'
  cidade: '',               // Exemplo: 'Recife - PE' (ajuda na busca do Google)
  site: '',                 // Exemplo: 'https://www.meuestudio.com.br'

  /* Horários: escreva o horário ou deixe '' para "a definir" */
  horarios: [
    { dia: 'Segunda-feira',      hora: '' },
    { dia: 'Terça a sexta-feira', hora: '' },
    { dia: 'Sábado',             hora: '' },
    { dia: 'Domingo',            hora: '' }
  ],

  /* Profissional responsável */
  profissional: {
    nome: '',               // Exemplo: 'Ana Souza'
    experiencia: '',        // Exemplo: '8 anos de experiência em alongamento'
    historia: ''            // Um parágrafo contando a história do estúdio
  },

  /* Serviços. preco: '' mostra "Consultar valor".
     Para mostrar o valor, escreva como quiser: 'R$ 00,00' ou 'a partir de R$ 00,00' */
  servicos: [
    { nome: 'Manicure tradicional', foto: 'esmaltacao-natural', foco: '40% 60%', preco: '',
      texto: 'Cutículas cuidadas, lixamento no formato que você escolher e esmaltação uniforme da base à ponta.',
      diferencial: 'Preparo completo antes da cor' },
    { nome: 'Esmaltação em gel', foto: 'cabine', foco: '50% 45%', preco: '',
      texto: 'Esmalte em gel curado em cabine. Sai do estúdio seco, com brilho intenso e cor fechada.',
      diferencial: 'Seca na hora, sem marcar' },
    { nome: 'Banho de gel', foto: 'pincel-po', foco: '50% 40%', preco: '',
      texto: 'Uma camada fina de gel sobre a unha natural, para quem quer mais resistência sem mudar o comprimento.',
      diferencial: 'Reforço para unhas que quebram' },
    { nome: 'Alongamento em gel', foto: 'nude-campo', foco: '50% 50%', preco: '',
      texto: 'Comprimento construído em gel e esculpido no formato ideal para a sua mão, com curvatura equilibrada.',
      diferencial: 'Formato e tamanho sob medida' },
    { nome: 'Alongamento em fibra de vidro', foto: 'leite-pincel', foco: '35% 40%', preco: '',
      texto: 'Fios de fibra dão estrutura à extensão. O resultado é fino, leve e com aparência natural.',
      diferencial: 'Leveza com estrutura' },
    { nome: 'Manutenção de alongamento', foto: 'lixamento', foco: '50% 50%', preco: '',
      texto: 'Preenchimento do crescimento, nova estrutura onde for preciso e acabamento refeito.',
      diferencial: 'Avaliação unha por unha' },
    { nome: 'Nail art e decoração', foto: 'pincel-fino', foco: '60% 50%', preco: '',
      texto: 'Francesinha, cromado, relevo, pedraria ou desenho à mão livre. Traga a referência e adaptamos para você.',
      diferencial: 'Desenho pensado para a sua mão' },
    { nome: 'Pedicure', foto: 'pedicure', foco: '60% 70%', preco: '',
      texto: 'Cuidado completo dos pés, com cutículas, lixamento, hidratação e esmaltação.',
      diferencial: 'Cuidado e descanso juntos' }
  ],

  /* Avaliações. Quando tiver as verdadeiras, troque o texto e apague "exemplo: true". */
  depoimentos: [
    { nome: 'Nome da cliente', servico: 'Alongamento em gel', nota: 5, exemplo: true,
      texto: 'Este cartão mostra como um elogio sobre o formato e a durabilidade do alongamento vai aparecer aqui.' },
    { nome: 'Nome da cliente', servico: 'Nail art', nota: 5, exemplo: true,
      texto: 'Aqui entra um comentário sobre a decoração: o desenho pedido, o acabamento e como ficou na mão.' },
    { nome: 'Nome da cliente', servico: 'Esmaltação em gel', nota: 5, exemplo: true,
      texto: 'Espaço para uma avaliação curta, copiada do Google ou do Instagram com a autorização da cliente.' },
    { nome: 'Nome da cliente', servico: 'Pedicure', nota: 5, exemplo: true,
      texto: 'Um texto de duas ou três linhas funciona melhor. Comentários maiores também cabem neste cartão.' }
  ],

  /* Instagram: cole o link de cada publicação em "link".
     Sem link, a foto abre ampliada no próprio site. */
  feed: [
    { foto: 'nude-flor',        link: '' },
    { foto: 'francesinha-la',   link: '' },
    { foto: 'aneis-sueter',     link: '' },
    { foto: 'maos-flores',      link: '' },
    { foto: 'natural-relogio',  link: '' },
    { foto: 'francesinha-anel', link: '' }
  ],

  perguntas: [
    { p: 'Como funciona o agendamento?',
      r: 'Você preenche o pedido aqui no site e ele abre no WhatsApp já escrito. O estúdio responde confirmando a data e o horário. Sem essa resposta, o horário ainda não está reservado.' },
    { p: 'Qual a diferença entre banho de gel e alongamento?',
      r: 'O banho de gel reforça a unha que você já tem, sem mudar o comprimento. O alongamento cria comprimento novo, em gel ou em fibra de vidro.' },
    { p: 'De quanto em quanto tempo preciso de manutenção?',
      r: 'Depende do crescimento da sua unha e da técnica usada. Em geral, a manutenção de alongamento é feita a cada três ou quatro semanas. No atendimento, a profissional indica o intervalo certo para você.' },
    { p: 'Posso levar uma foto de referência?',
      r: 'Pode, e ajuda muito. Envie a imagem na conversa do WhatsApp depois do pedido. Assim o estúdio calcula o tempo e separa os materiais.' },
    { p: 'Como remover o gel ou o alongamento?',
      r: 'A remoção deve ser feita por profissional. Arrancar o material em casa leva junto camadas da unha natural e a deixa fina e sensível.' },
    { p: 'E se eu precisar remarcar?',
      r: 'Avise pelo WhatsApp assim que souber. O estúdio informa as regras de remarcação e os próximos horários livres.' }
  ]
};
