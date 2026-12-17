export function renderListenRepeat(index, transcript, t, btn) {
  const open = '<button id="shadow-open" class="btn btn-secondary" data-do="shadow-open" ' +
    'aria-controls="shadow-panel">' + t('Listen and repeat','聞いてリピート','聽完跟讀') + '</button>'
  return open + '<div id="shadow-panel" hidden>' +
    '<p id="shadow-prompt" tabindex="-1">' +
    t('Replay the model, then say it aloud.',
      '例文をもう一度聞いてから、声に出してまねしましょう。','再聽一次例句，然後開口跟讀。') +
    '</p><div class="controls">' +
    btn('shadow-replay', t('Replay model','例文を再生','重播例句'), index, 'btn btn-secondary') +
    btn('shadow-exit', t('Exit listen and repeat','リピート練習を終了','離開跟讀練習')) +
    '</div><div id="shadow-status" role="status"></div>' +
    '<details><summary>' + t('Transcript','例文の文字','例句文字') + '</summary>' +
    transcript + '</details></div>'
}
