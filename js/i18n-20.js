/* ============================================================================
   MasterChess — Enhanced 20-Language Pack (i18n-20.js)
   High-accuracy translations across 20 languages + RTL support for Arabic
   ============================================================================ */
(function init20Languages(){
  if(typeof SUPPORTED_LANGUAGES === 'undefined' || typeof PHRASE_DICT === 'undefined') return;

  const EXTRA_LANGUAGES = [
    { code: 'it', name: 'Italiano',         flag: '🇮🇹', native: 'Italiano' },
    { code: 'pt', name: 'Português',        flag: '🇵🇹', native: 'Português' },
    { code: 'ko', name: '한국어',            flag: '🇰🇷', native: '한국어' },
    { code: 'ar', name: 'العربية',          flag: '🇸🇦', native: 'العربية', rtl: true },
    { code: 'hi', name: 'हिन्दी',            flag: '🇮🇳', native: 'हिन्दी' },
    { code: 'nl', name: 'Nederlands',       flag: '🇳🇱', native: 'Nederlands' },
    { code: 'pl', name: 'Polski',           flag: '🇵🇱', native: 'Polski' },
    { code: 'sv', name: 'Svenska',          flag: '🇸🇪', native: 'Svenska' },
    { code: 'uk', name: 'Українська',       flag: '🇺🇦', native: 'Українська' },
    { code: 'el', name: 'Ελληνικά',         flag: '🇬🇷', native: 'Ελληνικά' },
    { code: 'vi', name: 'Tiếng Việt',       flag: '🇻🇳', native: 'Tiếng Việt' },
    { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩', native: 'Bahasa Indonesia' }
  ];

  EXTRA_LANGUAGES.forEach(lang => {
    if(!SUPPORTED_LANGUAGES.some(l => l.code === lang.code)){
      SUPPORTED_LANGUAGES.push(lang);
    }
  });

  // Also add new MasterChess UI keys to English & Turkish first
  const NEW_EN_KEYS = {
    "Continue with Google": "Continue with Google",
    "Sign Up with Google": "Sign Up with Google",
    "Daily Challenge": "Daily Challenge",
    "Vision Trainer": "Vision Trainer",
    "Opening Explorer": "Opening Explorer",
    "OTB Chess Clock": "OTB Chess Clock",
    "Liquid Glass Studio": "Liquid Glass Studio",
    "🏆 Leaderboard": "🏆 Leaderboard",
    "Resign": "Resign",
    "Draw": "Draw",
    "Flip": "Flip",
    "Undo": "Undo",
    "New Game": "New Game",
    "← Back to Menu": "← Back to Menu"
  };

  if(PHRASE_DICT.en) Object.assign(PHRASE_DICT.en, NEW_EN_KEYS);
  if(PHRASE_DICT.tr) Object.assign(PHRASE_DICT.tr, {
    "Continue with Google": "Google ile Devam Et",
    "Sign Up with Google": "Google ile Kayıt Ol",
    "Daily Challenge": "Günlük Bulmaca",
    "Vision Trainer": "Koordinat Eğitimi",
    "Opening Explorer": "Açılış Kaşifi",
    "OTB Chess Clock": "Masa Satranç Saati",
    "Liquid Glass Studio": "Liquid Glass Stüdyosu",
    "🏆 Leaderboard": "🏆 Liderlik Tablosu",
    "Resign": "Teslim Ol",
    "Draw": "Berabere",
    "Flip": "Tahtayı Çevir",
    "Undo": "Geri Al",
    "New Game": "Yeni Oyun",
    "← Back to Menu": "← Menüye Dön"
  });

  const EXTRA_DICTS = {
    it: {
      "Giriş Yap": "Accedi", "Kayıt Ol": "Registrati", "Hesap Oluştur": "Crea Account",
      "Continue with Google": "Continua con Google", "Sign Up with Google": "Registrati con Google",
      "⚙️ Ayarlar": "⚙️ Impostazioni", "🎨 Tema": "🎨 Tema", "Çıkış": "Esci",
      "Galibiyet": "Vittorie", "Beraberlik": "Pareggi", "Yenilgi": "Sconfitte",
      "Dereceli Mod": "Modalità Classificata", "Eğlence Modları": "Modalità Divertenti",
      "Botla Oyna": "Gioca vs Bot", "Online Oyna": "Gioca Online", "Turnuva Modu": "Modalità Torneo",
      "Satranç Dünyası": "Mondo degli Scacchi", "Son Maçı İncele": "Rivedi Ultima Partita",
      "Profil & İstatistik": "Profilo e Statistiche", "Ayarlar & Erişilebilirlik": "Impostazioni e Accessibilità",
      "Daily Challenge": "Sfida Giornaliera", "Vision Trainer": "Allenamento Visione",
      "Opening Explorer": "Esplora Aperture", "OTB Chess Clock": "Orologio da Scacchi",
      "Liquid Glass Studio": "Studio Liquid Glass", "🏆 Leaderboard": "🏆 Classifica",
      "← Menüye Dön": "← Torna al Menu", "← Back to Menu": "← Torna al Menu",
      "Resign": "Abbandona", "Draw": "Patta", "Flip": "Ruota", "Undo": "Annulla", "New Game": "Nuova Partita",
      "🔍 Maç Ara": "🔍 Cerca Partita", "Oda Kur": "Crea Stanza", "Koda Katıl": "Unisciti con Codice"
    },
    pt: {
      "Giriş Yap": "Entrar", "Kayıt Ol": "Registrar", "Hesap Oluştur": "Criar Conta",
      "Continue with Google": "Continuar com o Google", "Sign Up with Google": "Cadastrar com o Google",
      "⚙️ Ayarlar": "⚙️ Configurações", "🎨 Tema": "🎨 Tema", "Çıkış": "Sair",
      "Galibiyet": "Vitórias", "Beraberlik": "Empates", "Yenilgi": "Derrotas",
      "Dereceli Mod": "Modo Ranqueado", "Eğlence Modları": "Modos Divertidos",
      "Botla Oyna": "Jogar vs Bot", "Online Oyna": "Jogar Online", "Turnuva Modu": "Modo Torneio",
      "Satranç Dünyası": "Mundo do Xadrez", "Son Maçı İncele": "Revisar Última Partida",
      "Profil & İstatistik": "Perfil e Estatísticas", "Ayarlar & Erişilebilirlik": "Configurações e Acessibilidade",
      "Daily Challenge": "Desafio Diário", "Vision Trainer": "Treino de Visão",
      "Opening Explorer": "Explorador de Aberturas", "OTB Chess Clock": "Relógio de Xadrez",
      "Liquid Glass Studio": "Estúdio Liquid Glass", "🏆 Leaderboard": "🏆 Classificação",
      "← Menüye Dön": "← Voltar ao Menu", "← Back to Menu": "← Voltar ao Menu",
      "Resign": "Desistir", "Draw": "Empate", "Flip": "Virar", "Undo": "Desfazer", "New Game": "Novo Jogo",
      "🔍 Maç Ara": "🔍 Procurar Partida", "Oda Kur": "Criar Sala", "Koda Katıl": "Entrar com Código"
    },
    ko: {
      "Giriş Yap": "로그인", "Kayıt Ol": "회원가입", "Hesap Oluştur": "계정 만들기",
      "Continue with Google": "Google로 계속하기", "Sign Up with Google": "Google로 가입하기",
      "⚙️ Ayarlar": "⚙️ 설정", "🎨 Tema": "🎨 테마", "Çıkış": "로그아웃",
      "Galibiyet": "승리", "Beraberlik": "무승부", "Yenilgi": "패배",
      "Dereceli Mod": "랭크 모드", "Eğlence Modları": "재미 모드",
      "Botla Oyna": "봇과 대국", "Online Oyna": "온라인 대국", "Turnuva Modu": "토너먼트 모드",
      "Satranç Dünyası": "체스 월드", "Son Maçı İncele": "최근 경기 분석",
      "Profil & İstatistik": "프로필 및 통계", "Ayarlar & Erişilebilirlik": "설정 및 접근성",
      "Daily Challenge": "일일 퍼즐", "Vision Trainer": "좌표 훈련",
      "Opening Explorer": "오프닝 탐색기", "OTB Chess Clock": "체스 시계",
      "Liquid Glass Studio": "리퀴드 글래스 스튜디오", "🏆 Leaderboard": "🏆 리더보드",
      "← Menüye Dön": "← 메뉴로 돌아가기", "← Back to Menu": "← 메뉴로 돌아가기",
      "Resign": "기권", "Draw": "무승부", "Flip": "보드 뒤집기", "Undo": "무르기", "New Game": "새 게임",
      "🔍 Maç Ara": "🔍 매치 찾기", "Oda Kur": "방 만들기", "Koda Katıl": "코드로 참가"
    },
    ar: {
      "Giriş Yap": "تسجيل الدخول", "Kayıt Ol": "إنشاء حساب", "Hesap Oluştur": "إنشاء حساب جديد",
      "Continue with Google": "المتابعة باستخدام Google", "Sign Up with Google": "التسجيل باستخدام Google",
      "⚙️ Ayarlar": "⚙️ الإعدادات", "🎨 Tema": "🎨 المظهر", "Çıkış": "تسجيل الخروج",
      "Galibiyet": "فوز", "Beraberlik": "تعادل", "Yenilgi": "خسارة",
      "Dereceli Mod": "الوضع المصنف", "Eğlence Modları": "أوضاع ممتعة",
      "Botla Oyna": "العب ضد البوت", "Online Oyna": "العب أونلاين", "Turnuva Modu": "وضع البطولة",
      "Satranç Dünyası": "عالم الشطرنج", "Son Maçı İncele": "مراجعة آخر مباراة",
      "Profil & İstatistik": "الملف والإحصائيات", "Ayarlar & Erişilebilirlik": "الإعدادات وإمكانية الوصول",
      "Daily Challenge": "تحدي اليوم", "Vision Trainer": "مدرب الإحداثيات",
      "Opening Explorer": "مستكشف الافتتاحيات", "OTB Chess Clock": "ساعة الشطرنج",
      "Liquid Glass Studio": "استوديو الزجاج السائل", "🏆 Leaderboard": "🏆 لوحة الصدارة",
      "← Menüye Dön": "← العودة للقائمة", "← Back to Menu": "← العودة للقائمة",
      "Resign": "استسلام", "Draw": "تعادل", "Flip": "اقلب الرقعة", "Undo": "تراجع", "New Game": "لعبة جديدة",
      "🔍 Maç Ara": "🔍 ابحث عن مباراة", "Oda Kur": "إنشاء غرفة", "Koda Katıl": "انضم برمز"
    },
    hi: {
      "Giriş Yap": "साइन इन करें", "Kayıt Ol": "रजिस्टर करें", "Hesap Oluştur": "खाता बनाएं",
      "Continue with Google": "Google से जारी रखें", "Sign Up with Google": "Google से साइन अप करें",
      "⚙️ Ayarlar": "⚙️ सेटिंग्स", "🎨 Tema": "🎨 थीम", "Çıkış": "लॉग आउट",
      "Galibiyet": "जीत", "Beraberlik": "ड्रॉ", "Yenilgi": "हार",
      "Dereceli Mod": "रैंक्ड मोड", "Eğlence Modları": "मजेदार मोड",
      "Botla Oyna": "बॉट के साथ खेलें", "Online Oyna": "ऑनलाइन खेलें", "Turnuva Modu": "टूर्नामेंट मोड",
      "Satranç Dünyası": "शतरंज की दुनिया", "Son Maçı İncele": "अंतिम मैच की समीक्षा",
      "Daily Challenge": "दैनिक चुनौती", "Vision Trainer": "विज़न ट्रेनर",
      "Opening Explorer": "ओपनिंग एक्सप्लोरर", "OTB Chess Clock": "शतरंज घड़ी",
      "Liquid Glass Studio": "लिक्विड ग्लास स्टूडियो", "🏆 Leaderboard": "🏆 लीडरबोर्ड",
      "← Menüye Dön": "← मेनू पर वापस", "← Back to Menu": "← मेनू पर वापस",
      "Resign": "हार मानें", "Draw": "ड्रॉ", "Flip": "पलटें", "Undo": "वापस लें", "New Game": "नया खेल"
    },
    nl: {
      "Giriş Yap": "Inloggen", "Kayıt Ol": "Registreren", "Hesap Oluştur": "Account aanmaken",
      "Continue with Google": "Doorgaan met Google", "Sign Up with Google": "Aanmelden met Google",
      "⚙️ Ayarlar": "⚙️ Instellingen", "🎨 Tema": "🎨 Thema", "Çıkış": "Uitloggen",
      "Galibiyet": "Winst", "Beraberlik": "Remise", "Yenilgi": "Verlies",
      "Dereceli Mod": "Gerangschikt", "Eğlence Modları": "Pleziermodi",
      "Botla Oyna": "Speel tegen Bot", "Online Oyna": "Online Spelen", "Turnuva Modu": "Toernooimodus",
      "Daily Challenge": "Dagelijkse Uitdaging", "Vision Trainer": "Coördinatentrainer",
      "Opening Explorer": "Openingenverkenner", "OTB Chess Clock": "Schaakklok",
      "Liquid Glass Studio": "Liquid Glass Studio", "🏆 Leaderboard": "🏆 Ranglijst",
      "← Menüye Dön": "← Terug naar Menu", "← Back to Menu": "← Terug naar Menu",
      "Resign": "Opgeven", "Draw": "Remise", "Flip": "Draaien", "Undo": "Ongedaan maken", "New Game": "Nieuw Spel"
    },
    pl: {
      "Giriş Yap": "Zaloguj się", "Kayıt Ol": "Zarejestruj się", "Hesap Oluştur": "Utwórz konto",
      "Continue with Google": "Kontynuuj z Google", "Sign Up with Google": "Zarejestruj się z Google",
      "⚙️ Ayarlar": "⚙️ Ustawienia", "🎨 Tema": "🎨 Motyw", "Çıkış": "Wyloguj",
      "Galibiyet": "Wygrane", "Beraberlik": "Remisy", "Yenilgi": "Przegrane",
      "Dereceli Mod": "Tryb Rankingowy", "Eğlence Modları": "Tryby Zabawowe",
      "Botla Oyna": "Graj z Botem", "Online Oyna": "Graj Online", "Turnuva Modu": "Tryb Turniejowy",
      "Daily Challenge": "Codzienne Wyzwanie", "Vision Trainer": "Trener Współrzędnych",
      "Opening Explorer": "Eksplorator Debiutów", "OTB Chess Clock": "Zegar Szachowy",
      "Liquid Glass Studio": "Studio Liquid Glass", "🏆 Leaderboard": "🏆 Ranking",
      "← Menüye Dön": "← Powrót do Menu", "← Back to Menu": "← Powrót do Menu",
      "Resign": "Poddaj się", "Draw": "Remis", "Flip": "Obróć", "Undo": "Cofnij", "New Game": "Nowa Gra"
    },
    sv: {
      "Giriş Yap": "Logga in", "Kayıt Ol": "Registrera", "Hesap Oluştur": "Skapa konto",
      "Continue with Google": "Fortsätt med Google", "Sign Up with Google": "Registrera med Google",
      "⚙️ Ayarlar": "⚙️ Inställningar", "🎨 Tema": "🎨 Tema", "Çıkış": "Logga ut",
      "Galibiyet": "Vinster", "Beraberlik": "Remi", "Yenilgi": "Förluster",
      "Dereceli Mod": "Rankat Läge", "Eğlence Modları": "Roliga Lägen",
      "Botla Oyna": "Spela mot Bot", "Online Oyna": "Spela Online", "Turnuva Modu": "Turneringsläge",
      "Daily Challenge": "Daglig Utmaning", "Vision Trainer": "Koordinattränare",
      "Opening Explorer": "Öppningsutforskare", "OTB Chess Clock": "Schackklocka",
      "Liquid Glass Studio": "Liquid Glass Studio", "🏆 Leaderboard": "🏆 Topplista",
      "← Menüye Dön": "← Tillbaka till Menyn", "← Back to Menu": "← Tillbaka till Menyn",
      "Resign": "Ge upp", "Draw": "Remi", "Flip": "Vänd", "Undo": "Ångra", "New Game": "Nytt Spel"
    },
    uk: {
      "Giriş Yap": "Увійти", "Kayıt Ol": "Реєстрація", "Hesap Oluştur": "Створити акаунт",
      "Continue with Google": "Продовжити з Google", "Sign Up with Google": "Реєстрація через Google",
      "⚙️ Ayarlar": "⚙️ Налаштування", "🎨 Tema": "🎨 Тема", "Çıkış": "Вийти",
      "Galibiyet": "Перемоги", "Beraberlik": "Нічиї", "Yenilgi": "Поразки",
      "Dereceli Mod": "Рейтинговий режим", "Eğlence Modları": "Розважальні режими",
      "Botla Oyna": "Грати з ботом", "Online Oyna": "Грати онлайн", "Turnuva Modu": "Турнірний режим",
      "Daily Challenge": "Щоденний виклик", "Vision Trainer": "Тренер координат",
      "Opening Explorer": "Дослідник дебютів", "OTB Chess Clock": "Шаховий годинник",
      "Liquid Glass Studio": "Студія Liquid Glass", "🏆 Leaderboard": "🏆 Таблиця лідерів",
      "← Menüye Dön": "← Назад до меню", "← Back to Menu": "← Назад до меню",
      "Resign": "Здатися", "Draw": "Нічия", "Flip": "Перевернути", "Undo": "Скасувати", "New Game": "Нова гра"
    },
    el: {
      "Giriş Yap": "Σύνδεση", "Kayıt Ol": "Εγγραφή", "Hesap Oluştur": "Δημιουργία λογαριασμού",
      "Continue with Google": "Συνέχεια με Google", "Sign Up with Google": "Εγγραφή με Google",
      "⚙️ Ayarlar": "⚙️ Ρυθμίσεις", "🎨 Tema": "🎨 Θέμα", "Çıkış": "Αποσύνδεση",
      "Galibiyet": "Νίκες", "Beraberlik": "Ισοπαλίες", "Yenilgi": "Ήττες",
      "Dereceli Mod": "Λειτουργία Κατάταξης", "Eğlence Modları": "Διασκεδαστικές Λειτουργίες",
      "Botla Oyna": "Παίξτε με Bot", "Online Oyna": "Παίξτε Online", "Turnuva Modu": "Λειτουργία Τουρνουά",
      "Daily Challenge": "Ημερήσια Πρόκληση", "Vision Trainer": "Εκπαίδευση Συντεταγμένων",
      "Opening Explorer": "Εξερευνητής Ανοιγμάτων", "OTB Chess Clock": "Ρολόι Σκακιού",
      "Liquid Glass Studio": "Στούντιο Liquid Glass", "🏆 Leaderboard": "🏆 Κατάταξη",
      "← Menüye Dön": "← Επιστροφή στο Μενού", "← Back to Menu": "← Επιστροφή στο Μενού",
      "Resign": "Παραίτηση", "Draw": "Ισοπαλία", "Flip": "Περιστροφή", "Undo": "Αναίρεση", "New Game": "Νέο Παιχνίδι"
    },
    vi: {
      "Giriş Yap": "Đăng nhập", "Kayıt Ol": "Đăng ký", "Hesap Oluştur": "Tạo tài khoản",
      "Continue with Google": "Tiếp tục với Google", "Sign Up with Google": "Đăng ký với Google",
      "⚙️ Ayarlar": "⚙️ Cài đặt", "🎨 Tema": "🎨 Giao diện", "Çıkış": "Đăng xuất",
      "Galibiyet": "Thắng", "Beraberlik": "Hòa", "Yenilgi": "Thua",
      "Dereceli Mod": "Chế độ Xếp hạng", "Eğlence Modları": "Chế độ Giải trí",
      "Botla Oyna": "Chơi với Máy", "Online Oyna": "Chơi Trực tuyến", "Turnuva Modu": "Chế độ Giải đấu",
      "Daily Challenge": "Thử thách Hằng ngày", "Vision Trainer": "Luyện Tọa độ",
      "Opening Explorer": "Khám phá Khai cuộc", "OTB Chess Clock": "Đồng hồ Cờ vua",
      "Liquid Glass Studio": "Studio Liquid Glass", "🏆 Leaderboard": "🏆 Bảng Xếp hạng",
      "← Menüye Dön": "← Quay lại Menu", "← Back to Menu": "← Quay lại Menu",
      "Resign": "Đầu hàng", "Draw": "Cầu hòa", "Flip": "Xoay bàn cờ", "Undo": "Đi lại", "New Game": "Ván mới"
    },
    id: {
      "Giriş Yap": "Masuk", "Kayıt Ol": "Daftar", "Hesap Oluştur": "Buat Akun",
      "Continue with Google": "Lanjutkan dengan Google", "Sign Up with Google": "Daftar dengan Google",
      "⚙️ Ayarlar": "⚙️ Pengaturan", "🎨 Tema": "🎨 Tema", "Çıkış": "Keluar",
      "Galibiyet": "Menang", "Beraberlik": "Seri", "Yenilgi": "Kalah",
      "Dereceli Mod": "Mode Peringkat", "Eğlence Modları": "Mode Seru",
      "Botla Oyna": "Main vs Bot", "Online Oyna": "Main Online", "Turnuva Modu": "Mode Turnamen",
      "Daily Challenge": "Tantangan Harian", "Vision Trainer": "Latihan Koordinat",
      "Opening Explorer": "Penjelajah Pembukaan", "OTB Chess Clock": "Jam Catur Digital",
      "Liquid Glass Studio": "Studio Liquid Glass", "🏆 Leaderboard": "🏆 Papan Peringkat",
      "← Menüye Dön": "← Kembali ke Menu", "← Back to Menu": "← Kembali ke Menu",
      "Resign": "Menyerah", "Draw": "Remis", "Flip": "Putar Papan", "Undo": "Batalkan", "New Game": "Permainan Baru"
    }
  };

  Object.keys(EXTRA_DICTS).forEach(code => {
    PHRASE_DICT[code] = Object.assign({}, PHRASE_DICT.en || {}, EXTRA_DICTS[code]);
  });

  if(typeof REVERSE_PHRASE_MAP !== 'undefined'){
    Object.keys(NEW_EN_KEYS).forEach(k => REVERSE_PHRASE_MAP.set(k.trim(), k));
    Object.keys(EXTRA_DICTS).forEach(code => {
      const dict = EXTRA_DICTS[code];
      Object.keys(dict).forEach(trKey => {
        const val = dict[trKey];
        if(val) REVERSE_PHRASE_MAP.set(val.trim(), trKey);
      });
    });
  }

  if(typeof window.setLanguage === 'function'){
    const origSetLang = window.setLanguage;
    window.setLanguage = function(langCode){
      origSetLang(langCode);
      const langObj = SUPPORTED_LANGUAGES.find(l => l.code === langCode);
      document.documentElement.dir = (langObj && langObj.rtl) ? 'rtl' : 'ltr';
      document.documentElement.lang = langCode || 'en';
    };
  }
})();
