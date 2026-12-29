/* Sections that are still being moved to the new design open the earlier task book, which already works. */
(() => {
const B = window.B, I = B.I, old = t => ({ tab: 'learn', html: B.hd(t, 'learn') + `<div class="wrap narrow"><div class="box tl" style="padding:22px"><h2>Задачник открыт</h2><p style="margin:8px 0 16px">Этот раздел скоро появится в новом виде. А пока работает прежний задачник: 3 481 задание с решениями, пробные варианты с таймером и план по слабым темам.</p><a class="btn" href="old/index.html">Открыть задачник</a></div></div>` });
[['ma', 'Математика'], ['sat', 'SAT Math'], ['te', 'Аттестация'], ['form', 'Формулы'], ['err', 'Мои ошибки'], ['favs', 'Закладки'], ['books', 'Библиотека'], ['write', 'Письмо'], ['exam', 'Экзамены']].forEach(([k, t]) => { if (!B.VW[k]) B.view(k, () => old(t)) });
})();
