/// Qidiruv uchun matnni bitta ko'rinishga keltiradi: kirillcha yozilgan so'rov
/// lotincha nomni ham topadi ("жуки" -> "juki", "оверлок" -> "overlok").
String normalizeForSearch(String input) {
  var s = input.toLowerCase();
  // Apostrof turlarini olib tashlaymiz: o‘, g‘, o', g`
  s = s.replaceAll(RegExp('[\'‘’`ʻʼ]'), '');
  final buf = StringBuffer();
  for (final ch in s.split('')) {
    buf.write(_cyr[ch] ?? ch);
  }
  return buf
      .toString()
      .replaceAll('sh', 's')
      .replaceAll('ch', 'c')
      .replaceAll('x', 'h')
      .replaceAll('q', 'k')
      .replaceAll('ts', 'c')
      .replaceAll(RegExp(r'\s+'), ' ')
      .trim();
}

const _cyr = <String, String>{
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j',
  'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o',
  'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 'ts',
  'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu',
  'я': 'ya', 'ў': 'o', 'қ': 'q', 'ғ': 'g', 'ҳ': 'h',
};
