import { groups, normalize, optionOrder } from './sequence.mjs?build=4d7f4307e094'
import { matchesSearch } from './search.mjs?build=4d7f4307e094'
import { matchesStory, storyLevels, storyTopics } from './story-filter.mjs?build=4d7f4307e094'
import { renderRemixes, updateRemix } from './remix.mjs?build=4d7f4307e094'
import { registerExchanges } from './register.mjs?build=4d7f4307e094'
import { createPracticeAudio } from './listen.mjs?build=4d7f4307e094'
import { renderListenRepeat } from './shadow.mjs?build=4d7f4307e094'
import { storyToneChecks } from './tone.mjs?build=4d7f4307e094'
import { storySubjectChecks } from './inference.mjs?build=4d7f4307e094'
import { createPracticeNotebook } from './notebook.mjs?build=4d7f4307e094'
import { varietyRetrievalIndex } from './variety.mjs?build=4d7f4307e094'
import { renderRequestDialogue, renderRequestModel, requestDialogues } from './dialogue.mjs?build=4d7f4307e094'

const main = document.querySelector('main')
const language = document.querySelector('#language')
const ruby = document.querySelector('#ruby')
const voiceEnabled = document.documentElement.dataset?.practiceVoice !== 'off'
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const json = async url => (await fetch(url)).json()
const completionStep = 6
const productionStep = 7
const varietyRetrievalStep = 8
const varietyChoiceStep = 9
const productionExampleIndex = 6 // ex07
let deck, furigana, sets, item, story, result, track = 'social'
let locale = 'en', screen = 'home', step = 0, repair = false, query = '', draft = ''
let modelIndex = 5
let productionExampleSeen = false
let varietyIndex = -1
let requestRecipient = 'colleague'
let storyLevel = '', storyQuery = ''
let readingOnly = false
let practiceOrigin
let concepts, notebook
let listeningFailed = false
const missedConcepts = new Set()
const remixSelections = new Map()
import { language as preference } from '../runtime/preferences.mjs?build=4d7f4307e094'
const t = (en, ja, zh) => ({ en, ja, 'zh-Hant-TW': zh })[locale]
const btn = (action, label, arg = '', style = '', accessibleLabel = '') =>
  '<button data-do="' + action + '" data-arg="' + esc(arg) + '" class="' + style + '"' +
  (accessibleLabel ? ' aria-label="' + esc(accessibleLabel) + '"' : '') + '>' + label + '</button>'
const primary = (action, label) => btn(action, label, '', 'btn btn-primary next')
const more = ([label, text]) => '<details><summary>' + esc(label) + '</summary><p>' + esc(text) + '</p></details>'
const translation = gloss => gloss ? more([t('Translation','翻訳','翻譯'),gloss]) : ''
const term = i => deck.locales[locale]?.items[i.id] || i
const notes = () => more([t('Usage & register','使い方','用法與語氣'),term(item).note])
const section = s => '<article class="sheet">' + s + '</article>'
const list = s => '<div class="list">' + s + '</div>'
const keys = () => Object.keys(sets)
const title = key => key === 'social' ? t('Online & slang','ネット・俗語','網路與俚語') :
  key === 'talk' ? t('Conversation','日常会話','日常會話') : key
const stories = () => t('Stories','読み物','故事')
const hint = () => t('Show answer','答えを見る','看答案')
const next = () => t('Continue','次へ','繼續')
const rich = tokens => tokens.map(({ t, r }) => !r || ruby.ariaPressed === 'false' ? esc(t) :
  '<ruby>' + esc(t) + '<rt>' + esc(r) + '</rt></ruby>').join('')

function storyBodyMarkup(tokens, sentenceIndex) {
  if (ruby.ariaPressed !== 'false') return rich(tokens)
  return tokens.map(({ t, r }, tokenIndex) => {
    const word = esc(t)
    if (!r || !/\p{Script=Han}/u.test(t)) return word
    const id = 'story-reading-' + sentenceIndex + '-' + tokenIndex
    return '<button type="button" class="story-reading" data-do="story-reading" aria-expanded="false"' +
      ' aria-label="' + word + '" aria-controls="' + id + '"><ruby><span>' + word +
      '</span><rt id="' + id + '" hidden>' + esc(r) + '</rt></ruby></button>'
  }).join('')
}

function setStoryReading(control, expanded) {
  const reading = control.querySelector('rt')
  reading.hidden = !expanded
  control.setAttribute('aria-expanded', String(expanded))
  if (expanded) control.setAttribute('aria-describedby', reading.id)
  else control.removeAttribute('aria-describedby')
}

const line = (markup, attrs = '') => '<div lang="ja" class="jp line"' + attrs + '>' + markup + '</div>'
const listenLabel = speed => '▷ ' + (speed === 1 ? t('Listen','聞く','播放') : '0.75×')
const passageLabel = () => t('Play passage','本文を聞く','播放本文')
const audio = (index = 'term') => !voiceEnabled ? '' : '<div class="controls">' +
  btn('play',listenLabel(1),index) + btn('slow',listenLabel(0.75),index) + '</div>'

function matchingStories() {
  return deck.stories.filter(s => matchesStory(s, deck.locales[locale]?.stories[s.id], locale,
    storyLevel, storyQuery))
}

