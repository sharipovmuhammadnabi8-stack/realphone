// =========================================================
// RealPhone — забонҳо: тоҷикӣ (асосӣ), русӣ, англисӣ, ӯзбекӣ
// Матни тоҷикӣ калид аст; тарҷума худкор ба саҳифа гузошта мешавад.
// =========================================================
(function () {
  const LANGS = [
    { code: 'tg', short: 'TJ', name: 'Тоҷикӣ' },
    { code: 'ru', short: 'RU', name: 'Русский' },
    { code: 'en', short: 'EN', name: 'English' },
    { code: 'uz', short: 'UZ', name: 'Oʻzbekcha' },
  ];
  let lang = 'tg';
  try { lang = localStorage.getItem('rp-lang') || 'tg'; } catch {}
  if (!LANGS.some((l) => l.code === lang)) lang = 'tg';
  document.documentElement.lang = lang;

  // Калид (тоҷикӣ) → [русӣ, англисӣ, ӯзбекӣ]
  // {n} — рақам, {s} {a} {b} {c} {d} — ҳар матн (худашон ҳам тарҷума мешаванд)
  const D = {
    // ---------- Умумӣ: header, footer, менюҳо ----------
    'Асосӣ': ['Главная', 'Home', 'Bosh sahifa'],
    'Каталог': ['Каталог', 'Catalog', 'Katalog'],
    'Тамос': ['Контакты', 'Contact', 'Aloqa'],
    'Дар бораи мо': ['О нас', 'About us', 'Biz haqimizda'],
    'Ҷустуҷӯ...': ['Поиск...', 'Search...', 'Qidirish...'],
    'Ҷустуҷӯ': ['Поиск', 'Search', 'Qidirish'],
    'Менюи асосӣ': ['Главное меню', 'Main menu', 'Asosiy menyu'],
    'Менюи поёнӣ': ['Нижнее меню', 'Bottom menu', 'Pastki menyu'],
    'Дилхоҳ': ['Избранное', 'Wishlist', 'Sevimlilar'],
    'Сабад': ['Корзина', 'Cart', 'Savat'],
    'Ворид шудан': ['Войти', 'Sign in', 'Kirish'],
    'Ҳисоб': ['Аккаунт', 'Account', 'Hisob'],
    'Забон': ['Язык', 'Language', 'Til'],
    'Барои фармоиши аввал аз телефон 10% тахфиф гиред — ба почта обуна шавед.': ['Получите скидку 10% на первый заказ — подпишитесь на рассылку.', 'Get 10% off your first order — subscribe to our newsletter.', 'Birinchi buyurtmangizga 10% chegirma oling — pochtaga obuna boʻling.'],
    'Email-и шумо': ['Ваш email', 'Your email', 'Emailingiz'],
    'Обуна': ['Подписаться', 'Subscribe', 'Obuna boʻlish'],
    'Дастгирӣ': ['Поддержка', 'Support', 'Yordam'],
    'Душанбе, хиёбони Рӯдакӣ 1': ['Душанбе, проспект Рудаки 1', '1 Rudaki Ave, Dushanbe', 'Dushanbe, Rudakiy shoh koʻchasi 1'],
    'Пайвандҳо': ['Ссылки', 'Links', 'Havolalar'],
    'Ҳисоби ман': ['Мой аккаунт', 'My account', 'Mening hisobim'],
    'Версияи демо': ['Демо-версия', 'Demo version', 'Demo versiya'],
    'фармоишҳо ба мағоза намераванд, танҳо дар ҳамин браузер нигоҳ дошта мешаванд': ['заказы не поступают в магазин, они хранятся только в этом браузере', 'orders are not sent to the store, they are kept only in this browser', 'buyurtmalar doʻkonga bormaydi, faqat shu brauzerda saqlanadi'],
    'Харид': ['Покупки', 'Shop', 'Xarid'],
    '© {n} RealPhone. Ҳамаи ҳуқуқҳо ҳифз шудаанд.': ['© {n} RealPhone. Все права защищены.', '© {n} RealPhone. All rights reserved.', '© {n} RealPhone. Barcha huquqlar himoyalangan.'],
    'Ташаккур! Шумо обуна шудед': ['Спасибо! Вы подписались', 'Thank you! You are subscribed', 'Rahmat! Siz obuna boʻldingiz'],
    'Хатогӣ рух дод': ['Произошла ошибка', 'Something went wrong', 'Xatolik yuz berdi'],
    '{n} смн': ['{n} смн', '{n} TJS', '{n} somoniy'],
    'Смартфонҳои аслӣ': ['Оригинальные смартфоны', 'Original smartphones', 'Original smartfonlar'],
    'Душанбе': ['Душанбе', 'Dushanbe', 'Dushanbe'],

    // ---------- Ҳолати фармоиш ----------
    'Нав': ['Новый', 'New', 'Yangi'],
    'Дар коркард': ['В обработке', 'Processing', 'Jarayonda'],
    'Фиристода шуд': ['Отправлен', 'Shipped', 'Joʻnatildi'],
    'Супорида шуд': ['Доставлен', 'Delivered', 'Yetkazildi'],
    'Бекор шуд': ['Отменён', 'Cancelled', 'Bekor qilindi'],

    // ---------- Корти маҳсулот ----------
    'Ба сабад': ['В корзину', 'Add to cart', 'Savatga'],
    'Тамом шуд': ['Нет в наличии', 'Out of stock', 'Tugagan'],
    '«{s}» ба сабад илова шуд': ['«{s}» добавлен в корзину', '“{s}” added to cart', '«{s}» savatga qoʻshildi'],
    'Ба рӯйхати дилхоҳ илова шуд': ['Добавлено в избранное', 'Added to wishlist', 'Sevimlilarga qoʻshildi'],
    'Аз рӯйхати дилхоҳ хориҷ шуд': ['Удалено из избранного', 'Removed from wishlist', 'Sevimlilardan olib tashlandi'],
    'Аз рӯйхат хориҷ шуд': ['Удалено из списка', 'Removed from list', 'Roʻyxatdan olib tashlandi'],
    'Ин маҳсулот тамом шудааст': ['Этот товар закончился', 'This product is out of stock', 'Bu mahsulot tugagan'],
    'Ба дилхоҳ': ['В избранное', 'Add to wishlist', 'Sevimlilarga'],
    'Дидан': ['Посмотреть', 'View', 'Koʻrish'],
    'Хориҷ кардан': ['Удалить', 'Remove', 'Olib tashlash'],
    'Нест кардан': ['Удалить', 'Delete', 'Oʻchirish'],
    'Рейтинг {s}': ['Рейтинг {s}', 'Rating {s}', 'Reyting {s}'],
    'Нишон додани парол': ['Показать пароль', 'Show password', 'Parolni koʻrsatish'],
    'НАВ': ['НОВИНКА', 'NEW', 'YANGI'],
    'ТОП': ['ТОП', 'TOP', 'TOP'],
    'Рӯз': ['Дни', 'Days', 'Kun'],
    'Соат': ['Часы', 'Hours', 'Soat'],
    'Дақ': ['Мин', 'Min', 'Daq'],
    'Сон': ['Сек', 'Sec', 'Son'],

    // ---------- Категорияҳо ----------
    'Қимат': ['Премиум', 'Premium', 'Qimmat'],
    'Миёна': ['Средний класс', 'Mid-range', 'Oʻrta sinf'],
    'Арзон': ['Бюджетные', 'Budget', 'Arzon'],

    // ---------- Саҳифаи асосӣ ----------
    'Фурӯши тез': ['Распродажа', 'Flash sale', 'Tezkor savdo'],
    'Ин моҳ': ['В этом месяце', 'This month', 'Bu oy'],
    'Маҳсулоти серхарид': ['Хиты продаж', 'Best sellers', 'Eng koʻp sotilganlar'],
    'Навовардҳо': ['Новинки', 'New arrivals', 'Yangi kelganlar'],
    'Расонидани ройгон': ['Бесплатная доставка', 'Free delivery', 'Bepul yetkazib berish'],
    'Дар ҳамон рӯз дар шаҳр': ['В тот же день по городу', 'Same day in the city', 'Shahar ichida shu kunning oʻzida'],
    'Дастгирии 24/7': ['Поддержка 24/7', '24/7 support', '24/7 yordam'],
    'Чати зинда ва телефон': ['Живой чат и телефон', 'Live chat and phone', 'Jonli chat va telefon'],
    'Баргардонидани пул': ['Возврат денег', 'Money back', 'Pulni qaytarish'],
    'Кафолати 14 рӯз': ['Гарантия 14 дней', '14-day guarantee', '14 kunlik kafolat'],
    'бо тахфифи махсус': ['со специальной скидкой', 'at a special discount', 'maxsus chegirma bilan'],
    'аллакай дар мағоза': ['уже в магазине', 'now in store', 'allaqachon doʻkonda'],
    'Харидан': ['Купить', 'Buy now', 'Sotib olish'],
    'Тахфифҳо': ['Скидки', 'Deals', 'Chegirmalar'],
    'Слайд {n}': ['Слайд {n}', 'Slide {n}', 'Slayd {n}'],
    'Пеш': ['Назад', 'Previous', 'Oldingi'],
    'Баъд': ['Вперёд', 'Next', 'Keyingi'],

    // ---------- Каталог ----------
    'Аз рӯи бренд': ['По бренду', 'By brand', 'Brend boʻyicha'],
    'Аввал навҳо': ['Сначала новые', 'Newest first', 'Avval yangilari'],
    'Маъмултарин': ['Популярные', 'Most popular', 'Eng mashhur'],
    'Аввал арзонҳо': ['Сначала дешёвые', 'Price: low to high', 'Avval arzonlari'],
    'Аввал гаронҳо': ['Сначала дорогие', 'Price: high to low', 'Avval qimmatlari'],
    'Аз рӯи ном': ['По названию', 'By name', 'Nomi boʻyicha'],
    'Ҳамаи брендҳо': ['Все бренды', 'All brands', 'Barcha brendlar'],
    'Ҷустуҷӯи телефон, бренд...': ['Поиск телефона, бренда...', 'Search phones, brands...', 'Telefon, brend qidirish...'],
    'Мураттабсозӣ': ['Сортировка', 'Sort', 'Saralash'],
    'Бренд': ['Бренд', 'Brand', 'Brend'],
    'Ваъдаи RealPhone': ['Обещание RealPhone', 'The RealPhone promise', 'RealPhone vaʼdasi'],
    'Ҳамаи телефонҳо аслӣ, бо кафолати расмӣ ва баргардонидани 14-рӯза': ['Все телефоны оригинальные, с официальной гарантией и возвратом в течение 14 дней', 'All phones are original, with an official warranty and 14-day returns', 'Barcha telefonlar original, rasmiy kafolat va 14 kunlik qaytarish bilan'],
    '{n} маҳсулот': ['Товаров: {n}', '{n} products', '{n} ta mahsulot'],
    'Ҳеҷ чиз ёфт нашуд': ['Ничего не найдено', 'Nothing found', 'Hech narsa topilmadi'],
    'Филтр ё калимаи ҷустуҷӯро иваз кунед.': ['Измените фильтр или поисковый запрос.', 'Try changing the filter or search term.', 'Filtr yoki qidiruv soʻzini oʻzgartiring.'],
    '{n} модел': ['Моделей: {n}', '{n} models', '{n} ta model'],
    'Ҳама': ['Все', 'All', 'Barchasi'],
    'Категорияҳо': ['Категории', 'Categories', 'Kategoriyalar'],
    'Категория': ['Категория', 'Category', 'Kategoriya'],
    'Телефонҳои нав': ['Новые телефоны', 'New phones', 'Yangi telefonlar'],
    // ---------- Интернети суст / ҳифз ----------
    'Интернет суст аст — саҳифа каме дертар бор мешавад...': ['Медленный интернет — страница загрузится чуть позже...', 'Slow internet — the page will load a bit later...', 'Internet sekin — sahifa biroz kechroq yuklanadi...'],
    'Пайваст бо интернет нест — боз кӯшиш кунед': ['Нет подключения к интернету — попробуйте ещё раз', 'No internet connection — please try again', 'Internetga ulanish yoʻq — qayta urinib koʻring'],
    'Кӯшишҳо хеле зиёданд — лутфан чанд дақиқа сабр кунед': ['Слишком много попыток — подождите несколько минут', 'Too many attempts — please wait a few minutes', 'Urinishlar juda koʻp — bir necha daqiqa kuting'],
    'Сервер ҳоло ба база пайваст шуда наметавонад — пас аз чанд сония аз нав кӯшиш кунед': ['Сервер сейчас не может подключиться к базе — попробуйте через несколько секунд', 'The server cannot reach the database right now — try again in a few seconds', 'Server hozir bazaga ulana olmayapti — bir necha soniyadan soʻng urinib koʻring'],
    // ---------- AI-ёрдамчӣ ----------
    'Пурсед аз AI': ['Спросите AI', 'Ask AI', 'AI dan soʻrang'],
    'Ёрдамчии шумо · 24/7': ['Ваш помощник · 24/7', 'Your assistant · 24/7', 'Yordamchingiz · 24/7'],
    'Чати нав': ['Новый чат', 'New chat', 'Yangi chat'],
    'Пӯшидан': ['Закрыть', 'Close', 'Yopish'],
    'Саволатонро нависед...': ['Напишите ваш вопрос...', 'Type your question...', 'Savolingizni yozing...'],
    'Савол': ['Вопрос', 'Question', 'Savol'],
    'Фиристодан': ['Отправить', 'Send', 'Yuborish'],
    'AI метавонад хато кунад — нарх ва мавҷудиятро дар саҳифаи маҳсулот санҷед.': ['AI может ошибаться — проверяйте цену и наличие на странице товара.', 'AI can make mistakes — check price and stock on the product page.', 'AI xato qilishi mumkin — narx va mavjudlikni mahsulot sahifasida tekshiring.'],
    'Салом! Ман ёрдамчии AI-и RealPhone ҳастам. Бигӯед, чӣ гуна телефон меҷӯед — буҷа, камера, батарея ё бренд — ман аз мағоза беҳтаринашро пешниҳод мекунам.': ['Здравствуйте! Я AI-помощник RealPhone. Расскажите, какой телефон ищете — бюджет, камера, батарея или бренд — и я подберу лучший из магазина.', 'Hi! I am the RealPhone AI assistant. Tell me what phone you are looking for — budget, camera, battery or brand — and I will pick the best ones from our store.', 'Salom! Men RealPhone AI yordamchisiman. Qanday telefon qidirayotganingizni ayting — byudjet, kamera, batareya yoki brend — doʻkondan eng yaxshisini tanlab beraman.'],
    'Телефони хуб то 3000 смн': ['Хороший телефон до 3000 сомони', 'A good phone under 3000 TJS', '3000 somoniygacha yaxshi telefon'],
    'Камераи беҳтарин кадом аст?': ['У какого телефона лучшая камера?', 'Which phone has the best camera?', 'Qaysi telefonda eng yaxshi kamera?'],
    'iPhone-и Б/У доред?': ['Есть б/у iPhone?', 'Do you have used iPhones?', 'Ishlatilgan iPhone bormi?'],
    'Расонидан ва пардохт чӣ тавр?': ['Как доставка и оплата?', 'How do delivery and payment work?', 'Yetkazib berish va toʻlov qanday?'],
    'Ёрдамчӣ ҳоло хомӯш аст.': ['Помощник сейчас выключен.', 'The assistant is currently off.', 'Yordamchi hozir oʻchirilgan.'],
    'Ёрдамчӣ ҳоло хомӯш аст': ['Помощник сейчас выключен', 'The assistant is currently off', 'Yordamchi hozir oʻchirilgan'],
    'Шумо хеле зуд менависед — лутфан чанд дақиқа сабр кунед.': ['Вы пишете слишком часто — подождите несколько минут.', 'You are writing too fast — please wait a few minutes.', 'Juda tez yozyapsiz — bir necha daqiqa kuting.'],
    'Ҳоло саволҳо бисёранд — пас аз як дақиқа боз нависед.': ['Сейчас много вопросов — напишите через минуту.', 'Lots of questions right now — try again in a minute.', 'Hozir savollar koʻp — bir daqiqadan soʻng yozing.'],
    'Ёрдамчӣ ҳоло ҷавоб дода натавонист — каме дертар кӯшиш кунед.': ['Помощник сейчас не смог ответить — попробуйте чуть позже.', 'The assistant could not answer right now — try again a bit later.', 'Yordamchi hozir javob bera olmadi — birozdan soʻng urinib koʻring.'],
    'Пайваст бо ёрдамчӣ қатъ шуд — боз кӯшиш кунед.': ['Связь с помощником прервалась — попробуйте ещё раз.', 'Connection to the assistant was lost — please try again.', 'Yordamchi bilan aloqa uzildi — qayta urinib koʻring.'],
    'Ҷавоб наомад — боз кӯшиш кунед.': ['Ответ не пришёл — попробуйте ещё раз.', 'No answer came — please try again.', 'Javob kelmadi — qayta urinib koʻring.'],
    'Паём хеле дароз шуд — чатро тоза карда, аз нав пурсед.': ['Переписка слишком длинная — начните новый чат.', 'The chat got too long — start a new chat.', 'Suhbat juda uzun — yangi chat boshlang.'],
    'Истифодашуда (Б/У)': ['Б/у телефоны', 'Used phones', 'Ishlatilgan telefonlar'],
    'Истифодашуда': ['Б/у', 'Pre-owned', 'Ishlatilgan'],
    'Телефонҳои Б/У': ['Б/у телефоны', 'Used phones', 'Ishlatilgan telefonlar'],
    'iPhone-ҳои Б/У': ['iPhone б/у', 'Used iPhones', 'Ishlatilgan iPhone telefonlari'],
    'Натиҷаи ҷустуҷӯ': ['Результаты поиска', 'Search results', 'Qidiruv natijalari'],
    'Б/У': ['Б/У', 'USED', 'B/U'],
    'Ҳар телефони Б/У санҷида шудааст': ['Каждый б/у телефон проверен', 'Every used phone is inspected', 'Har bir ishlatilgan telefon tekshirilgan'],
    'Батарея, экран, камера ва ҳамаи функсияҳо пеш аз фурӯш тафтиш карда мешаванд.': ['Аккумулятор, экран, камера и все функции проверяются перед продажей.', 'The battery, display, camera and all functions are checked before sale.', 'Batareya, ekran, kamera va barcha funksiyalar sotuvdan oldin tekshiriladi.'],
    'Боргирӣ...': ['Загрузка...', 'Loading...', 'Yuklanmoqda...'],
    'Истифодашуда, ҳолати аъло. Саломатии батарея: {n}%. Ҳамаи функсияҳо санҷида шудаанд.': ['Б/у, отличное состояние. Здоровье батареи: {n}%. Все функции проверены.', 'Pre-owned, excellent condition. Battery health: {n}%. All functions tested.', 'Ishlatilgan, aʼlo holatda. Batareya holati: {n}%. Barcha funksiyalar tekshirilgan.'],
    'Истифодашуда, ҳолати хуб. Саломатии батарея: {n}%. Ҳамаи функсияҳо санҷида шудаанд.': ['Б/у, хорошее состояние. Здоровье батареи: {n}%. Все функции проверены.', 'Pre-owned, good condition. Battery health: {n}%. All functions tested.', 'Ishlatilgan, yaxshi holatda. Batareya holati: {n}%. Barcha funksiyalar tekshirilgan.'],

    // ---------- Саҳифаи телефон ----------
    'Телефон': ['Телефон', 'Phone', 'Telefon'],
    'Телефон ёфт нашуд': ['Телефон не найден', 'Phone not found', 'Telefon topilmadi'],
    'Ба каталог': ['В каталог', 'To catalog', 'Katalogga'],
    'Экран': ['Экран', 'Display', 'Ekran'],
    'Протсессор': ['Процессор', 'Processor', 'Protsessor'],
    'Хотираи оперативӣ': ['Оперативная память', 'RAM', 'Operativ xotira'],
    'Хотираи доимӣ': ['Встроенная память', 'Storage', 'Doimiy xotira'],
    'Камера': ['Камера', 'Camera', 'Kamera'],
    'Батарея': ['Аккумулятор', 'Battery', 'Batareya'],
    '({n} шарҳ)': ['(отзывов: {n})', '({n} reviews)', '({n} ta sharh)'],
    'Дар анбор ({n})': ['В наличии ({n})', 'In stock ({n})', 'Mavjud ({n})'],
    'Сарфа {s}': ['Экономия {s}', 'You save {s}', 'Tejov: {s}'],
    'Хотира:': ['Память:', 'Storage:', 'Xotira:'],
    'Ҳозир харидан': ['Купить сейчас', 'Buy now', 'Hozir sotib olish'],
    'Ба сабад илова кардан': ['Добавить в корзину', 'Add to cart', 'Savatga qoʻshish'],
    'Дар Душанбе дар ҳамон рӯз, дар вилоятҳо 1–3 рӯз': ['По Душанбе — в тот же день, в регионы — 1–3 дня', 'Same day in Dushanbe, 1–3 days to other regions', 'Dushanbe boʻylab shu kuni, viloyatlarga 1–3 kun'],
    'Баргардонидан': ['Возврат', 'Returns', 'Qaytarish'],
    'То 14 рӯз ройгон. Кафолати расмӣ 12 моҳ': ['Бесплатно до 14 дней. Официальная гарантия 12 месяцев', 'Free within 14 days. 12-month official warranty', '14 kungacha bepul. 12 oylik rasmiy kafolat'],
    'Хусусиятҳо': ['Характеристики', 'Specifications', 'Xususiyatlar'],
    'Маҳсулоти монанд': ['Похожие товары', 'Similar products', 'Oʻxshash mahsulotlar'],
    'Пайванд нусха шуд': ['Ссылка скопирована', 'Link copied', 'Havola nusxalandi'],
    '{n} адад ба сабад илова шуд': ['{n} шт. добавлено в корзину', '{n} added to cart', '{n} dona savatga qoʻshildi'],
    'Мубодила': ['Поделиться', 'Share', 'Ulashish'],
    'Расм {n}': ['Фото {n}', 'Photo {n}', 'Rasm {n}'],
    'Кам': ['Меньше', 'Decrease', 'Kamaytirish'],
    'Зиёд': ['Больше', 'Increase', 'Koʻpaytirish'],

    // ---------- Тавсифи маҳсулот ----------
    'Флагмани Apple бо корпуси титанӣ ва камераи пурқувват.': ['Флагман Apple в титановом корпусе с мощной камерой.', 'Apple flagship with a titanium body and a powerful camera.', 'Titan korpusli va kuchli kamerali Apple flagmani.'],
    'Телефони боэътимод бо Dynamic Island ва USB‑C.': ['Надёжный телефон с Dynamic Island и USB‑C.', 'A reliable phone with Dynamic Island and USB‑C.', 'Dynamic Island va USB‑C bilan ishonchli telefon.'],
    'Бо S Pen, экрани калон ва зуми 100x.': ['С S Pen, большим экраном и 100x зумом.', 'With S Pen, a large display and 100x zoom.', 'S Pen, katta ekran va 100x zum bilan.'],
    'Миёнаи беҳтарин — экрани зебо ва батареяи қавӣ.': ['Лучший средний класс — красивый экран и мощный аккумулятор.', 'The best mid-ranger — a beautiful display and a strong battery.', 'Eng yaxshi oʻrta sinf — chiroyli ekran va kuchli batareya.'],
    'Нарх ва сифат дар як телефон.': ['Цена и качество в одном телефоне.', 'Price and quality in one phone.', 'Narx va sifat bitta telefonda.'],
    'Камераи Leica дар корпуси хурд.': ['Камера Leica в компактном корпусе.', 'A Leica camera in a compact body.', 'Ixcham korpusda Leica kamerasi.'],
    'Android-и тоза ва аксҳои беҳтарин бо AI.': ['Чистый Android и лучшие фото с AI.', 'Clean Android and great photos with AI.', 'Toza Android va AI yordamida ajoyib suratlar.'],
    'Камераи портретӣ ва заряди тез.': ['Портретная камера и быстрая зарядка.', 'Portrait camera and fast charging.', 'Portret kamera va tez quvvatlash.'],
    'Флагмани {a}: протсессори {b}, камераи {c} ва экрани {d}.': ['Флагман {a}: процессор {b}, камера {c} и экран {d}.', '{a} flagship: {b} processor, {c} camera and {d} display.', '{a} flagmani: {b} protsessori, {c} kamera va {d} ekran.'],
    'Тавозуни беҳтарини нарх ва сифат — экрани {a} ва батареяи {b}.': ['Лучший баланс цены и качества — экран {a} и аккумулятор {b}.', 'The best balance of price and quality — {a} display and {b} battery.', 'Narx va sifatning eng yaxshi muvozanati — {a} ekran va {b} batareya.'],
    'Телефони боэътимод ва арзон барои ҳар рӯз — батареяи {a} ва {b} хотира.': ['Надёжный и доступный телефон на каждый день — аккумулятор {a} и {b} памяти.', 'A reliable, affordable everyday phone — {a} battery and {b} of storage.', 'Har kun uchun ishonchli va arzon telefon — {a} batareya va {b} xotira.'],

    // ---------- Сабад ----------
    'Сабад холӣ аст': ['Корзина пуста', 'Your cart is empty', 'Savat boʻsh'],
    'Аз каталог телефони дилхоҳро интихоб кунед.': ['Выберите понравившийся телефон в каталоге.', 'Pick a phone you like from the catalog.', 'Katalogdan yoqqan telefonni tanlang.'],
    'Сабади харид': ['Корзина покупок', 'Shopping cart', 'Xarid savati'],
    'Барои ҳамаи фармоишҳо дар ин ҳафта': ['Для всех заказов на этой неделе', 'On all orders this week', 'Bu hafta barcha buyurtmalar uchun'],
    'ТАХФИФ': ['СКИДКА', 'SALE', 'CHEGIRMA'],
    'Миқдор:': ['Количество:', 'Quantity:', 'Miqdor:'],
    'Миқдор: {n}': ['Количество: {n}', 'Qty: {n}', 'Miqdor: {n}'],
    'Ҷамъ:': ['Сумма:', 'Subtotal:', 'Jami:'],
    'Ба мағоза': ['В магазин', 'Back to shop', 'Doʻkonga'],
    'Тоза кардан': ['Очистить', 'Clear', 'Tozalash'],
    'Купон доред?': ['Есть купон?', 'Have a coupon?', 'Kuponingiz bormi?'],
    'КОДИ КУПОН': ['КОД КУПОНА', 'COUPON CODE', 'KUPON KODI'],
    'Иваз кардан': ['Изменить', 'Change', 'Oʻzgartirish'],
    'Истифода': ['Применить', 'Apply', 'Qoʻllash'],
    'Барои санҷиш:': ['Для проверки:', 'To try:', 'Sinab koʻrish uchun:'],
    'Ҷамъбаст': ['Итог', 'Summary', 'Xulosa'],
    'Расмиёти стандартӣ': ['Стандартное оформление', 'Standard checkout', 'Standart rasmiylashtirish'],
    'Маҳсулот': ['Товары', 'Products', 'Mahsulotlar'],
    'Расонидан': ['Доставка', 'Delivery', 'Yetkazib berish'],
    'РОЙГОН': ['БЕСПЛАТНО', 'FREE', 'BEPUL'],
    'Купон': ['Купон', 'Coupon', 'Kupon'],
    'Купон {s}': ['Купон {s}', 'Coupon {s}', 'Kupon {s}'],
    'Ҳамагӣ': ['Итого', 'Total', 'Jami'],
    'Бо ҳамаи андозҳо': ['Включая все налоги', 'All taxes included', 'Barcha soliqlar bilan'],
    'Расмиёти фармоиш': ['Оформить заказ', 'Checkout', 'Buyurtmani rasmiylashtirish'],
    'Пардохти бехатар': ['Безопасная оплата', 'Secure payment', 'Xavfsiz toʻlov'],
    'Ҳифзи харидор': ['Защита покупателя', 'Buyer protection', 'Xaridor himoyasi'],
    'Купон қабул шуд: {s}': ['Купон применён: {s}', 'Coupon applied: {s}', 'Kupon qabul qilindi: {s}'],
    'Сабадро тоза кунем?': ['Очистить корзину?', 'Clear the cart?', 'Savat tozalansinmi?'],

    // ---------- Расмиёти фармоиш ----------
    'Маълумот': ['Данные', 'Details', 'Maʼlumotlar'],
    'Пардохт': ['Оплата', 'Payment', 'Toʻlov'],
    'Расмиёт': ['Оформление', 'Checkout', 'Rasmiylashtirish'],
    'Маълумоти гиранда': ['Данные получателя', 'Recipient details', 'Qabul qiluvchi maʼlumotlari'],
    'Ном *': ['Имя *', 'First name *', 'Ism *'],
    'Насаб': ['Фамилия', 'Last name', 'Familiya'],
    'Кӯча ва хона *': ['Улица и дом *', 'Street and house *', 'Koʻcha va uy *'],
    'Кӯча ва хона': ['Улица и дом', 'Street and house', 'Koʻcha va uy'],
    'Хонадон, ошёна': ['Квартира, этаж', 'Apartment, floor', 'Xonadon, qavat'],
    'ихтиёрӣ': ['необязательно', 'optional', 'ixtiyoriy'],
    'Шаҳр *': ['Город *', 'City *', 'Shahar *'],
    'Шаҳр': ['Город', 'City', 'Shahar'],
    'Телефон *': ['Телефон *', 'Phone *', 'Telefon *'],
    'Эзоҳ': ['Комментарий', 'Comment', 'Izoh'],
    'хиёбони Рӯдакӣ 25': ['проспект Рудаки 25', '25 Rudaki Ave', 'Rudakiy shoh koʻchasi 25'],
    'Хонаи 12, ошёнаи 3': ['Кв. 12, этаж 3', 'Apt 12, floor 3', '12-xonadon, 3-qavat'],
    'Масалан: пеш аз омадан занг занед': ['Например: позвоните перед приездом', 'E.g. call before arriving', 'Masalan: kelishdan oldin qoʻngʻiroq qiling'],
    'Ин маълумотро барои дафъаи оянда нигоҳ доред': ['Сохранить эти данные на следующий раз', 'Save this information for next time', 'Bu maʼlumotlarni keyingi safar uchun saqlash'],
    'Тарзи пардохт': ['Способ оплаты', 'Payment method', 'Toʻlov usuli'],
    'Корти бонкӣ': ['Банковская карта', 'Bank card', 'Bank kartasi'],
    'Пардохт бо корт ҳангоми гирифтан (терминал)': ['Оплата картой при получении (терминал)', 'Pay by card on delivery (terminal)', 'Qabul qilishda karta orqali toʻlov (terminal)'],
    'КОРТИ МИЛЛӢ': ['КОРТИ МИЛЛӢ', 'KORTI MILLI', 'KORTI MILLI'],
    'Пули нақд': ['Наличные', 'Cash', 'Naqd pul'],
    'Ба курйер ҳангоми гирифтани фармоиш': ['Курьеру при получении заказа', 'To the courier on delivery', 'Buyurtmani olishda kuryerga'],
    'Фармоиши шумо': ['Ваш заказ', 'Your order', 'Buyurtmangiz'],
    '{n} адад': ['{n} шт.', '{n} pcs', '{n} dona'],
    'Тасдиқ': ['Подтвердить', 'Confirm', 'Tasdiqlash'],
    'Ҳифзи маълумот': ['Защита данных', 'Data protection', 'Maʼlumotlar himoyasi'],
    'Расонидани бехатар': ['Безопасная доставка', 'Safe delivery', 'Xavfsiz yetkazib berish'],
    'Фармоиши №{n} қабул шуд!': ['Заказ №{n} принят!', 'Order #{n} has been placed!', '№{n} buyurtma qabul qilindi!'],
    'Фармоиши намоишии №{n} сохта шуд': ['Демо-заказ №{n} создан', 'Demo order #{n} created', '№{n} namoyish buyurtmasi yaratildi'],
    'Ин версияи намоишӣ аст': ['Это демо-версия', 'This is a demo version', 'Bu namoyish versiyasi'],
    'фармоиш ба мағоза нарафт ва касе бо шумо тамос намегирад.': ['заказ не отправлен в магазин, и с вами никто не свяжется.', 'the order was not sent to the store and no one will contact you.', 'buyurtma doʻkonga yuborilmadi va siz bilan hech kim bogʻlanmaydi.'],
    '(сарфа {s}).': ['(экономия {s}).', '(you saved {s}).', '(tejov: {s}).'],
    'Ҳамагӣ:': ['Итого:', 'Total:', 'Jami:'],
    '(сарфа {s}). Мутахассиси мо ба зудӣ бо шумо тамос мегирад.': ['(экономия {s}). Наш специалист скоро свяжется с вами.', '(you saved {s}). Our specialist will contact you shortly.', '(tejov: {s}). Mutaxassisimiz tez orada siz bilan bogʻlanadi.'],
    '. Мутахассиси мо ба зудӣ бо шумо тамос мегирад.': ['. Наш специалист скоро свяжется с вами.', '. Our specialist will contact you shortly.', '. Mutaxassisimiz tez orada siz bilan bogʻlanadi.'],
    'Фармоишҳои ман': ['Мои заказы', 'My orders', 'Buyurtmalarim'],

    // ---------- Вуруд ва бақайдгирӣ ----------
    'Бақайдгирӣ': ['Регистрация', 'Sign up', 'Roʻyxatdan oʻtish'],
    'Маълумоти худро ворид кунед, то фармоишҳо ва рӯйхати дилхоҳро бинед': ['Введите свои данные, чтобы видеть заказы и избранное', 'Enter your details to see your orders and wishlist', 'Buyurtmalar va sevimlilarni koʻrish uchun maʼlumotlaringizni kiriting'],
    'Ҳатмӣ': ['Обязательно', 'Required', 'Majburiy'],
    'ПАРОЛ': ['ПАРОЛЬ', 'PASSWORD', 'PAROL'],
    'Паролро фаромӯш кардед?': ['Забыли пароль?', 'Forgot password?', 'Parolni unutdingizmi?'],
    'Пароли худро ворид кунед': ['Введите пароль', 'Enter your password', 'Parolingizni kiriting'],
    'Дар ин дастгоҳ дар хотир дор': ['Запомнить на этом устройстве', 'Remember me on this device', 'Bu qurilmada eslab qolish'],
    'Ҳисоб надоред?': ['Нет аккаунта?', 'No account yet?', 'Hisobingiz yoʻqmi?'],
    'Сохтани ҳисоб': ['Создать аккаунт', 'Create account', 'Hisob yaratish'],
    'Маълумоти худро ворид кунед ва харидро оғоз намоед': ['Введите свои данные и начните покупки', 'Enter your details and start shopping', 'Maʼlumotlaringizni kiriting va xaridni boshlang'],
    'НОМУ НАСАБ': ['ИМЯ И ФАМИЛИЯ', 'FULL NAME', 'ISM VA FAMILIYA'],
    'Ному насаб': ['Имя и фамилия', 'Full name', 'Ism va familiya'],
    'ТЕЛЕФОН': ['ТЕЛЕФОН', 'PHONE', 'TELEFON'],
    'Камаш 6 аломат': ['Минимум 6 символов', 'At least 6 characters', 'Kamida 6 ta belgi'],
    'Парол созед': ['Придумайте пароль', 'Create a password', 'Parol yarating'],
    'Ман бо': ['Я согласен с', 'I agree to the', 'Men'],
    'Шартҳои хизматрасонӣ': ['условиями обслуживания', 'Terms of Service', 'xizmat koʻrsatish shartlariga'],
    'розӣ ҳастам.': ['', '', 'roziman.'],
    'Аллакай ҳисоб доред?': ['Уже есть аккаунт?', 'Already have an account?', 'Hisobingiz bormi?'],
    'Ҳисоб сохта шуд. Хуш омадед!': ['Аккаунт создан. Добро пожаловать!', 'Account created. Welcome!', 'Hisob yaratildi. Xush kelibsiz!'],

    // ---------- Ҳисоби ман ----------
    'Администратор': ['Администратор', 'Administrator', 'Administrator'],
    'Аъзои VIP': ['VIP-участник', 'VIP member', 'VIP aʼzo'],
    'Фармоиш': ['Заказы', 'Orders', 'Buyurtmalar'],
    'Профили ман': ['Мой профиль', 'My profile', 'Mening profilim'],
    'Фармоишҳо': ['Заказы', 'Orders', 'Buyurtmalar'],
    'Суроғаҳо': ['Адреса', 'Addresses', 'Manzillar'],
    'Танзимот': ['Настройки', 'Settings', 'Sozlamalar'],
    'Баромадан': ['Выйти', 'Log out', 'Chiqish'],
    'Таҳрири профил': ['Редактировать профиль', 'Edit profile', 'Profilni tahrirlash'],
    'тасдиқшуда': ['подтверждён', 'verified', 'tasdiqlangan'],
    'Иваз кардани парол': ['Смена пароля', 'Change password', 'Parolni oʻzgartirish'],
    'Пароли ҷорӣ': ['Текущий пароль', 'Current password', 'Joriy parol'],
    'Пароли нав': ['Новый пароль', 'New password', 'Yangi parol'],
    'Такрори пароли нав': ['Повторите новый пароль', 'Repeat new password', 'Yangi parolni takrorlang'],
    'Бекор': ['Отмена', 'Cancel', 'Bekor qilish'],
    'Нигоҳ доштан': ['Сохранить', 'Save', 'Saqlash'],
    'Паролҳои нав мувофиқ нестанд': ['Новые пароли не совпадают', 'New passwords do not match', 'Yangi parollar mos kelmaydi'],
    'Профил ва парол нав шуданд': ['Профиль и пароль обновлены', 'Profile and password updated', 'Profil va parol yangilandi'],
    'Маълумот нигоҳ дошта шуд': ['Данные сохранены', 'Details saved', 'Maʼlumotlar saqlandi'],
    'Ҳамагӣ {n} фармоиш': ['Всего заказов: {n}', 'Total orders: {n}', 'Jami {n} ta buyurtma'],
    'Фармоиши №{n}': ['Заказ №{n}', 'Order #{n}', 'Buyurtma №{n}'],
    'Корт': ['Карта', 'Card', 'Karta'],
    'Нақд': ['Наличные', 'Cash', 'Naqd'],
    'Бекор кардан': ['Отменить', 'Cancel', 'Bekor qilish'],
    'Ҳоло фармоиш надоред': ['У вас пока нет заказов', 'You have no orders yet', 'Hozircha buyurtmalaringiz yoʻq'],
    'Пас аз харид фармоишҳо дар ин ҷо намоён мешаванд.': ['После покупки заказы появятся здесь.', 'Your orders will appear here after a purchase.', 'Xariddan soʻng buyurtmalar shu yerda koʻrinadi.'],
    'Суроғаи расонидан': ['Адрес доставки', 'Delivery address', 'Yetkazib berish manzili'],
    'Ин суроға ҳангоми расмиёти фармоиш худкор пур карда мешавад.': ['Этот адрес автоматически подставится при оформлении заказа.', 'This address will be filled in automatically at checkout.', 'Bu manzil buyurtmani rasmiylashtirishda avtomatik toʻldiriladi.'],
    'Суроға нигоҳ дошта шуд': ['Адрес сохранён', 'Address saved', 'Manzil saqlandi'],
    'Забон, асъор ва огоҳиҳо': ['Язык, валюта и уведомления', 'Language, currency and notifications', 'Til, valyuta va bildirishnomalar'],
    'Ёрӣ ва дастгирӣ': ['Помощь и поддержка', 'Help and support', 'Yordam va qoʻllab-quvvatlash'],
    'Саволҳо, чат ва паём': ['Вопросы, чат и сообщения', 'Questions, chat and messages', 'Savollar, chat va xabarlar'],
    'Махфият ва амният': ['Конфиденциальность и безопасность', 'Privacy and security', 'Maxfiylik va xavfsizlik'],
    'Фармоишро бекор кунем?': ['Отменить заказ?', 'Cancel this order?', 'Buyurtma bekor qilinsinmi?'],
    'Фармоиш бекор шуд': ['Заказ отменён', 'Order cancelled', 'Buyurtma bekor qilindi'],

    // ---------- Дилхоҳ ----------
    'Барои шумо': ['Для вас', 'For you', 'Siz uchun'],
    'Ҳамаро ба сабад': ['Всё в корзину', 'Move all to cart', 'Hammasini savatga'],
    'Дилхоҳ ({n})': ['Избранное ({n})', 'Wishlist ({n})', 'Sevimlilar ({n})'],
    'Рӯйхати дилхоҳ холӣ аст': ['Список избранного пуст', 'Your wishlist is empty', 'Sevimlilar roʻyxati boʻsh'],
    'Дар корти телефон ба ♡ пахш кунед, то он ин ҷо илова шавад.': ['Нажмите ♡ на карточке телефона, чтобы добавить его сюда.', 'Tap ♡ on a phone card to add it here.', 'Telefon kartasidagi ♡ belgisini bosing — u shu yerga qoʻshiladi.'],
    'Ҳама ба сабад гузаронида шуд': ['Всё перенесено в корзину', 'Everything moved to cart', 'Hammasi savatga oʻtkazildi'],

    // ---------- Тамос ----------
    'Мо барои ёрӣ омодаем': ['Мы готовы помочь', 'We are here to help', 'Biz yordamga tayyormiz'],
    'Савол ё дархост дар бораи фармоиш доред? Бо мо тамос гиред.': ['Есть вопрос или запрос по заказу? Свяжитесь с нами.', 'Have a question or request about an order? Get in touch.', 'Buyurtma boʻyicha savol yoki soʻrovingiz bormi? Biz bilan bogʻlaning.'],
    'Занг занед': ['Позвоните нам', 'Call us', 'Qoʻngʻiroq qiling'],
    'Мо ҳар рӯз, 24 соат дар як ҳафта барои хариду расонидан дастрас ҳастем.': ['Мы на связи каждый день и круглосуточно — по покупкам и доставке.', 'We are available every day, around the clock, for purchases and delivery.', 'Biz har kuni, kecha-kunduz xarid va yetkazib berish boʻyicha aloqadamiz.'],
    'Ба мо нависед': ['Напишите нам', 'Write to us', 'Bizga yozing'],
    'Ҷавоб дар 24 соат': ['Ответ в течение 24 часов', 'Reply within 24 hours', '24 soat ichida javob'],
    'Шаклро пур кунед — мо дар давоми 24 соат ҷавоб медиҳем.': ['Заполните форму — мы ответим в течение 24 часов.', 'Fill in the form and we will reply within 24 hours.', 'Shaklni toʻldiring — 24 soat ichida javob beramiz.'],
    'Офиси мо': ['Наш офис', 'Our office', 'Bizning ofis'],
    'Маркази Душанбе': ['Центр Душанбе', 'Dushanbe city centre', 'Dushanbe markazi'],
    'Харита': ['Карта', 'Map', 'Xarita'],
    'Паём фиристед': ['Отправьте сообщение', 'Send a message', 'Xabar yuboring'],
    'Дар бораи фармоиш, ҳамкорӣ ё ягон савол нависед.': ['Напишите о заказе, сотрудничестве или любом вопросе.', 'Write to us about an order, a partnership or any question.', 'Buyurtma, hamkorlik yoki istalgan savol haqida yozing.'],
    'Номи шумо *': ['Ваше имя *', 'Your name *', 'Ismingiz *'],
    'Ном': ['Имя', 'Name', 'Ism'],
    'Паём *': ['Сообщение *', 'Message *', 'Xabar *'],
    'Чӣ тавр ба шумо ёрӣ расонем?': ['Чем мы можем помочь?', 'How can we help you?', 'Sizga qanday yordam bera olamiz?'],
    'Фиристодан': ['Отправить', 'Send', 'Yuborish'],
    'Ҷавоби зуд': ['Быстрый ответ', 'Quick reply', 'Tezkor javob'],
    'Миёна камтар аз 5 дақиқа': ['В среднем менее 5 минут', 'Under 5 minutes on average', 'Oʻrtacha 5 daqiqadan kam'],
    'Дастгирии дӯстона': ['Дружелюбная поддержка', 'Friendly support', 'Doʻstona yordam'],
    'Мутахассисони таҷрибанок': ['Опытные специалисты', 'Experienced specialists', 'Tajribali mutaxassislar'],
    'Саволҳои маъмул': ['Частые вопросы', 'FAQ', 'Koʻp beriladigan savollar'],
    'Фармоиши ман куҷост?': ['Где мой заказ?', 'Where is my order?', 'Buyurtmam qayerda?'],
    'Ба «Ҳисоби ман → Фармоишҳо» равед — ҳолати ҳар фармоиш он ҷо намоён аст.': ['Откройте «Мой аккаунт → Заказы» — там виден статус каждого заказа.', 'Go to “My account → Orders” — the status of every order is shown there.', '«Mening hisobim → Buyurtmalar» boʻlimiga oʻting — har bir buyurtma holati oʻsha yerda koʻrinadi.'],
    'Баргардонидан чӣ тавр мешавад?': ['Как оформить возврат?', 'How do returns work?', 'Qaytarish qanday amalga oshiriladi?'],
    'Дар давоми 14 рӯз телефонро бо қуттӣ ва ҳуҷҷатҳо баргардонед — пул пурра бармегардад.': ['Верните телефон с коробкой и документами в течение 14 дней — деньги вернутся полностью.', 'Return the phone with its box and documents within 14 days for a full refund.', '14 kun ichida telefonni quti va hujjatlari bilan qaytaring — pul toʻliq qaytariladi.'],
    'Кафолат чанд вақт аст?': ['Какой срок гарантии?', 'How long is the warranty?', 'Kafolat qancha muddat?'],
    'Ҳамаи телефонҳо кафолати расмии 12-моҳа доранд.': ['На все телефоны действует официальная гарантия 12 месяцев.', 'All phones come with an official 12-month warranty.', 'Barcha telefonlarga 12 oylik rasmiy kafolat beriladi.'],
    'Паём фиристода шуд. Ташаккур!': ['Сообщение отправлено. Спасибо!', 'Message sent. Thank you!', 'Xabar yuborildi. Rahmat!'],

    // ---------- Дар бораи мо ----------
    'Таърихи мо': ['Наша история', 'Our story', 'Bizning tariximiz'],
    'RealPhone дар соли 2020 дар Душанбе ҳамчун мағозаи хурди смартфонҳо оғоз ёфт. Имрӯз мо яке аз мағозаҳои онлайни боэътимоди телефонҳо дар Тоҷикистон ҳастем — бо моделҳои аслии Apple, Samsung, Xiaomi, Google ва дигар брендҳо.': ['RealPhone открылся в 2020 году в Душанбе как небольшой магазин смартфонов. Сегодня мы — один из самых надёжных онлайн-магазинов телефонов в Таджикистане, с оригинальными моделями Apple, Samsung, Xiaomi, Google и других брендов.', 'RealPhone started in 2020 in Dushanbe as a small smartphone shop. Today we are one of the most trusted online phone stores in Tajikistan, with original models from Apple, Samsung, Xiaomi, Google and other brands.', 'RealPhone 2020-yilda Dushanbeda kichik smartfon doʻkoni sifatida ish boshlagan. Bugun biz Tojikistondagi eng ishonchli onlayn telefon doʻkonlaridan birimiz — Apple, Samsung, Xiaomi, Google va boshqa brendlarning original modellari bilan.'],
    'Мақсади мо оддӣ аст: телефони аслӣ, нархи ҳалол, кафолати расмӣ ва расонидани зуд ба дари хонаи шумо.': ['Наша цель проста: оригинальный телефон, честная цена, официальная гарантия и быстрая доставка до вашей двери.', 'Our goal is simple: original phones, fair prices, an official warranty and fast delivery to your door.', 'Maqsadimiz oddiy: original telefon, halol narx, rasmiy kafolat va eshigingizgacha tez yetkazib berish.'],
    'Беш аз 10 000 харидори хушҳол': ['Более 10 000 довольных покупателей', 'Over 10,000 happy customers', '10 000 dan ortiq mamnun xaridor'],
    'Дастаи мо': ['Наша команда', 'Our team', 'Bizning jamoa'],
    '3 нафар': ['3 человека', '3 people', '3 kishi'],
    '«RealPhone тарзи хариди телефонро барои оилаи мо тағйир дод. Расонидан зуд, телефон аслӣ ва баргардонидан бе саволу ҷавоб.»': ['«RealPhone изменил то, как наша семья покупает телефоны. Быстрая доставка, оригинальный телефон и возврат без лишних вопросов.»', '“RealPhone changed the way our family buys phones. Fast delivery, original phones and returns with no questions asked.”', '«RealPhone oilamizning telefon xarid qilish usulini oʻzgartirdi. Tez yetkazib berish, original telefon va savolsiz qaytarish.»'],
    'Мадина Раҳимова': ['Мадина Рахимова', 'Madina Rahimova', 'Madina Rahimova'],
    'Харидори доимӣ': ['Постоянный покупатель', 'Regular customer', 'Doimiy xaridor'],
    'Харидорони фаъол': ['Активные покупатели', 'Active customers', 'Faol xaridorlar'],
    'Фурӯши моҳона': ['Продажи в месяц', 'Monthly sales', 'Oylik savdo'],
    'Мизоҷони хушҳол': ['Довольные клиенты', 'Happy clients', 'Mamnun mijozlar'],
    'Даромади солона': ['Годовой доход', 'Annual revenue', 'Yillik daromad'],
    'Фаррух Каримов': ['Фаррух Каримов', 'Farrukh Karimov', 'Farrux Karimov'],
    'Асосгузор ва роҳбар': ['Основатель и руководитель', 'Founder & CEO', 'Asoschi va rahbar'],
    'Нигора Саидова': ['Нигора Саидова', 'Nigora Saidova', 'Nigora Saidova'],
    'Директори амалиёт': ['Операционный директор', 'Operations director', 'Operatsion direktor'],
    'Бахтиёр Назаров': ['Бахтиёр Назаров', 'Bakhtiyor Nazarov', 'Baxtiyor Nazarov'],
    'Тарроҳи маҳсулот': ['Дизайнер продукта', 'Product designer', 'Mahsulot dizayneri'],
    'Барои ҳамаи фармоишҳо': ['Для всех заказов', 'On all orders', 'Barcha buyurtmalar uchun'],
    'Ҳамеша дар тамос': ['Всегда на связи', 'Always in touch', 'Doimo aloqada'],
    'М': ['М', 'M', 'M'], 'Ф': ['Ф', 'F', 'F'], 'Н': ['Н', 'N', 'N'], 'Б': ['Б', 'B', 'B'],

    // ---------- Хатогиҳои сервер ----------
    'Email нодуруст аст': ['Неверный email', 'Invalid email', 'Email notoʻgʻri'],
    'Email ё парол нодуруст аст': ['Неверный email или пароль', 'Wrong email or password', 'Email yoki parol notoʻgʻri'],
    'Ин email аллакай сабт шудааст': ['Этот email уже зарегистрирован', 'This email is already registered', 'Bu email allaqachon roʻyxatdan oʻtgan'],
    'Купон нодуруст аст': ['Неверный купон', 'Invalid coupon', 'Kupon notoʻgʻri'],
    'Лутфан ворид шавед': ['Пожалуйста, войдите', 'Please sign in', 'Iltimos, tizimga kiring'],
    'Маҳсулот ёфт нашуд': ['Товар не найден', 'Product not found', 'Mahsulot topilmadi'],
    'Ном, email ва парол лозиманд': ['Нужны имя, email и пароль', 'Name, email and password are required', 'Ism, email va parol kerak'],
    'Ном, email ва паём лозиманд': ['Нужны имя, email и сообщение', 'Name, email and message are required', 'Ism, email va xabar kerak'],
    'Парол бояд на камтар аз 6 аломат бошад': ['Пароль должен быть не короче 6 символов', 'Password must be at least 6 characters', 'Parol kamida 6 ta belgidan iborat boʻlishi kerak'],
    'Пароли нав кӯтоҳ аст': ['Новый пароль слишком короткий', 'The new password is too short', 'Yangi parol juda qisqa'],
    'Пароли ҷорӣ нодуруст аст': ['Неверный текущий пароль', 'Current password is incorrect', 'Joriy parol notoʻgʻri'],
    'Паём хеле дароз аст': ['Сообщение слишком длинное', 'The message is too long', 'Xabar juda uzun'],
    'Суроға ва телефон лозиманд': ['Нужны адрес и телефон', 'Address and phone are required', 'Manzil va telefon kerak'],
    'Телефон ва суроға лозиманд': ['Нужны телефон и адрес', 'Phone and address are required', 'Telefon va manzil kerak'],
    'Танҳо фармоиши навро бекор кардан мумкин': ['Отменить можно только новый заказ', 'Only new orders can be cancelled', 'Faqat yangi buyurtmani bekor qilish mumkin'],
    'Тарзи пардохти нодуруст': ['Неверный способ оплаты', 'Invalid payment method', 'Toʻlov usuli notoʻgʻri'],
    'Фармоиш ёфт нашуд': ['Заказ не найден', 'Order not found', 'Buyurtma topilmadi'],
    'Хатои сервер': ['Ошибка сервера', 'Server error', 'Server xatosi'],
    'Ёфт нашуд': ['Не найдено', 'Not found', 'Topilmadi'],
    'Ном лозим аст': ['Нужно имя', 'Name is required', 'Ism kerak'],
    'Дастрасӣ манъ аст': ['Доступ запрещён', 'Access denied', 'Kirish taqiqlangan'],
    // ---------- Тасдиқи рақами телефон ----------
    'Рақами телефон нодуруст аст. Намуна: +992 93 123 4567': ['Неверный номер телефона. Пример: +992 93 123 4567', 'Invalid phone number. Example: +992 93 123 4567', 'Telefon raqami notoʻgʻri. Namuna: +992 93 123 4567'],
    'Танҳо рақамҳои Тоҷикистон (+992) ва Россия / Қазоқистон (+7) қабул мешаванд': ['Принимаются только номера Таджикистана (+992) и России / Казахстана (+7)', 'Only Tajikistan (+992) and Russia / Kazakhstan (+7) numbers are accepted', 'Faqat Tojikiston (+992) va Rossiya / Qozogʻiston (+7) raqamlari qabul qilinadi'],
    'Пас аз +7 бояд 10 рақам бошад (ҳоло {n})': ['После +7 должно быть 10 цифр (сейчас {n})', 'There must be 10 digits after +7 (now {n})', '+7 dan keyin 10 ta raqam boʻlishi kerak (hozir {n})'],
    'Рақами +7 бо «{n}» сар намешавад — рақамро санҷед': ['Номер +7 не начинается с «{n}» — проверьте номер', 'A +7 number cannot start with “{n}” — please check it', '+7 raqami «{n}» bilan boshlanmaydi — raqamni tekshiring'],
    'Тоҷикистон +992': ['Таджикистан +992', 'Tajikistan +992', 'Tojikiston +992'],
    'Россия +7': ['Россия +7', 'Russia +7', 'Rossiya +7'],
    'Қазоқистон +7': ['Казахстан +7', 'Kazakhstan +7', 'Qozogʻiston +7'],
    'Рақами телефонро нависед': ['Введите номер телефона', 'Enter your phone number', 'Telefon raqamini kiriting'],
    'Пас аз +992 бояд 9 рақам бошад (ҳоло {n})': ['После +992 должно быть 9 цифр (сейчас {n})', 'There must be 9 digits after +992 (now {n})', '+992 dan keyin 9 ta raqam boʻlishi kerak (hozir {n})'],
    'Ин рақам қалбакӣ аст': ['Это ненастоящий номер', 'This is not a real number', 'Bu soxta raqam'],
    'Дар Тоҷикистон рамзи «{n}» нест — рақамро санҷед': ['В Таджикистане нет кода «{n}» — проверьте номер', 'There is no “{n}” code in Tajikistan — please check the number', 'Tojikistonda «{n}» kodi yoʻq — raqamni tekshiring'],
    'Рақам дуруст навишта шуд': ['Номер введён правильно', 'Number looks correct', 'Raqam toʻgʻri kiritildi'],
    'Аввал рақамро дар Telegram тасдиқ кунед': ['Сначала подтвердите номер в Telegram', 'Please verify your number in Telegram first', 'Avval raqamni Telegramda tasdiqlang'],
    'Рақами телефонро тавассути Telegram тасдиқ кунед': ['Подтвердите номер телефона через Telegram', 'Please verify your phone number via Telegram', 'Telefon raqamini Telegram orqali tasdiqlang'],
    'Рақам тасдиқ шудааст': ['Номер подтверждён', 'Number verified', 'Raqam tasdiqlangan'],
    'Рақам тасдиқ шуд!': ['Номер подтверждён!', 'Number verified!', 'Raqam tasdiqlandi!'],
    'Рақамро тасдиқ кунед': ['Подтвердите номер', 'Verify your number', 'Raqamni tasdiqlang'],
    'Ин моро аз фармоишҳои қалбакӣ муҳофизат мекунад. Telegram рақами шуморо худаш мефиристад — 10 сония.': ['Это защищает нас от фейковых заказов. Telegram сам отправит ваш номер — 10 секунд.', 'This protects us from fake orders. Telegram sends your number automatically — takes 10 seconds.', 'Bu bizni soxta buyurtmalardan himoya qiladi. Telegram raqamingizni oʻzi yuboradi — 10 soniya.'],
    'Тасдиқ дар Telegram': ['Подтвердить в Telegram', 'Verify in Telegram', 'Telegramda tasdiqlash'],
    'Дар Telegram тугмаи «📱 Фиристодани рақами ман»-ро пахш кунед ва ба ин саҳифа баргардед.': ['В Telegram нажмите кнопку «📱 Фиристодани рақами ман» и вернитесь на эту страницу.', 'In Telegram, tap the «📱 Фиристодани рақами ман» button, then come back to this page.', 'Telegramda «📱 Фиристодани рақами ман» tugmasini bosing va shu sahifaga qayting.'],
    'Рақами Telegram-и шумо гузошта шуд: {s}': ['Подставлен номер вашего Telegram: {s}', 'Your Telegram number was filled in: {s}', 'Telegram raqamingiz qoʻyildi: {s}'],
    'Тасдиқ тавассути Telegram ҳоло дастрас нест': ['Подтверждение через Telegram сейчас недоступно', 'Verification via Telegram is currently unavailable', 'Telegram orqali tasdiqlash hozircha mavjud emas'],
    'Telegram ҳоло ҷавоб намедиҳад — каме дертар кӯшиш кунед': ['Telegram сейчас не отвечает — попробуйте чуть позже', 'Telegram is not responding — please try again shortly', 'Telegram hozir javob bermayapti — birozdan soʻng urinib koʻring'],
    'Дар версияи демо Telegram дастрас нест': ['В демо-версии Telegram недоступен', 'Telegram is not available in the demo', 'Namoyish versiyasida Telegram mavjud emas'],
    '«{s}» дар анбор кам аст ({n} адад)': ['«{s}»: на складе осталось мало ({n} шт.)', 'Only {n} of “{s}” left in stock', '«{s}» omborda kam ({n} dona)'],
  };

  const col = { ru: 0, en: 1, uz: 2 }[lang];

  // Калидҳо бо {…} → ифодаи мунтазам
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const PATTERNS = Object.keys(D).filter((k) => /\{[a-z]\}/.test(k)).map((k) => {
    const names = [];
    const src = reEsc(k).replace(/\\\{([a-z])\\\}/g, (_, n) => { names.push(n); return n === 'n' ? '([\\d\\s.,−+%-]+?)' : '(.+?)'; });
    return { k, names, re: new RegExp('^' + src + '$') };
  });

  const norm = (s) => s.replace(/[ \t\r\n]+/g, ' ').trim();

  // Матни тоза → тарҷума ё null
  function lookup(text) {
    if (!text) return null;
    if (Object.prototype.hasOwnProperty.call(D, text)) return D[text][col];
    for (const p of PATTERNS) {
      const m = text.match(p.re);
      if (!m) continue;
      let out = D[p.k][col];
      p.names.forEach((n, i) => { const v = m[i + 1]; const tv = n === 'n' ? null : lookup(v); out = out.split('{' + n + '}').join(tv ?? v); });
      return out;
    }
    // Қисмҳо: «Каталог — RealPhone», «Харидори доимӣ · Душанбе»
    for (const sep of [' — ', ' · ']) {
      if (!text.includes(sep)) continue;
      let hit = false;
      const parts = text.split(sep).map((x) => { const r = lookup(x); if (r != null) hit = true; return r ?? x; });
      if (hit) return parts.join(sep);
    }
    return null;
  }

  function t(s) {
    if (lang === 'tg' || s == null) return s;
    const r = lookup(norm(String(s)));
    return r == null ? s : r;
  }

  // ---------- Тарҷумаи DOM ----------
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1 };

  function tText(node) {
    const raw = node.data;
    if (!/[А-Яа-яЁёҲҳҶҷӢӣӮӯҒғҚқ]/.test(raw)) return;
    const core = norm(raw);
    const r = lookup(core);
    if (r == null || r === core) return;
    const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    node.data = (lead ? ' ' : '') + r + (trail && r ? ' ' : '');
  }
  function tAttrs(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (!v || !/[А-Яа-яҲҳҶҷӢӣӮӯҒғҚқ]/.test(v)) continue;
      const r = lookup(norm(v));
      if (r != null && r !== v) el.setAttribute(a, r);
    }
  }
  function walk(root) {
    if (lang === 'tg' || !root) return;
    if (root.nodeType === 3) { if (!skipped(root.parentNode)) tText(root); return; }
    if (root.nodeType !== 1 || skipped(root)) return;
    tAttrs(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => n.nodeType === 1 && (SKIP[n.tagName] || n.hasAttribute('data-no-i18n')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    let n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) tText(n); else tAttrs(n); }
  }
  function skipped(el) {
    for (let e = el; e && e.nodeType === 1; e = e.parentNode) if (SKIP[e.tagName] || e.hasAttribute('data-no-i18n')) return true;
    return false;
  }

  if (lang !== 'tg') {
    new MutationObserver((list) => {
      for (const m of list) for (const n of m.addedNodes) walk(n);
    }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', () => walk(document.documentElement));
  }

  function setLang(code) {
    if (!LANGS.some((l) => l.code === code) || code === lang) return;
    try { localStorage.setItem('rp-lang', code); } catch {}
    location.reload();
  }

  window.I18N = { lang, LANGS, t, setLang };
})();
