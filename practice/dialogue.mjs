export const requestDialogues = {
  'conv-work-request': {
    scene: ['Ask someone to check a document.', '資料に目を通してもらいましょう。', '請對方幫忙看一份資料。'],
    colleague: {
      turns: ['すみません、この資料の確認をお願いできますか？', 'はい、午後なら見られます。'],
      translation: ['Could you check this document? / Sure, I can look this afternoon.', '',
        '不好意思，可以請你確認一下這份資料嗎？／可以，我下午有空看。'],
      note: ['お願いできますか makes the request polite, and すみません is a soft way to get a colleague’s attention.',
        '「すみません」で同僚に声をかけ、「お願いできますか」で丁寧に頼んでいます。',
        '先用「すみません」客氣地引起同事的注意，再用「お願いできますか」禮貌地拜託對方。']
    },
    friend: {
      turns: ['ねえ、この資料の確認、お願いできる？', 'うん、午後なら見られるよ。'],
      translation: ['Hey, can you check this document? / Yeah, I can look this afternoon.', '',
        '欸，可以幫我確認一下這份資料嗎？／可以啊，我下午有空看。'],
      note: ['お願いできる？ is the casual form. ねえ sounds natural when getting a friend’s attention.',
        '「お願いできる？」はくだけた頼み方です。「ねえ」は友達に声をかけるときに自然です。',
        '「お願いできる？」是較口語的說法。跟朋友開口時，用「ねえ」很自然。']
    }
  },
  'conv-temorae': {
    scene: ['Ask someone to help move a box.', '箱を運ぶのを手伝ってもらいましょう。', '請對方幫忙搬箱子。'],
    colleague: {
      turns: ['すみません、この箱を運ぶのを手伝ってもらえますか？', 'はい、そっちを持ちますね。'],
      translation: ['Could you help me carry this box? / Sure, I’ll take that end.', '',
        '不好意思，可以幫我搬這個箱子嗎？／好，我來抬那一邊。'],
      note: ['手伝ってもらえますか makes the request polite. The ますか ending suits a colleague you usually speak politely with.',
        '「手伝ってもらえますか」は丁寧な頼み方です。普段から敬語で話す同僚に使えます。',
        '「手伝ってもらえますか」是禮貌的請託。平常會用敬語交談的同事之間，可以用「ますか」結尾。']
    },
    friend: {
      turns: ['この箱を運ぶの、ちょっと手伝ってもらえる？', 'いいよ。じゃあ、そっち持つね。'],
      translation: ['Can you give me a hand with this box? / Sure, I’ll take that end.', '',
        '可以幫我搬一下這個箱子嗎？／好啊，那我來抬那一邊。'],
      note: ['手伝ってもらえる？ is casual. Here ちょっと makes the favor sound small.',
        '「手伝ってもらえる？」はくだけた頼み方です。「ちょっと」を添えると、軽い頼みごととして伝えられます。',
        '「手伝ってもらえる？」是較口語的請託。加上「ちょっと」讓這個忙聽起來只是舉手之勞。']
    }
  }
}

export function renderRequestModel(model, t, esc) {
  const gloss = t(...model.translation)
  return '<p lang="ja">' + model.turns.map((turn, index) =>
    ['A：', 'B：'][index] + esc(turn)).join('<br>') + '</p>' +
    (gloss ? '<p>' + esc(gloss) + '</p>' : '') + '<p>' + esc(t(...model.note)) + '</p>'
}

export function renderRequestDialogue(id, recipient, t, esc) {
  if (!Object.hasOwn(requestDialogues, id)) return ''
  const dialogue = requestDialogues[id]
  const option = (value, label) => '<option value="' + value + '"' +
    (value === recipient ? ' selected' : '') + '>' + label + '</option>'
  return '<section class="request-dialogue"><h3>' +
    t('Asking for help', '手助けを頼む', '開口請人幫忙') + '</h3><p>' + esc(t(...dialogue.scene)) +
    '</p><label for="request-recipient">' + t('Who are you asking?', '誰に頼みますか？', '你要請誰幫忙？') +
    '</label><select id="request-recipient">' +
    option('colleague', t('A colleague', '同僚', '同事')) +
    option('friend', t('A friend', '友達', '朋友')) + '</select>' +
    '<details id="request-model"><summary>' + t('Show model', '会話例を見る', '看對話範例') +
    '</summary><div class="request-model-body">' + renderRequestModel(dialogue[recipient], t, esc) +
    '</div></details></section>'
}