function storyResults(matches) {
  return matches.map(s => btn('story',
    '<strong lang="ja">' + esc(s.title) + '</strong><span>' +
    esc(s.level === 'Conversational' ? title('talk') : s.level) + ' · ' +
    esc(t(s.titleEn,s.summary && deck.locales.ja.stories[s.id].summary,
      deck.locales['zh-Hant-TW'].stories[s.id].titleBase)) + '</span><span>' +
    esc(storyTopics(s, locale).join(' · ')) + '</span>',s.id)).join('')
}

const storyCount = count => t(count + (count === 1 ? ' matching story' : ' matching stories'),
  '条件に合う読み物：' + count + '件', '符合條件的故事：' + count + ' 則')
const noStories = count => count ? '' : t('No matching stories','条件に合う読み物がありません','找不到符合條件的故事')

function storyShelf() {
  const matches = matchingStories()
  const options = ['', ...storyLevels].map(level => '<option value="' + level + '"' +
    (level === storyLevel ? ' selected' : '') + '>' +
    (level === '' ? t('All levels','すべてのレベル','所有程度') :
      level === 'Conversational' ? title('talk') : level) + '</option>').join('')
  return '<h2>' + stories() + '</h2><div class="story-filters">' +
    '<label>' + t('Level','レベル','程度') + '<select id="story-level">' + options + '</select></label>' +
    '<label class="story-search">' + t('Search titles and topics','題名・話題を検索','搜尋標題與主題') +
    '<input type="search" id="story-query" value="' + esc(storyQuery) + '"></label>' +
    btn('reset-stories',t('Reset filters','絞り込みをリセット','重設篩選')) +
    '</div><div id="story-count" role="status">' + storyCount(matches.length) + '</div>' +
    '<div id="story-empty" role="status">' + noStories(matches.length) + '</div>' +
    '<div id="story-results" class="list">' + storyResults(matches) + '</div>'
}

function updateStoryResults() {
  const matches = matchingStories()
  main.querySelector('#story-results').innerHTML = storyResults(matches)
  const count = main.querySelector('#story-count')
  const label = storyCount(matches.length)
  if (count && count.textContent !== label) count.textContent = label
  main.querySelector('#story-empty').textContent = noStories(matches.length)
}

function exampleLine(n, mode = 'show', gap = '<span class="gap">　</span>') {
  const e = item.examples[n]
  const f = furigana.examples[e.audioKey]
  const center = mode === 'blank' ? gap :
    '<mark>' + rich([{ t: e.target, r: mode === 'show' && e.targetReading }]) + '</mark>'
  return line(rich(f.before) + center + rich(f.after))
}

const exampleGloss = n => t(item.examples[n].en, '', term(item).examples[n]?.en)

function example(n, mode = 'show') {
  const gloss = exampleGloss(n)
  return exampleLine(n, mode) +
    (gloss && (mode === 'show' || mode === 'blank') ? '<p>' + esc(gloss) + '</p>' : '')
}

function home() {
  return '<div class="hero-panel"><small>' + t('QUICK PRACTICE','ミニ練習','快速練習') +
    '　/　SNS</small><h1 lang="ja">バズる</h1><p>' +
    t('A cat video goes viral. How would you tell a friend?', '猫の動画が大人気。友達にどう伝える？',
      '貓咪影片爆紅了。你會怎麼跟朋友說？') + '</p>' +
    btn('open',t('Try the lesson','練習する','開始練習') + '　→','conv-bazuru','btn btn-primary') +
    '</div><h2>' + t('Choose a collection','テーマを選ぶ','選擇主題') + '</h2><div class="shelf">' +
    keys().map(key => btn('browse','<strong>' + title(key) + '</strong><span>' + sets[key].length +
      t(' concepts',' 項目',' 個項目') + '　↗</span>',key)).join('') +
    '</div><section id="practice-notebook" aria-labelledby="saved-concepts">' + savedConcepts() +
    '</section>' + reviewList() + storyShelf()
}

const saveLabel = () => t('Save for later','あとで練習するために保存','儲存以便稍後練習')
const removeLabel = () => t('Remove from saved','保存済みから削除','從已儲存項目移除')
const bookmarkError = () => t('Could not update saved concepts on this device.',
  'この端末の保存済み項目を更新できませんでした。','無法更新此裝置上的已儲存項目。')
const conceptLabel = i => '<strong lang="ja">' + esc(i.term) + '</strong><span>' +
  esc(i.reading + ' · ' + term(i).meaning) + '</span>'

function savedConcepts() {
  const ids = notebook.ids()
  const heading = '<h2 id="saved-concepts" tabindex="-1">' +
    t('Saved concepts','保存済みの項目','已儲存的項目') + '</h2><div id="notebook-status" role="status"></div>'
  if (!ids.length) return heading + '<p>' + t('No saved concepts on this device.',
    'この端末に保存済みの項目はありません。','此裝置上沒有已儲存的項目。') + '</p>'
  return heading + list(ids.map(id => {
    const concept = concepts.get(id)
    return '<div class="notebook-row">' + btn('open', conceptLabel(concept), id) +
      btn('remove-concept', removeLabel(), id, '', removeLabel() + ' · ' + concept.term) + '</div>'
  }).join('')) + btn('clear-concepts', t('Clear all saved concepts','保存済みの項目をすべて削除','清除所有已儲存項目'))
}

