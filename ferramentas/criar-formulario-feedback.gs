/**
 * Cria o formulário central de feedback do portefólio (Google Forms) e a
 * folha de cálculo privada associada (Google Sheets).
 *
 * COMO USAR (uma única vez, com a sua conta Google):
 *  1. Abra https://script.google.com e crie um "Novo projeto".
 *  2. Apague o conteúdo do editor, cole este ficheiro inteiro e guarde.
 *  3. Em cima, escolha a função "criarFormularioFeedback" e clique em "Executar".
 *  4. Autorize o script (ele só cria ficheiros na sua própria Google Drive).
 *  5. Abra "Registo de execução": aparecem o endereço público do formulário e
 *     os identificadores dos campos (entry.…). Copie-os para dados/feedback.yml
 *     (ou para "Configuração › Formulário de feedback" no Pages CMS).
 *
 * O script não envia nada para o site nem para o repositório. As respostas
 * ficam exclusivamente no Google Forms e na folha de cálculo privada.
 */

var LIGACAO_PRIVACIDADE = 'https://elsadealmeida.github.io/privacidade/'; // atualize se o endereço do site mudar

function criarFormularioFeedback() {
  var form = FormApp.create('Portefólio Elsa Almeida — Feedback');
  form.setTitle('A sua perspetiva é importante.');
  form.setDescription(
    'Este portefólio constitui um espaço de aprendizagem, reflexão e desenvolvimento profissional em ' +
    'permanente construção. Agradeço os contributos, comentários e sugestões que possam enriquecer o meu ' +
    'percurso formativo e a minha prática pedagógica.\n\n' +
    'As apreciações recebidas não constituem classificações nem avaliações académicas oficiais. ' +
    'Os campos de identificação são opcionais.'
  );

  // Privacidade e acesso (secção 13.7 do caderno de encargos).
  // Algumas contas Google não permitem alterar certas definições por script;
  // nesse caso a definição é ignorada e indicada no registo para confirmar à mão.
  var porConfirmar = [];
  function tentar(descricao, accao) {
    try { accao(); } catch (e) { porConfirmar.push(descricao); }
  }
  tentar('Recolher endereços de email: Não recolher', function () { form.setCollectEmail(false); });
  tentar('Restringir a utilizadores da organização: desligado', function () { form.setRequireLogin(false); });
  tentar('Limitar a 1 resposta: desligado', function () { form.setLimitOneResponsePerUser(false); });
  tentar('Permitir editar respostas: desligado', function () { form.setAllowResponseEdits(false); });
  tentar('Ver resumo dos resultados: desligado', function () { form.setPublishingSummary(false); });
  tentar('Mostrar ligação para enviar outra resposta: desligado', function () { form.setShowLinkToRespondAgain(false); });
  tentar('Barra de progresso: desligada', function () { form.setProgressBar(false); });
  form.setConfirmationMessage('Obrigada pelo seu contributo! A sua resposta foi registada.');

  var uc = form.addTextItem()
    .setTitle('Unidade curricular')
    .setHelpText('Preenchido automaticamente a partir da página do portefólio. Pode alterá-lo, se necessário.')
    .setRequired(true);

  var trabalho = form.addTextItem()
    .setTitle('Trabalho ou recurso em apreciação')
    .setRequired(false);

  form.addTextItem().setTitle('Nome').setRequired(false);

  form.addTextItem()
    .setTitle('Email')
    .setHelpText('Opcional. Indique-o apenas se pretender uma resposta.')
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().build())
    .setRequired(false);

  var perfil = form.addMultipleChoiceItem().setTitle('Perfil do visitante').setRequired(false);
  perfil.setChoiceValues([
    'Docente do ensino superior',
    'Professor do ensino básico ou secundário',
    'Estudante',
    'Investigador',
    'Outro visitante'
  ]);

  var tipo = form.addMultipleChoiceItem().setTitle('Tipo de contributo').setRequired(false);
  tipo.setChoiceValues([
    'Apreciação global',
    'Feedback académico',
    'Comentário sobre um trabalho',
    'Sugestão de melhoria',
    'Apreciação pedagógica',
    'Outro contributo'
  ]);

  form.addScaleItem()
    .setTitle('Apreciação global')
    .setBounds(1, 5)
    .setLabels('Pouco relevante', 'Muito relevante')
    .setRequired(false);

  form.addParagraphTextItem().setTitle('Comentários e apreciação').setRequired(true);
  form.addParagraphTextItem().setTitle('Sugestões de melhoria').setRequired(false);

  var privacidade = form.addCheckboxItem()
    .setTitle('Informação de privacidade')
    .setHelpText(
      'As respostas destinam-se exclusivamente a apoiar a reflexão e o desenvolvimento profissional da autora, ' +
      'são guardadas numa folha de cálculo privada e não são publicadas. Pode pedir a eliminação da sua resposta. ' +
      'Política de privacidade: ' + LIGACAO_PRIVACIDADE
    )
    .setRequired(true);
  privacidade.setChoiceValues(['Li e compreendi a informação de privacidade.']);

  // Garante que o formulário aceita respostas (contas com o novo modelo de publicação)
  tentar('Formulário publicado e a aceitar respostas (botão «Publicar»)', function () {
    if (typeof form.setPublished === 'function') form.setPublished(true);
  });
  form.setAcceptingResponses(true);

  // Folha de cálculo privada associada
  var folha = SpreadsheetApp.create('Portefólio Elsa Almeida — Respostas de feedback (PRIVADO)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, folha.getId());

  // Identificadores dos campos para o preenchimento prévio
  var resposta = form.createResponse()
    .withItemResponse(uc.createResponse('UC'))
    .withItemResponse(trabalho.createResponse('TRABALHO'));
  var urlPrevio = resposta.toPrefilledUrl();
  var idUC = (urlPrevio.match(/(entry\.\d+)=UC/) || [])[1];
  var idTrabalho = (urlPrevio.match(/(entry\.\d+)=TRABALHO/) || [])[1];

  Logger.log('================ COPIE PARA dados/feedback.yml ================');
  Logger.log('urlFormulario: "' + form.getPublishedUrl() + '"');
  Logger.log('campoUnidadeCurricular: "' + idUC + '"');
  Logger.log('campoTrabalho: "' + idTrabalho + '"');
  Logger.log('ativo: true');
  Logger.log('================ PARA USO PESSOAL (NÃO PUBLICAR) ===============');
  Logger.log('Editar o formulário: ' + form.getEditUrl());
  Logger.log('Folha de cálculo:    ' + folha.getUrl());
  if (porConfirmar.length) {
    Logger.log('================ CONFIRME À MÃO EM «DEFINIÇÕES» ================');
    porConfirmar.forEach(function (d) { Logger.log('- ' + d); });
  }
  Logger.log('Ative as notificações em Respostas › ⋮ › "Receber notificações por email para novas respostas".');
}
