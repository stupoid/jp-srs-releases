export const registerExchanges = {
  'conv-bazuru': {
    turns: ['ねえ、この猫の動画、バズってるね。', 'うん、私のタイムラインにも流れてきた。'],
    neutral: 'この猫の動画、SNSで広く話題になっているね。',
    en: {
      relationship: 'Friends',
      channel: 'Group chat',
      translation: 'A: Hey, this cat video is going viral. B: Yeah, it showed up in my feed too.',
      note: 'バズる suggests a surge of attention. 広く話題になる describes the attention in more neutral terms.'
    },
    ja: {
      relationship: '友達同士',
      channel: 'グループチャット',
      note: '「バズる」には、一気に注目が集まる響きがあります。「広く話題になる」なら、くだけた言い方を避けられます。'
    },
    'zh-Hant-TW': {
      relationship: '朋友之間',
      channel: '群組聊天',
      translation: 'A：欸，這支貓咪影片爆紅了耶。 B：對啊，我的動態也有刷到。',
      note: '「バズる」有突然受到大量關注的語感。「広く話題になる」是較中性的說法，意思是受到廣泛討論。'
    }
  },
  'conv-sorena': {
    turns: ['このアプリ、通知多すぎない？', 'それな。'],
    neutral: '私もそう思う。',
    en: {
      relationship: 'Close friends',
      channel: 'Direct messages',
      translation: 'A: Doesn’t this app send way too many notifications? B: Totally.',
      note: 'それな is quick, casual agreement. 私もそう思う expresses the same agreement in a less slangy way.'
    },
    ja: {
      relationship: '仲のいい友達同士',
      channel: 'ダイレクトメッセージ',
      note: '「それな」は、くだけた会話でさっと同意するときの一言です。「私もそう思う」なら、同じ気持ちをより中立的に伝えられます。'
    },
    'zh-Hant-TW': {
      relationship: '熟朋友之間',
      channel: '私訊',
      translation: 'A：這個 App 的通知也太多了吧？ B：真的。',
      note: '「それな」是隨口附和對方的一句話。「私もそう思う」也表示同意，語氣較中性。'
    }
  },
  'conv-kidoku': {
    turns: ['さっき送ったメッセージ、既読ついた？', 'うん、ついたよ。'],
    neutral: 'さっき送ったメッセージは既読になってる？',
    en: {
      relationship: 'Friends',
      channel: 'Group chat in a messaging app',
      translation: 'A: Did the message you just sent get marked as read? B: Yeah, it did.',
      note: '既読 is an app status. 既読ついた is chat shorthand. 既読になってる asks about the same status in more neutral wording.'
    },
    ja: {
      relationship: '友達同士',
      channel: 'メッセージアプリのグループチャット',
      note: '「既読」はアプリの表示です。「既読ついた」はチャットでの短い言い方です。「既読になってる？」なら、同じ状態をより中立的な言い方で聞けます。'
    },
    'zh-Hant-TW': {
      relationship: '朋友之間',
      channel: '通訊軟體的群組聊天',
      translation: 'A：你剛傳的訊息顯示已讀了嗎？ B：嗯，顯示已讀了。',
      note: '「既読」是 App 顯示的狀態。「既読ついた」是聊天時的簡短說法。「既読になってる？」則以較中性的語氣詢問同樣的狀態。'
    }
  },
  'conv-oshi': {
    turns: ['このグループ、誰が一番好き？', 'ユイが私の推しだよ。'],
    neutral: 'ユイが一番好きだよ。',
    en: {
      relationship: 'Fans getting to know each other',
      channel: 'Fan forum',
      translation: 'A: Who’s your favorite in this group? B: Yui is the one I root for.',
      note: '推し signals that you especially support someone as a fan. 一番好き simply names your favorite.'
    },
    ja: {
      relationship: '知り合ったばかりのファン同士',
      channel: 'ファン掲示板',
      note: '「推し」には、ファンとして特に応援しているという気持ちがこもります。「一番好き」なら、好みをそのまま伝えられます。'
    },
    'zh-Hant-TW': {
      relationship: '剛認識的粉絲之間',
      channel: '粉絲論壇',
      translation: 'A：這個團裡你最喜歡誰？ B：我最支持的是小唯。',
      note: '「推し」帶有身為粉絲特別支持某人的意思。「一番好き」則直接說自己最喜歡誰。'
    }
  }
}