function lessonBookmark() {
  const saved = notebook.ids().includes(item.id)
  return btn(saved ? 'remove-concept' : 'save-concept', saved ? removeLabel() : saveLabel(), item.id,
    'btn btn-secondary') + '<div id="notebook-status" role="status"></div>'
}

const reviewLabel = () => t('Retry missed concepts','間違えた項目をもう一度練習','重練答錯的項目')

function reviewList() {
  if (!missedConcepts.size) return ''
  return '<details id="practice-review"><summary>' + reviewLabel() + '</summary>' +
    list([...missedConcepts].map(id => btn('open', conceptLabel(concepts.get(id)), id)).join('')) +
    btn('clear-review', t('Clear retry list','やり直しリストを消去','清除重練清單')) + '</details>'
}

function results() {
  const found = sets[track].filter(i => matchesSearch([i.term,i.reading,term(i).meaning,i.meaning], query))
  return found.map(i => btn('open',conceptLabel(i),i.id)).join('') ||
    t('No matches','見つかりません','找不到符合的項目')
}

function choices(values, order = values.map((_,i) => i)) {
  return '<div class="choices">' + order.map(i => btn('pick',esc(values[i]),i)).join('') + '</div>'
}

function response(values, correct, answer, explanation) {
  const label = result === 'show' ? t('Model answer','解答例','參考答案') :
    result === correct ? t('Correct','正解','答對了') : t('Compare your answer','答え合わせ','核對答案')
  const given = values ? values[result] : draft
  return '<div role="status"><p class="' + (result === correct ? 'good' : 'label') + '">' + label +
    '</p>' + (given && result !== correct ? '<p>✎ ' + esc(given) + '</p>' : '') +
    '<h2>' + esc(answer) + '</h2>' + explanation + '</div>'
}

function bank() {
  return term(item).questions
}

function choiceRepair(selected, keyed, explanation) {
  const diagnostic = selected.diagnostic?.trim()
  return '<div role="status"><p class="label">' +
    t('Compare your answer','答え合わせ','核對答案') + '</p><dl class="choice-contrast">' +
    '<div><dt>' + t('Your choice','選んだ答え','你的選擇') + '</dt><dd>' +
    esc(selected.text) + '</dd></div><div><dt>' + t('Correct answer','正しい答え','正確答案') +
    '</dt><dd>' + esc(keyed.text) + '</dd></div></dl>' +
    (diagnostic ? '<p>' + esc(diagnostic) + '</p>' : '') + explanation + '<p>' +
    t('Revisit the worked example to see how the expression is used in context.',
      '例文に戻って、文の中でこの表現がどう使われているか確かめましょう。',
      '回看例句，看看這個表達在句子中是怎麼用的。') + '</p></div>' +
    '<details><summary>' + t('Worked example','例文','例句') + '</summary>' +
    example(0) + audio(0) + '</details>'
}

function exercise(q, continueAction = 'advance') {
  const e = q.exampleIndex
  const cloze = q.type === 'listening_cloze_type'
  const textOnly = cloze && !voiceEnabled
  const label = textOnly ? t('Fill the gap','穴埋め','填空') : q.label
  let content = '<span class="label">' + esc(label) + '</span>'
  if (result !== null) {
    const options = q.options?.map(o => o.text)
    const correct = q.typed ? true : q.options.findIndex(o => o.correct)
    const explanation = example(e) + audio(e) + notes()
    const selected = q.options?.[result]
    const feedback = selected && !selected.correct && q.options[correct] ?
      choiceRepair(selected,q.options[correct],explanation) :
      response(options,correct,options?.[correct] || q.answer.primary,explanation)
    return content + feedback + primary(continueAction,next())
  }
  const prompt = textOnly ? t('Type the missing expression or its reading.',
    '空欄に入る表現かその読みを入力してください。','請輸入空格中的詞語或讀音。') : q.prompt
  content += '<h2>' + esc(prompt) + '</h2>' + example(e, q.mode) + (cloze ? audio(e) : '')
  if (q.typed) {
    content += '<form><input lang="ja" id="answer" aria-label="日本語" autocomplete="off" value="' +
      esc(draft) + '" placeholder="日本語"><button class="btn btn-primary next">' +
      t('Check','確認する','核對') + '</button></form>'
  } else content += choices(q.options.map(o => o.text))
  const skip = textOnly ? t('Skip','スキップ','略過') : t('Skip audio','聞き取りを飛ばす','略過聽力')
  return content + btn('show',hint()) + (cloze ? btn('skip',skip) : '')
}

function practiceBack() {
  if (practiceOrigin?.review) {
    return btn('return', '← ' + t('Back to retry list','やり直しリストに戻る','返回重練清單'))
  }
  if (practiceOrigin?.screen === 'home') {
    return btn('return', '← ' + t('Back to saved concepts','保存済みの項目に戻る','返回已儲存項目'))
  }
  if (practiceOrigin?.screen === 'reading') {
    return btn('return', '← ' + t('Back to story','読み物に戻る','返回故事'))
  }
  return btn('return', '← ' + title(practiceOrigin?.track ?? track))
}

const modelSupport = () => '<div id="self-check-reference">' +
  audio(modelIndex) + translation(exampleGloss(modelIndex)) + '</div>' +
  (voiceEnabled ? renderListenRepeat(modelIndex, exampleLine(modelIndex), t, btn) : '')

