import { matchesSearch } from './search.mjs?build=90f1961c41a2'

export const storyLevels = ['N5','N4','N3','N2','N1','Conversational']

const topicLabels = {
  conversation: ['会話','會話'],
  'daily-life': ['日常生活','日常生活'],
  service: ['接客','服務'],
  business: ['ビジネス','商務'],
  news: ['ニュース','新聞'],
  work: ['仕事','工作'],
  events: ['イベント','活動'],
  family: ['家族','家人'],
  society: ['社会','社會'],
  community: ['地域','社區'],
  culture: ['文化','文化'],
  travel: ['旅行','旅行'],
  home: ['家','居家'],
  plans: ['予定','計畫'],
  food: ['食べ物','食物'],
  hobby: ['趣味','興趣'],
  school: ['学校','學校'],
  friends: ['友達','朋友']
}

export function storyTopics(story, locale) {
  const index = { ja: 0, 'zh-Hant-TW': 1 }[locale]
  return story.tags.map(tag => topicLabels[tag]?.[index] || tag.replaceAll('-', ' '))
}

export function matchesStory(story, localized, locale, level, query) {
  return (!level || story.level === level) && matchesSearch([
    story.title, story.titleEn, localized?.titleBase || '',
    ...story.tags, ...storyTopics(story, locale)
  ], query)
}
