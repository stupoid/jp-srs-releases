const words = {
  play: ['Play audio', '音声を聞く', '播放語音'],
  pending: ['Audio awaiting review', '音声は確認中です', '語音待確認'],
  preparing: ['Preparing…', '準備中…', '準備中…'],
  stop: ['Stop audio', '停止する', '停止播放'],
  failed: ['Audio unavailable · retry', '音声を再生できません・再試行', '無法播放語音，請再試一次'],
  explore: ['Explore', '探す', '探索'],
  stories: ['Stories', '読み物', '故事'],
  preview: ['Preview', 'プレビュー', '預覽'],
  practice: ['Practice only · no review changes', '練習のみ・記録は変わりません', '僅供練習，不影響複習進度'],
  quiz: ['Try a quiz', 'クイズに挑戦', '小測驗'],
  learn: ['Learn this', 'これを学ぶ', '開始學習'],
  returnList: ['Back to list', '一覧に戻る', '返回列表'],
  reading: ['Read story', '読む', '閱讀故事'],
  example: ['Example', '例文', '例句'],
  support: ['Reading help', '読み方', '閱讀提示'],
  continueRun: ['Resume Today first', '先に今日の練習を再開', '請先繼續今天的練習'],
  japanese: ['Japanese', '日本語', '日文'],
  language: ['Base language', '表示言語', '介面語言'],
  today: ['Today', '今日', '今天'],
  review: ['Daily practice', '今日の練習', '每日練習'],
  prompts: ['Questions', '問題数', '題數'],
  start: ['Start practice', '練習を始める', '開始練習'],
  resume: ['Resume practice', '練習を再開', '繼續練習'],
  hint: ['Recall a word, then try using it in context.', '言葉を思い出して、場面に合わせて使いましょう。', '先回想單字，再試著在情境中使用。'],
  nothing: ['No reviews due', '今は復習がありません', '目前沒有待複習的題目'],
  empty: ['No lessons available.', '教材がありません。', '目前沒有教材。'],
  nextReview: ['Next review', '次の復習', '下次複習'],
  question: ['Question', '問題', '題目'],
  choice: ['Choose a meaning', '意味を選ぶ', '選擇意思'],
  recall: ['Self-check', '自己確認', '自我檢查'],
  reveal: ['Show example', '例を見る', '看例句'],
  answer: ['Your response (optional)', '自分の答え（任意）', '你的回答（可不填）'],
  privacy: ['Say it aloud or type here. Text is never saved or graded.', '声に出すか、入力してください。文は保存も採点もしません。', '說出口或打字都可以。文字不會儲存或評分。'],
  check: ['Compare your answer', '自分の答えと比べる', '比較你的回答'],
  recalled: ['I recalled it', '思い出せた', '我想起來了'],
  retry: ['Review tomorrow', '明日復習する', '明天複習'],
  unsure: ['I’m not sure', 'わからない', '不確定'],
  correct: ['Correct', '正解です', '答對了'],
  solution: ['Answer', '答え', '答案'],
  next: ['Continue', '次へ', '繼續'],
  end: ['Finish', '終了', '完成'],
  pause: ['Pause', '中断する', '暫停'],
  done: ['Practice complete', '練習が終わりました', '練習完成'],
  back: ['Back to Today', '今日に戻る', '回到今天'],
  conflict: ['Progress could not be updated. Reload to check the saved session.', '学習記録を更新できません。再読み込みして確認してください。', '無法更新進度。請重新載入以確認記錄。'],
  unavailable: ['Study storage is unavailable. Your saved data has not been replaced.', '記録を開けません。保存データはそのままです。', '無法開啟學習記錄。原有資料未被覆蓋。'],
  dataError: ['Unable to open this lesson.', '教材を開けません。', '無法開啟教材。'],
  reload: ['Reload', '再読み込み', '重新載入'],
  tomorrow: ['Tomorrow', '明日', '明天'],
  leave: ['Leave practice', '練習を離れる', '離開練習']
}

export const locales = ['en', 'ja', 'zh-Hant-TW']
export function copy(locale) {
  const index = locales.indexOf(locale)
  if (index < 0) throw new Error('Unknown locale')
  return Object.fromEntries(Object.entries(words).map(([key, values]) => {
    if (!values[index]) throw new Error('Missing copy ' + key)
    return [key, values[index]]
  }))
}