function onlineRegister() {
  if (!Object.hasOwn(registerExchanges, item.id)) return ''
  const { turns, neutral, [locale]: context } = registerExchanges[item.id]
  return '<section class="online-register"><h3>' + t('Online exchange','ネットでのやりとり','網路對話') +
    '</h3><dl><dt>' + t('Relationship','関係','關係') + '</dt><dd>' + esc(context.relationship) +
    '</dd><dt>' + t('Channel','場面','管道') + '</dt><dd>' + esc(context.channel) + '</dd></dl>' +
    '<p><span lang="ja">A：' + esc(turns[0]) + '</span><br><span lang="ja">B：' +
    esc(turns[1]) + '</span></p><h4>' + t('Neutral alternative','より中立的な言い方','較中性的說法') +
    '</h4><p lang="ja">' + esc(neutral) + '</p><p>' + esc(context.note) + '</p>' +
    translation(context.translation) + '</section>'
}

function productionChallenge() {
  const heading = '<h2>' + t('Japanese challenge','日本語チャレンジ','日語挑戰') + '</h2>'
  const finish = primary('finish-challenge',t('Finish','終了','完成'))
  if (result !== null) {
    const label = result === true ?
      t('Matches the model','解答例と一致しています','與參考答案相符') :
      t('Compare with the model','解答例と比べましょう','和參考答案比一比')
    return section(heading + '<div role="status"><p>' + label + '</p>' +
      exampleLine(productionExampleIndex) + '</div>' + finish)
  }
  return section(heading + '<label for="production-answer">' +
    t('Type the missing expression or its reading.', '空欄に入る表現かその読みを入力してください。',
      '請輸入空格中的詞語或讀音。') + '</label>' +
    exampleLine(productionExampleIndex, 'blank', '<span class="gap" role="img" aria-label="空欄">　</span>') +
    '<form><input lang="ja" id="production-answer" autocomplete="off" value="' + esc(draft) +
    '"><button class="btn btn-primary next">' + t('Check','確認する','核對') + '</button></form>' +
    btn('reveal-challenge',hint()) + btn('finish-challenge',t('Skip challenge','チャレンジをスキップ','略過挑戰')))
}

function varietyRetrieval() {
  const heading = '<h2>' + t('Recall the expression','表現を思い出す','回想詞語') + '</h2>'
  if (result !== null) {
    const label = result === 'show' ? t('Model answer','解答例','參考答案') :
      result ? t('Matches the model','解答例と一致しています','與參考答案相符') :
      t('Compare with the model','解答例と比べましょう','和參考答案比一比')
    return heading + '<div role="status"><p>' + label + '</p>' + exampleLine(varietyIndex) +
      '</div>' + primary('variety-continue',next()) + audio(varietyIndex) + translation(exampleGloss(varietyIndex))
  }
  const gap = '<span class="gap" role="img" aria-label="空欄">　</span>'
  return heading + '<label for="variety-answer">' +
    t('Type the missing expression or its reading.', '空欄に入る表現かその読みを入力してください。',
      '請輸入空格中的詞語或讀音。') + '</label>' + exampleLine(varietyIndex, 'blank', gap) +
    '<form><input lang="ja" id="variety-answer" autocomplete="off" value="' + esc(draft) +
    '"><button class="btn btn-primary next">' + t('Check','確認する','核對') + '</button></form>' +
    btn('show',hint())
}

function lesson() {
  if (step === varietyRetrievalStep || step === varietyChoiceStep) {
    const retrieval = step === varietyRetrievalStep
    return '<div class="row">' + btn('variety-back', '← ' +
      t('Worked example','例文','例句')) + '<small>' + (retrieval ? '1 / 2' : '2 / 2') +
      '</small></div>' + section(retrieval ? varietyRetrieval() : exercise(bank()[0], 'variety-continue'))
  }
  const cap = step === 4 ? t('One more try','もう一度','再試一次') :
    step === 0 ? t('Worked example','例文','例句') : step + ' / 3'
  const top = '<div class="row">' + practiceBack() + '<small>' + cap + '</small></div>'
  if (step === 0) return top + section('<span class="label">' + esc(item.level === 'Conversational' ?
    title('talk') : item.level) + '</span><h1 lang="ja">' + rich([{t:item.term,r:item.reading}]) +
    '</h1><h2>' + esc(term(item).meaning) + '</h2>' + (item.audioTermDisabled ? '' : audio()) +
    '<p>' + esc(term(item).note) + '</p><hr>' + example(0) + audio(0) + onlineRegister() +
    primary('advance', t('Try three checks','３問に挑戦','練習三題')) +
    (varietyIndex < 0 ? '' : btn('variety-start',t('Recall first','思い出す練習から','先練習回想'),
      '', 'btn btn-secondary')) + lessonBookmark() + renderRequestDialogue(item.id, requestRecipient, t, esc))
  if (step <= 4) return top + section(exercise(bank()[step - 1]))
  if (step === 5) return practiceBack() + section('<span class="label">' + t('Self-check','自己確認','自我檢查') +
    '</span><h2>' + t('Say a new sentence using this idea.', 'この意味で、新しい文を言ってみましょう。','用這個意思說一句新句子。') +
    '</h2><p>' + esc(term(item).meaning) + '</p>' +
    (result === null ? primary('show',t('Compare with an example','例文と比べる','對照例句')) :
      '<div id="self-check-model" role="status">' + exampleLine(modelIndex) + '</div>' +
      '<div id="self-check-support">' + modelSupport() + '</div>' +
      btn('another-example',t('Another example','別の例文','另一個例句'),'','btn btn-secondary') +
      notes() + primary('advance',t('Finish','終了','完成'))))
  if (step === productionStep) return practiceBack() + productionChallenge()
  const rows = sets[track]
  const following = rows[(rows.indexOf(item) + 1) % rows.length]
  const linked = deck.stories.find(s => s.concepts.includes(item.id))
  return '<div class="hero-panel"><small>' + title(track) + '</small><h1>' +
    t('Practice complete','練習終了','練習完成') + '</h1><p lang="ja">' + esc(item.term) +
    '</p>' + btn('open', t('Next','次','下一個') + '　' + esc(following.term),following.id,'btn btn-primary') +
    '</div>' + (productionExampleSeen ? '' : btn('start-challenge',
      t('Try a Japanese challenge','日本語チャレンジに挑戦','試試日語挑戰'),'','btn btn-secondary')) +
    (linked ? btn('story',stories() + ' · ' + esc(linked.title),linked.id) : '') +
    (missedConcepts.size ? btn('review-misses', reviewLabel()) : '') +
    practiceBack()
}

