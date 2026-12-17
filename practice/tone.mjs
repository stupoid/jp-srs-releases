export const storyToneChecks = {
  'conv-weekend-plans': {
    casual: 'ねえ、今週末どこか行かない？',
    alternative: 'よかったら、今週末どこかに行きませんか。',
    en: {
      prompt: 'Try saying this invitation to a coworker you’ve just met.',
      context: 'よかったら makes the invitation low-pressure, and 行きませんか uses a polite form.'
    },
    ja: {
      prompt: 'この誘いを、知り合ったばかりの職場の人に伝えてみましょう。',
      context: '「よかったら」で相手が断りやすくなり、「行きませんか」で丁寧に誘えます。'
    },
    'zh-Hant-TW': {
      prompt: '試著把這句邀約說給剛認識的同事聽。',
      context: '「よかったら」讓對方比較容易婉拒，「行きませんか」則是較客氣的邀約方式。'
    }
  },
  'conv-cafe-order': {
    casual: '暑いし、アイスがいいな。',
    alternative: '今日は暑いので、アイスのカフェラテをお願いします。',
    en: {
      prompt: 'The customer could say this to a friend. How would you order their iced latte from the barista?',
      context: 'Naming the drink and using お願いします turns a casual preference into a polite order.'
    },
    ja: {
      prompt: '客が友達にこう言ったとします。店員にアイスのカフェラテをどう注文しますか。',
      context: '飲み物の名前を伝えて「お願いします」と言うと、丁寧に注文できます。'
    },
    'zh-Hant-TW': {
      prompt: '假設客人對朋友這麼說。換成向店員點冰拿鐵，你會怎麼說？',
      context: '說出飲料名稱，再加上「お願いします」，就能有禮貌地點餐。'
    }
  }
}