function storyVocabulary() {
  const entries = story.concepts.map(id => deck.items.find(i => i.id === id)).filter(Boolean)
  if (!entries.length) return ''
  const heading = t('Story vocabulary','読み物の語彙','故事詞彙')
  const practice = t('Practice this term','この語を練習','練習這個詞')
  return list('<details class="story-vocabulary"><summary><h3>' + heading + '</h3></summary>' +
    entries.map(entry => '<details class="story-term"><summary lang="ja">' + esc(entry.term) +
      '</summary><div lang="ja">' + esc(entry.reading) + '</div><div>' + esc(term(entry).meaning) +
      '</div>' + btn('open',practice,entry.id,'btn btn-secondary') + '</details>').join('') + '</details>')
}

function storyToneCheck() {
  const check = storyToneChecks[story.id]
  if (!check) return ''
  const { prompt, context } = check[locale]
  return '<section class="story-tone"><h3>' +
    t('Tone self-check','話し方の自己チェック','語氣自我檢查') + '</h3><p>' + esc(prompt) +
    '</p><p class="jp" lang="ja">' + esc(check.casual) + '</p><details><summary>' +
    t('Compare with an example','例文と比べる','對照例句') + '</summary>' +
    '<div class="jp" lang="ja">' + esc(check.alternative) + '</div><div>' +
    esc(context) + '</div></details></section>'
}

function storySentenceId(index) {
  return 'story-source-' + story.id + '-' + index
}

function storySubjectCheck(check, body) {
  const { question, reason } = check[locale]
  return '<details class="story-subject"><summary>' +
    t('Self-check','自己チェック','自我檢查') + ' · ' + esc(question) + '</summary>' +
    '<p lang="ja">' + rich(body[check.evidence]) + '</p><p>' + esc(reason) + '</p>' +
    '<a href="#' + storySentenceId(check.evidence) + '">' +
    t('Go to source sentence','根拠の文へ','前往線索句') + '</a></details>'
}

function reading() {
  const local = deck.locales[locale]?.stories[story.id]
  const { body, continuation } = furigana.stories[story.id]
  const sentence = n => line(rich(body[n]))
  const q = story.questions[step]
  let content = '<h2 lang="ja">' + esc(story.title) + '</h2>'
  const nextScene = () =>
    '<h3>' + t('The next scene','続きの場面','接下來的情節') + '</h3>' +
    story.continuation.map((s,n) => line(rich(continuation[n])) +
      translation(t(s.en,'',local?.continuationBase?.[n]))).join('')
  if (!q) return section(content + '<p>' + t('Reading complete','読了','閱讀完成') + '</p>' +
    nextScene() + storyVocabulary() +
    renderRemixes(story.remixTemplates, local?.remixTemplates, locale, remixSelections, esc) +
    storyToneCheck() + primary('home',stories()))
  const showQuestions = t('Show questions','質問を表示','顯示問題')
  content += readingOnly ? btn('questions',showQuestions,'','btn btn-secondary') :
    btn('read-only',t('Just read','読むだけ','只閱讀'),'','btn btn-secondary')
  if (voiceEnabled) content += '<div class="controls passage-controls">' +
    btn('play-passage', passageLabel()) +
    '<span id="passage-status" aria-live="polite" aria-atomic="true"></span></div>'
  if (ruby.ariaPressed === 'false') content += '<p class="sub">' +
    t('Select an underlined word to see its reading.', '下線のある語を選ぶと読みが表示されます。',
      '選取有底線的詞即可查看讀音。') + '</p>'
  const subjectChecks = storySubjectChecks[story.id]
  const evidenceLines = Object.values(subjectChecks ?? {}).map(check => check.evidence)
  content += story.body.map((s,n) => {
    const gloss = t(s.en,'',local?.bodyBase?.[n])
    const source = evidenceLines.includes(n) ? ' id="' + storySentenceId(n) + '" tabindex="-1"' : ''
    const check = subjectChecks?.[n]
    return line(storyBodyMarkup(body[n], n), source + (voiceEnabled ? ' data-passage-sentence' : '')) +
      audio(n) + translation(gloss) + (check ? storySubjectCheck(check, body) : '')
  }).join('')
  if (readingOnly) return section(content + nextScene() + storyVocabulary() +
    primary('questions',showQuestions))
  const zh = local?.questions?.[q.id]
  const values = zh?.options || q.options.map(o => o[locale])
  const prompt = '<hr><small>' + (step + 1) + ' / ' + story.questions.length + '</small><h2 id="question" tabindex="-1">' +
    esc(zh?.prompt || q.prompt[locale]) + '</h2>'
  const feedback = () => response(values,q.answer,values[q.answer],sentence(q.evidence) +
    '<p>' + esc(zh?.explanation || q.explanation[locale]) + '</p>') + primary('advance',next())
  return section(content + prompt + (result === null ? choices(values, optionOrder(story.id, q)) : feedback()) +
    storyVocabulary())
}

const playAudio = createPracticeAudio(async text => {
  const { synthesize } = await import('../runtime/marine.mjs?build=4d7f4307e094')
  return synthesize(text)
})
let active
function stop() {
  if (!active) return
  const { controller, control, label, status, passage, sentence } = active
  active = null
  controller.abort()
  control.textContent = label
  sentence?.removeAttribute('aria-current')
  if (status) status.textContent = ''
  if (passage) control.parentElement.classList.remove('passage-playing')
}

async function play(control, index, speed) {
  const same = active?.control === control
  stop()
  if (same || !voiceEnabled) return
  const passage = control.dataset.do === 'play-passage'
  const shadow = control.dataset.do === 'shadow-replay'
  const status = passage ? main.querySelector('#passage-status') :
    shadow ? main.querySelector('#shadow-status') : null
  const label = passage ? passageLabel() : shadow ? control.textContent : listenLabel(speed)
  const controller = new AbortController()
  const ticket = { control, label, controller, status, passage }
  const listeningCheck = screen === 'lesson' && step === 3 && result === null &&
    Number(index) === bank()[step - 1].exampleIndex
  active = ticket
  control.textContent = passage ? t('Stop passage','本文の再生を停止','停止播放本文') :
    '■ ' + t('Stop','停止','停止')
  if (status) status.textContent = t('Preparing audio…','音声を準備中…','正在準備語音…')
  if (passage) control.parentElement.classList.add('passage-playing')
  try {
    const sentences = passage ? story.body.map(sentence => sentence.spoken) :
      [index === 'term' ? item.audioText || item.reading :
        (screen === 'reading' ? story.body : item.examples)[index].spoken]
    const lines = passage ? main.querySelectorAll('[data-passage-sentence]') : []
    await playAudio(sentences, {
      signal: controller.signal,
      speed,
      onSentence(n) {
        if (listeningCheck) listeningFailed = false
        if (shadow) status.textContent = t('Playing the model…','例文を再生中…','正在播放例句…')
        if (!passage) return
        ticket.sentence?.removeAttribute('aria-current')
        ticket.sentence = lines[n]
        ticket.sentence.setAttribute('aria-current', 'true')
        const count = (n + 1) + ' / ' + sentences.length
        status.textContent = t('Playing sentence ' + count, '再生中の文 ' + count, '正在播放第 ' + count + ' 句')
      }
    })
    if (active !== ticket) return
    stop()
    if (shadow) status.textContent = t('Now repeat aloud.','では、声に出してまねしましょう。','現在請開口跟讀。')
  } catch {
    if (active !== ticket) return
    if (listeningCheck) listeningFailed = true
    stop()
    const message = t('Audio unavailable','音声なし','無法播放')
    if (status) status.textContent = message
    else control.textContent = message
    if (shadow) {
      control.disabled = true
      if (document.activeElement === control) main.querySelector('[data-do="shadow-exit"]').focus()
    }
  }
}

const hasListenRepeat = () => voiceEnabled && screen === 'lesson' && step === 5 && result !== null

function showListenRepeat(open, focus = true) {
  const opener = main.querySelector('#shadow-open')
  opener.hidden = open
  main.querySelector('#self-check-model').hidden = open
  main.querySelector('#self-check-reference').hidden = open
  main.querySelector('#shadow-panel').hidden = !open
  if (focus) (open ? main.querySelector('#shadow-prompt') : opener).focus()
}

function render(scroll = true) {
  stop()
  document.documentElement.lang = locale
  document.querySelector('#today').textContent = t('Today','今日','今天')
  document.querySelector('#status').textContent = voiceEnabled ?
    t('Practice · No progress saved · Audio unverified','練習・記録なし・音声未確認','練習・不儲存進度・語音未確認') :
    t('Text practice · No progress saved','文字で練習・記録なし','文字練習・不儲存進度')
  main.innerHTML = screen === 'home' ? home() : screen === 'lesson' ? lesson() :
    screen === 'reading' ? reading() : '<h2>' + title(track) + '</h2><input type="search" id="query" value="' +
    esc(query) + '" placeholder="' + t('Search','検索','搜尋') + '">' + list(results())
  if (scroll) {
    main.focus({ preventScroll:true })
    if (screen === 'reading' && (step || result !== null) && document.querySelector('#question')) {
      document.querySelector('#question').scrollIntoView()
    } else window.scrollTo(0,0)
  }
}

function answer(value) {
  result = value
  if (screen === 'lesson' && ((step >= 1 && step <= 4) || step === varietyChoiceStep)) {
    const q = bank()[step === varietyChoiceStep ? 0 : step - 1]
    const missed = q.typed ? value === false : q.options[value]?.correct === false
    if (step <= 3 && (q.typed ? value !== true : !q.options[value]?.correct)) repair = true
    if (missed && !(step === 3 && listeningFailed)) missedConcepts.add(item.id)
  }
  render()
}

function restoreOpenDetails(open) {
  main.querySelectorAll('details').forEach((node,i) => { if (open[i]) node.open = true })
}

function returnFromPractice() {
  const origin = practiceOrigin
  practiceOrigin = undefined
  repair = false
  result = null
  draft = ''
  if (!origin) {
    screen = 'browse'
    query = ''
    step = 0
    return render()
  }

  screen = origin.screen
  if (screen === 'reading') {
    story = origin.story
    step = origin.step
    readingOnly = origin.readingOnly
    result = origin.result
  } else {
    track = origin.track
    query = origin.query
    step = 0
  }
  render(false)
  if (origin.openDetails) restoreOpenDetails(origin.openDetails)
  const originRegion = screen !== 'home' ? main :
    main.querySelector(origin.review ? '#practice-review' : '#practice-notebook')
  if (origin.review) originRegion.open = true
  const selected = Array.from(originRegion.querySelectorAll('[data-do="open"]'))
    .find(button => button.dataset.arg === origin.concept)
  if (!selected && screen === 'home') {
    return originRegion.querySelector(origin.review ? 'summary' : '#saved-concepts').focus()
  }
  const focusTarget = selected ?? main
  focusTarget.focus({ preventScroll: true })
  window.scrollTo(0, origin.scrollY)
}

function updateNotebook(control, action, id) {
  const clear = action === 'clear-concepts'
  if (clear && !window.confirm(t('Clear all saved concepts on this device?',
    'この端末の保存済み項目をすべて削除しますか？','要清除此裝置上的所有已儲存項目嗎？'))) return
  const save = action === 'save-concept'
  const status = main.querySelector('#notebook-status')
  if (!(clear ? notebook.clear() : notebook.set(id, save))) {
    status.textContent = bookmarkError()
    return
  }
  if (screen === 'home') {
    const shelf = main.querySelector('#practice-notebook')
    shelf.innerHTML = savedConcepts()
    shelf.querySelector('#saved-concepts').focus()
  } else {
    control.dataset.do = save ? 'remove-concept' : 'save-concept'
    control.textContent = save ? removeLabel() : saveLabel()
    status.textContent = save ? t('Saved on this device.','この端末に保存しました。','已儲存到此裝置。') :
      t('Removed from saved concepts.','保存済みの項目から削除しました。','已從儲存項目移除。')
  }
}

main.onclick = event => {
  const control = event.target.closest('[data-do]')
  if (!control) return
  const { do: action, arg } = control.dataset
  if (action === 'review-misses') {
    practiceOrigin = undefined
    screen = 'home'
    render(false)
    const review = main.querySelector('#practice-review')
    review.open = true
    return review.querySelector('summary').focus()
  }
  if (action === 'clear-review') {
    missedConcepts.clear()
    return render()
  }
  if (action === 'save-concept' || action === 'remove-concept' || action === 'clear-concepts') {
    return updateNotebook(control, action, arg)
  }
  if (action === 'story-reading') {
    const opened = main.querySelector('.story-reading[aria-expanded="true"]')
    if (opened) setStoryReading(opened, false)
    if (opened !== control) setStoryReading(control, true)
    return
  }
  if (action === 'reset-stories') {
    storyLevel = main.querySelector('#story-level').value = ''
    storyQuery = main.querySelector('#story-query').value = ''
    return updateStoryResults()
  }
  if (action === 'return') return returnFromPractice()
  if (action === 'read-only') {
    readingOnly = true
    return render()
  }
  if (action === 'questions') {
    readingOnly = false
    render(false)
    return document.querySelector('#question').focus()
  }
  if (action === 'play' || action === 'slow' || action === 'play-passage') {
    return play(control, arg, action === 'slow' ? 0.75 : 1)
  }
  if (action === 'shadow-open' || action === 'shadow-exit' || action === 'shadow-replay') {
    if (!hasListenRepeat()) return
    const panel = main.querySelector('#shadow-panel')
    if (action === 'shadow-replay') {
      if (!panel.hidden && !control.disabled && Number(arg) === modelIndex) return play(control, arg, 1)
      return
    }
    stop()
    return showListenRepeat(action === 'shadow-open')
  }
  if (action === 'another-example') {
    if (screen !== 'lesson' || step !== 5 || result === null) return
    stop()
    modelIndex = modelIndex === 9 ? 6 : modelIndex + 1
    if (modelIndex === productionExampleIndex) productionExampleSeen = true
    const model = main.querySelector('#self-check-model')
    model.hidden = false
    model.innerHTML = exampleLine(modelIndex)
    main.querySelector('#self-check-support').innerHTML = modelSupport()
    return
  }
  if (action === 'start-challenge') {
    if (screen !== 'lesson' || step !== completionStep || productionExampleSeen) return
    productionExampleSeen = true
    step = productionStep
    return render()
  }
  if (action === 'reveal-challenge' || action === 'finish-challenge') {
    if (screen !== 'lesson' || step !== productionStep) return
    draft = ''
    if (action === 'reveal-challenge') return answer('show')
    step = completionStep
    result = null
    return render()
  }
  if (action.startsWith('variety-')) {
    if (screen !== 'lesson') return
    const inVariety = step === varietyRetrievalStep || step === varietyChoiceStep
    if (action === 'variety-start' && step === 0 && varietyIndex >= 0) step = varietyRetrievalStep
    else if (action === 'variety-back' && inVariety) step = 0
    else if (action === 'variety-continue' && inVariety && result !== null) {
      step = step === varietyRetrievalStep ? varietyChoiceStep : completionStep
    } else return
    result = null
    draft = ''
    return render()
  }
  if (action === 'pick') return answer(Number(arg))
  if (action === 'show') return answer('show')
  listeningFailed = false
  if (action === 'advance' || action === 'skip') {
    step++
    if (screen === 'lesson' && step === 4 && !repair) step++
  } else {
    const fromSaved = action === 'open' && screen === 'home' && control.closest?.('#practice-notebook')
    const fromReview = action === 'open' && screen === 'home' && !fromSaved && control.closest?.('#practice-review')
    if (action === 'open' && !concepts.has(arg)) return
    if (fromSaved || fromReview || (action === 'open' && screen === 'browse')) {
      practiceOrigin = { screen, track, query, review: Boolean(fromReview), concept: arg, scrollY: window.scrollY }
    } else if (action === 'open' && screen === 'reading') {
      const reader = control.closest?.('.sheet')
      const openDetails = reader && Array.from(reader.querySelectorAll('details'), node => node.open)
      practiceOrigin = { screen, story, step, readingOnly, result, openDetails, concept: arg, scrollY: window.scrollY }
    } else if (action !== 'open' || screen !== 'lesson') practiceOrigin = undefined
    step = 0
    repair = false
    if (action === 'open') {
      productionExampleSeen = false
      requestRecipient = 'colleague'
      item = concepts.get(arg)
      varietyIndex = varietyRetrievalIndex(item.examples, furigana.examples)
      if (screen === 'home' || !sets[track].includes(item)) track = screen === 'home' && sets.social.includes(item) ? 'social' :
        item.level === 'Conversational' ? 'talk' : item.level
      screen = 'lesson'
    } else if (action === 'story') {
      story = deck.stories.find(s => s.id === arg)
      readingOnly = false
      remixSelections.clear()
      screen = 'reading'
    } else if (action === 'browse') {
      track = arg
      query = ''
      screen = 'browse'
    } else screen = 'home'
  }
  result = null
  draft = ''
  modelIndex = 5
  render()
}
main.oninput = event => {
  if (['answer', 'production-answer', 'variety-answer'].includes(event.target.id)) draft = event.target.value
  if (event.target.id === 'story-query') {
    storyQuery = event.target.value
    updateStoryResults()
  }
  if (event.target.id === 'query') {
    query = event.target.value
    main.querySelector('.list').innerHTML = results()
  }
}
main.onchange = event => {
  if (event.target.id === 'request-recipient' && screen === 'lesson' && step === 0 &&
      Object.hasOwn(requestDialogues, item.id)) {
    const recipient = event.target.value
    if (recipient !== 'colleague' && recipient !== 'friend') return
    requestRecipient = recipient
    const disclosure = main.querySelector('#request-model')
    disclosure.open = false
    disclosure.querySelector('.request-model-body').innerHTML =
      renderRequestModel(requestDialogues[item.id][recipient], t, esc)
    return
  }
  if (event.target.id === 'story-level') {
    storyLevel = event.target.value
    updateStoryResults()
  }
  if (screen === 'reading' && !story.questions[step] && event.target.dataset?.remix !== undefined) {
    updateRemix(event.target, story.remixTemplates, remixSelections)
  }
}
main.onsubmit = event => {
  event.preventDefault()
  if (!draft.trim()) return
  if (screen === 'lesson' && (step === productionStep || step === varietyRetrievalStep)) {
    if (result !== null) return
    const { target, targetReading } = item.examples[step === productionStep ? productionExampleIndex : varietyIndex]
    const matchesModel = [target, targetReading].some(form => form && normalize(form) === normalize(draft))
    draft = ''
    return answer(matchesModel)
  }
  answer(bank()[step - 1].accepted.some(a => normalize(a) === normalize(draft)))
}
document.querySelector('#home').onclick = () => {
  if (!sets) return
  practiceOrigin = undefined
  screen = 'home'
  render()
}
window.onpagehide = stop
ruby.onclick = () => {
  ruby.ariaPressed = String(ruby.ariaPressed !== 'true')
  if (!sets) return
  // Only readings change here. Changing the task or language starts with closed help.
  const open = Array.from(main.querySelectorAll('details'), node => node.open)
  const repeatOpen = hasListenRepeat() && !main.querySelector('#shadow-panel').hidden
  render(false)
  if (repeatOpen) showListenRepeat(true, false)
  restoreOpenDetails(open)
}
language.onchange = () => {
  locale = preference(language.value)
  render(false)
}
language.disabled = true
try {
  deck = await json('./bank.json?build=4d7f4307e094')
  furigana = deck.annotations
  sets = groups(deck.items)
  concepts = new Map(deck.items.map(concept => [concept.id, concept]))
  notebook = createPracticeNotebook(concepts.keys())
  locale = language.value = preference()
  language.disabled = false
  render()
} catch { main.textContent = 'Could not load practice. Reload to try again.' }
