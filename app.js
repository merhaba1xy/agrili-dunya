// Ağrılı Dünya Web Sitesi - JavaScript Etkileşimleri

document.addEventListener('DOMContentLoaded', function() {

  // AdSense yayıncı ayarları.
  // AdSense'te "Reklamlar > Reklam birimi oluştur > Görüntülü reklam" yapınca verilen
  // 10 haneli data-ad-slot numarasını ilgili anahtarın karşısına yazın.
  // Boş bırakılan slotlar sitede gizli kalır; doldurulan slotlar otomatik görünür.
  var ADSENSE_CONFIG = {
    client: 'ca-pub-2577478671380595',
    slots: {
      'top': '',
      'mid-1': '',
      'mid-2': '',
      'mid-3': '',
      'mid-4': '',
      '1': '',
      '2': '',
      '3': '',
      '4': '',
      'bottom': '',
      'detail': ''
    }
  };

  // Bir reklam alanını gerçek AdSense birimiyle doldurur; slot numarası boşsa dokunmaz.
  function fillAdsenseSlot(slotEl, slotId) {
    if (!slotEl) return false;
    var adSlot = ADSENSE_CONFIG.slots[slotId];
    if (!adSlot) return false;
    if (slotEl.getAttribute('data-ad-filled') === '1') return true;
    var content = slotEl.querySelector('.ad-content');
    if (!content) return false;
    content.innerHTML = '';
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', ADSENSE_CONFIG.client);
    ins.setAttribute('data-ad-slot', adSlot);
    ins.setAttribute('data-ad-format', 'auto');
    ins.setAttribute('data-full-width-responsive', 'true');
    content.appendChild(ins);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    slotEl.setAttribute('data-ad-filled', '1');
    slotEl.classList.add('show-ad');
    return true;
  }

  // Sayfadaki tüm sabit reklam alanlarını doldur.
  function fillAllAdsenseSlots() {
    document.querySelectorAll('.ad-space.ad-slot[data-ad-slot]').forEach(function(el) {
      fillAdsenseSlot(el, el.getAttribute('data-ad-slot'));
    });
  }
  fillAllAdsenseSlots();

  // Mobil menü
  const navbar = document.querySelector('.navbar');
  let menuOpen = false;

  // Arama işlevselliği - canlı filtreleme + öneri listesi
  const searchBox = document.querySelector('.search-box');
  const searchBtn = document.querySelector('.search-box button');
  const searchInput = document.querySelector('.search-box input');
  const diseaseCards = Array.from(document.querySelectorAll('.disease-card'));

  function solutionNameOnly(item) {
    let t = cleanStep(String(item || '')).trim();
    if (!t) return '';
    const nt = normalizeText(t).replace(/\s+/g,' ');
    if (/^hastal[iı]ktan\s+ka[cç][iı]nma\b/.test(nt)) return 'Hastalıktan kaçınma';
    if (/^egzersiz plan[ıi]\b/.test(nt)) return 'Egzersiz planı';
    const colon = t.indexOf(':');
    if (colon > 0 && colon <= 42) {
      const name = t.slice(0, colon).trim();
      const rest = t.slice(colon + 1).trim();
      if (rest.length > 45 && !/\d+\s*(dk|dakika|sn|saat|gün|hafta|kez|set|tekrar|mg|ml|gr|cm)\b/i.test(name)) return name;
    }
    if (t.length > 72) {
      const cut = t.search(/[.(;]| - /);
      if (cut > 12 && cut <= 60) return t.slice(0, cut).trim();
    }
    return t;
  }

  function toNameOnlySolutionText(raw, label) {
    let text = String(raw || '').trim();
    text = text.replace(/^(Doğal|İlaçlı)\s*:\s*/i, '').trim();
    if (!text || text === 'Yok') return label + ': Yok';
    let items = splitList(text);
    items = items.flatMap(it => {
      const m = it.match(/^([\s\S]*?)[,;]\s*(egzersiz planı\s*\([\s\S]*)$/i);
      return m ? [m[1].trim(), m[2].trim()] : [it];
    }).filter(Boolean);
    const names = items.map(solutionNameOnly).filter(Boolean);
    const seen = new Set();
    const uniq = [];
    names.forEach(n => { const k = normalizeText(n); if (!seen.has(k)) { seen.add(k); uniq.push(n); } });
    return (label ? label + ': ' : '') + (uniq.join(', ') || 'Yok');
  }

  // Kartlarda sadece çözüm isimlerini göster; tam açıklama detayda açılsın.
  diseaseCards.forEach(card => {
    const nat = card.querySelector('.natural');
    const med = card.querySelector('.medical');
    if (nat) {
      const full = nat.textContent || '';
      card.dataset.naturalFull = full;
      nat.textContent = toNameOnlySolutionText(full, 'Doğal');
      nat.classList.add('names-only');
    }
    if (med) {
      const full = med.textContent || '';
      card.dataset.medicalFull = full;
      med.textContent = toNameOnlySolutionText(full, 'İlaçlı');
      med.classList.add('names-only');
    }
    if (!card.querySelector('.card-detail-cta')) {
      const cta = document.createElement('div');
      cta.className = 'card-detail-cta';
      cta.innerHTML = '<span>Detaylı anlatım için tıklayın</span>';
      const sol = card.querySelector('.solutions');
      if (sol) sol.appendChild(cta); else card.appendChild(cta);
    }
    card.setAttribute('role','button');
    card.setAttribute('tabindex','0');
    card.setAttribute('aria-label', (card.querySelector('h3')?.textContent || 'Hastalık') + ' detayını aç');
  });

  // Türkçe duyarsız eşleştirme için metni normalize et
  function normalizeText(str) {
    if (!str) return '';
    const trMap = { 'İ':'i', 'I':'i', 'ı':'i', 'Ş':'s', 'ş':'s', 'Ğ':'g', 'ğ':'g', 'Ü':'u', 'ü':'u', 'Ö':'o', 'ö':'o', 'Ç':'c', 'ç':'c' };
    let s = String(str).replace(/[İIıŞşĞğÜüÖöÇç]/g, ch => trMap[ch] || ch);
    s = s.toLocaleLowerCase('tr-TR');
    // birleştirici işaretleri temizle (aksan sadeleştirme)
    s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s;
  }

  // Öneri kutusunu hazırla
  let suggestionsBox = null;
  if (searchBox) {
    searchBox.style.position = 'relative';
    suggestionsBox = document.createElement('ul');
    suggestionsBox.className = 'search-suggestions';
    suggestionsBox.setAttribute('role', 'listbox');
    suggestionsBox.style.display = 'none';
    searchBox.appendChild(suggestionsBox);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function hideSuggestions() {
    if (suggestionsBox) { suggestionsBox.style.display = 'none'; suggestionsBox.innerHTML = ''; }
  }

  function runSearch(query) {
    const q = normalizeText(query.trim());
    const titleMatches = [];
    let visibleCount = 0;

    // arama sırasında başlıkları ve alakasız bölümleri gizle; sadece sonuç kalır
    document.body.classList.toggle('is-searching', q !== '');

    diseaseCards.forEach(card => {
      const title = card.querySelector('h3') ? card.querySelector('h3').textContent : '';
      const haystack = normalizeText(card.textContent);
      const matches = q === '' || haystack.indexOf(q) !== -1;
      card.style.display = matches ? '' : 'none';
      if (matches) {
        visibleCount++;
        if (q !== '' && normalizeText(title).indexOf(q) !== -1) {
          titleMatches.push(title);
        }
      }
    });

    // boş bölümleri gizle (arama sonucu kartı olmayanlar)
    document.querySelectorAll('.section').forEach(sec => {
      if (q === '') { sec.style.display = ''; return; }
      const hasVisibleCard = Array.from(sec.querySelectorAll('.disease-card')).some(c => c.style.display !== 'none');
      sec.style.display = hasVisibleCard ? '' : 'none';
    });

    // Önerileri oluştur
    if (!suggestionsBox) return;
    if (q === '') { document.body.classList.remove('is-searching'); hideSuggestions(); return; }

    // Başlıkta eşleşenleri önceliklendir, sonra içerikte eşleşenleri ekle
    let suggestions = titleMatches.slice();
    if (suggestions.length < 8) {
      diseaseCards.forEach(card => {
        if (suggestions.length >= 8) return;
        const title = card.querySelector('h3') ? card.querySelector('h3').textContent : '';
        const haystack = normalizeText(card.textContent);
        if (card.style.display !== 'none' && haystack.indexOf(q) !== -1 && suggestions.indexOf(title) === -1) {
          suggestions.push(title);
        }
      });
    }
    suggestions = suggestions.slice(0, 8);

    let html = '';
    if (suggestions.length === 0) {
      html = '<li class="search-suggestion-empty" role="option">Sonuç bulunamadı</li>';
    } else {
      html = suggestions.map(title => {
        return '<li class="search-suggestion" role="option" data-title="' + escapeHtml(title) + '">' + escapeHtml(title) + '</li>';
      }).join('');
    }
    suggestionsBox.innerHTML = html;
    suggestionsBox.style.display = 'block';
  }

  if (searchInput) {
    searchInput.addEventListener('input', function() { runSearch(searchInput.value); });
    searchInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        runSearch(searchInput.value);
        const hasta = document.querySelector('#hasta');
        if (hasta) hasta.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (e.key === 'Escape') {
        hideSuggestions();
      }
    });
    // dışarı tıklayınca önerileri kapat
    document.addEventListener('click', function(e) {
      if (searchBox && !searchBox.contains(e.target)) hideSuggestions();
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', function() {
      if (searchInput) {
        searchInput.focus();
        runSearch(searchInput.value);
        const hasta = document.querySelector('#hasta');
        if (hasta && searchInput.value.trim() !== '') hasta.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // Öneri tıklaması - ilgili karta git ve filtreyi uygula
  if (suggestionsBox) {
    suggestionsBox.addEventListener('click', function(e) {
      const item = e.target.closest('.search-suggestion');
      if (!item) return;
      const title = item.getAttribute('data-title') || item.textContent;
      if (searchInput) searchInput.value = title;
      runSearch(title);
      // eşleşen kartı bul ve kaydır
      const targetCard = diseaseCards.find(card => {
        const t = card.querySelector('h3') ? card.querySelector('h3').textContent : '';
        return normalizeText(t) === normalizeText(title);
      });
      hideSuggestions();
      if (targetCard) {
        targetCard.style.display = '';
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // Bağlantılar için yumuşak kaydırma
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Soluktan beliriş animasyonları için Intersection Observer
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);

  // Tüm bölüm ve kartları gözlemle - yüklenirken belirir
  document.querySelectorAll('section, .disease-card, .feature-card, .solution-card, .cause-card').forEach(el => {
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    // Tek seferlik gözlem - belirdikten sonra kaldır
    const observerOnce = new IntersectionObserver(function(entries) {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observerOnce.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    observerOnce.observe(el);
  });

  // ===================== Ayrıntılı Açıklama Sözlüğü (Glossary) =====================
  // Yazılan bilgilerde geçen terimlerin Türkçe açıklamaları. Örn: "Ayna terapisi: ağrılı bölgeyi aynada yansıyan sağlam taraf gibi görerek beynin ağrı algısını azaltma."
  const GLOSSARY = [
    // Doğal çözümler
    ['Ayna terapisi', 'Ayna terapisi, ampute veya tek tarafı hareket kısıtlı kişinin sağlam (diğer) tarafını bir aynanın önüne koyup aynaya bakarak o tarafın da hareket ettiği izlenimini yaratması ve hareket ettirmesidir. Bu, beynin "fantom" veya kısıtlı tarafa gönderdiği ağrılı/yanlış sinyalleri düzelterek ağrıyı azaltabilir; kronik ağrı ve CRPS tedavisinde kullanılır.'],
    ['Kademeli motor imgeleme', 'Kademeli motor imgeleme, ağrılı tarafı önce sadece hayal etmekten (imgeleme), sonra hareket ettirmekten korkmadan kademeli olarak gerçekten hareket ettirmeye kadar ilerleyen bir rehabilitasyon tekniğidir. Sinir sistemini yeniden eğiterek ağrıyı ve korkuyu azaltır.'],
    ['Farkındalık', 'Farkındalık (mindfulness), anlık düşüncelere, duygulara ve beden hislerine yargısız ve kabul edici biçimde dikkat etmektir. Stres ve kronik ağrının algısını azaltabilir.'],
    ['Meditasyon', 'Meditasyon, zihni sakinleştiren, nefes veya bir odak noktasına dikkat etmeyi içeren düzenli bir uygulamadır. Stresi azaltıp ağrı algısını iyileştirebilir.'],
    ['Isı uygulaması', 'Isı uygulaması, kaslara ve eklemlere sıcaklık vererek kasları gevşetir, kan dolaşımını artırır ve ağrıyı hafifletir.'],
    ['Buz uygulaması', 'Buz uygulaması (soğuk kompres), enflamasyonu, şişliği ve ağrıyı azaltmak için bölgeye uygulanan soğutmadır; akut sorunlarda kullanılır.'],
    ['Kompres', 'Kompres, vücudun bir bölümüne uygulanan ıslak/sıcak veya soğuk bez/kumaş uygulamasıdır; ağrı ve enflamasyonu hafifletmeye yardımcı olur.'],
    ['Germe', 'Germe, kasılmayı azaltmak ve esnekliği artırmak için kas ve tendonları hafifçe uzatan hareketlerdir; ağrıyı ve sertliği azaltabilir.'],
    ['Düzenli egzersiz', 'Düzenli egzersiz, kasları ve eklemleri kuvvetlendirir, dolaşımı ve esnekliği artırır, ağrıyı ve stresi azaltır.'],
    ['Egzersiz', 'Egzersiz, planlı fiziksel harekettir; kasları ve eklemleri kuvvetlendirir, ağrıyı ve sertliği azaltabilir.'],
    ['Stres yönetimi', 'Stres yönetimi, stresi azaltıp vücudun ağrı sinyallerini artırmasını önlemek için nefes, meditasyon, uyku ve dinlenme gibi yöntemlerdir.'],
    ['Ergonomik duruş', 'Ergonomik duruş, otururken/çalışırken omurgaya, boyna ve omuzlara en az yük binen, dengeli vücut pozisyonudur; ağrıyı azaltır.'],
    ['Fizyoterapi', 'Fizyoterapi, hareket, egzersiz, manuel terapi ve eğitimle ağrıyı azaltmak, işlevselliği ve hareketi geri kazandırmak için kullanılan tıbbi rehabilitasyondur.'],
    ['Fizik tedavi', 'Fizik tedavi, egzersiz, hareket ve diğer yöntemlerle ağrıyı azaltıp işlevselliği geri kazandıran rehabilitasyondur.'],
    ['Akupunktur', 'Akupunktur, vücudun belirli noktalarına ince iğneler yerleştiren geleneksel bir yöntemdir; ağrı ve enflamasyonu azaltmaya yardımcı olabilir.'],
    ['Masaj', 'Masaj, kaslara ve dokulara basınç uygulayarak kasılmayı azaltır, dolaşımı artırır ve ağrıyı hafifletir.'],
    ['Masaj terapisi', 'Masaj terapisi, profesyonel masajla kas kasılmasını azaltıp dolaşımı artıran ve ağrıyı hafifleten yöntemdir.'],
    ['Osteopati', 'Osteopati, vücudun kas-iskelet sistemini elle gerip ayarlayan manuel terapiyi içeren rehabilitasyon disiplinidir.'],
    ['Pilates', 'Pilates, omurga desteği, denge ve kontrollü hareket için özel egzersizler sunar; omurga ve kas desteğini güçlendirir.'],
    ['Yoga', 'Yoga, nazik hareket, germe ve nefes tekniklerini birleştiren pratiktir; esneklik, duruş ve stres azaltmaya yardımcı olur.'],
    ['Köpük rulo', 'Köpük rulo, kişinin vücudunu silindirik bir rulo üzerinde yuvarlayarak kaslarını gerip gevşetmesidir; tetik noktaları ve kas sertliğini azaltır.'],
    ['Kuru iğne', 'Kuru iğne, kas içindeki tetik noktalara ince iğneler yerleştiren, kas kasılmasını azaltıp ağrıyı gideren bir tedavidir.'],
    ['Omega-3', 'Omega-3 yağ asidi, balık, ceviz ve çeşitli tohumlarda bulunan, enflamasyonu azaltmaya ve sinirleri beslemeye yardımcı olan sağlıklı yağdır.'],
    ['Omega-3 yağ asidi', 'Omega-3 yağ asidi, enflamasyonu azaltan ve sinir sağlığını destekleyen sağlıklı yağdır.'],
    ['Magnezyum', 'Magnezyum, kas kasılmasını ve gevşemesini düzenleyen, krampları ve kas ağrısını azaltabilen bir mineraldir.'],
    ['Kalsiyum', 'Kalsiyum, kemikleri kuvvetlendiren ve kas işlevini destekleyen bir mineraldir; osteoporozu önlemeye yardımcı olur.'],
    ['Vitamin D', 'D vitamini, kalsiyum emilimini artırıp kemikleri kuvvetlendiren vitamindir; osteoporoz ve kas ağrısını azaltmaya yardımcı olur.'],
    ['D vitamini', 'D vitamini, kalsiyum emilimini artırıp kemikleri kuvvetlendiren ve kas fonksiyonunu destekleyen vitamindir.'],
    ['Kurkuma', 'Kurkuma, içinde kurkumin bulunan bir baharattır; güçlü anti-enflamatuar etkisiyle ağrıyı azaltabilir.'],
    ['Zencefil', 'Zencefil, anti-enflamatuar ve bulantı önleyici etkili bir köktür; ağrıyı ve enflamasyonu azaltabilir.'],
    ['Boswellia', 'Boswellia, enflamasyonu azaltan bir bitki özüdür; eklem ağrısını hafifletebilir.'],
    ['Glukozamin', 'Glukozamin, eklem kıkırdağının onarımına ve yağlanmasına yardımcı olan bir besin desteğidir.'],
    ['Kondroitin', 'Kondroitin, eklem kıkırdağını koruyan ve esnekliğini artıran bir besin desteğidir.'],
    ['Alfa lipoik', 'Alfa lipoik asit, hem suda hem yağda çözünen antioksidandır; sinir ağrısı (diyabetik nöropati) dahil ağrıyı azaltabilir.'],
    ['Riboflavin', 'Riboflavin (B2 vitamini), sinir sağlığını destekler ve migren sıklığını azaltmaya yardımcı olabilir.'],
    ['Karanfil', 'Karanfil (karanfil yağı), diş ağrısını hafifletmek için kullanılan bir doğal özüdür.'],
    ['Tuzlu su', 'Tuzlu su ile çalkalama, dişetini temizler, enfeksiyonu azaltır ve diş ağrısını hafifletebilir.'],
    ['Melatonin', 'Melatonin, uykuyu düzenleyen ve ağrıyı azaltmaya yardımcı olabilen bir hormondur; uyku hijyenini destekler.'],
    ['Oksijen terapisi', 'Oksijen terapisi, saf oksijen solutarak baş ağrısını ve diğer semptomları hafifletir; özellikle küme baş ağrısında kullanılır.'],
    ['PRP', 'Trombositten zengin plazma (PRP), kişinin kendi kanından alınan trombositlerin enjekte edildiği, doku onarımını ve iyileşmeyi hızlandıran tedavidir.'],
    ['Trombositten zengin plazma', 'Trombositten zengin plazma (PRP), kendi kanınızdan hazırlanıp enjekte edilen, doku onarımını ve iyileşmeyi hızlandıran preparattır.'],
    ['C vitamini', 'C vitamini, antioksidandır; bağışıklığı destekler ve sinir/kas iyileşmesini ve enflamasyon azaltmasını destekleyebilir.'],
    ['Atel', 'Atel, kırık veya yaralanmayı sabitlemek ve iyileşmeyi hızlandırmak için kullanılan sert/dayanıklı dış destektir.'],
    ['Ortez', 'Ortez, eklemi destekleyen, hareketi koruyan ve ağrıyı azaltan dış aparattır.'],
    ['Kors', 'Kors (omurga korsesi), omurgayı dik tutmak ve hareketi sınırlamak için giyilen destektir; skolyoz ve bel ağrısında kullanılabilir.'],
    ['Gece plağı', 'Gece plağı (mouth guard), diş sıkmayı önlemek ve çene eklemini korumak için gece takılan plastik kapaktır.'],
    ['Lidokain', 'Lidokain, lokal anesteziktir; topikal (krem/plaster) veya enjekte edilerek bölgesel ağrıyı uyuşturur ve azaltır.'],
    ['Kapsaisin', 'Kapsaisin, acı biberden gelen bir bileşiktir; başlangıçta hafif yakar, sürekli kullanımda sinir ağrısını azaltır.'],
    ['Botulinum toksin', 'Botulinum toksin, kasılmayı geçici olarak durduran enjeksiyondur; kas krampı, migren ve ağrıyı azaltmak için kullanılır.'],
    ['Botoks', 'Botoks (botulinum toksin), kasılmayı geçici durdurup kas krampını ve ağrıyı azaltmak için kullanılan enjeksiyondur.'],
    ['Karışık germe', 'Karışık germe, kas ve tendonları nazikçe uzatıp esnekliği artırarak ağrı ve sertliği azaltan hareketlerdir.'],

    // İlaçlı çözümler
    ['NSAID', 'NSAID (nonsteroid anti-enflamatuar ilaç), enflamasyonu, ağrıyı ve ateşi azaltan ilaç grubudur (örn. ibuprofen, naproksen, aspirin).'],
    ['NSAİD', 'NSAİD (nonsteroid anti-enflamatuar ilaç), enflamasyonu, ağrıyı ve ateşi azaltan ilaç grubudur.'],
    ['Nonsteroid anti-enflamatuar', 'Nonsteroid anti-enflamatuar ilaçlar (NSAID), enflamasyonu, ağrıyı ve ateşi azaltan ilaçlardır.'],
    ['Anti-enflamatuar', 'Anti-enflamatuar, enflamasyonu (iltihabı) azaltan madde/ilaçtır; ağrı ve şişliği hafifletebilir.'],
    ['İbuprofen', 'İbuprofen, ağrı, enflamasyon ve ateşi azaltan sık kullanılan NSAID ilaçtır.'],
    ['Naproksen', 'Naproksen, ağrı ve enflamasyonu azaltan, etkisi daha uzun süren bir NSAID ilaçtır.'],
    ['Aspirin', 'Aspirin, ağrı, enflamasyon ve ateşi azaltan, kan pıhtılaşmasını hafifçe seyrelten bir ilaçtır.'],
    ['Asetaminofen', 'Asetaminofen (parasetamol/Parol), ağrı kesici ve ateş düşürücüdür; enflamasyonu da azaltmaz ve daha hafiftir.'],
    ['Parol', 'Parol (asetaminofen/parasetamol), ağrı kesici ve ateş düşürücüdür; enflamasyonu azaltmaz.'],
    ['Parasetamol', 'Parasetamol (asetaminofen), ağrı kesici ve ateş düşürücüdür; enflamasyonu azaltmaz.'],
    ['Ağrı kesici', 'Ağrı kesici (analjezik), ağrıyı azaltan veya gideren ilaçtır; farklı türleri (NSAID, asetaminofen, opioid) vardır.'],
    ['Gabapentin', 'Gabapentin, sinir ağrısını (nöropatik ağrı) azaltmak için kullanılan, sinir uyarılarını düşüren ilaçtır.'],
    ['Pregabalin', 'Pregabalin, sinir ağrısını (nöropatik ağrı) azaltmak için kullanılan ilaçtır.'],
    ['Duloksetin', 'Duloksetin, kronik ağrı ve sinir ağrısını azaltmak için kullanılan antidepresan sınıfı ilaçtır.'],
    ['Amitriptilin', 'Amitriptilin, kronik ve sinir ağrısını azaltmak için düşük dozda kullanılan trisiklik antidepresandır.'],
    ['Milnasipran', 'Milnasipran, fibromiyalji gibi kronik ağrıyı azaltmak için kullanılan antidepresan sınıfı ilaçtır.'],
    ['Trisiklik antidepresan', 'Trisiklik antidepresanlar, kronik ve sinir ağrısını azaltmak için düşük dozda kullanılan ilaçlardır.'],
    ['SNRI', 'SNRI, serotonin ve noradrenalini geri alımını engelleyen antidepresan sınıfıdır; kronik ve sinir ağrısını da azaltabilir.'],
    ['Karbamazepin', 'Karbamazepin, sinir ağrısı (örn. trigeminal nöralji) ve kasılma hastalıklarını tedavi eden ilaçtır.'],
    ['Okskarbazepin', 'Okskarbazepin, trigeminal nöralji gibi sinir ağrılarını azaltmak için kullanılan ilaçtır.'],
    ['Asiklovir', 'Asiklovir, herpes zoster (zona) ve diğer viral enfeksiyonları tedavi eden antiviral ilaçtır.'],
    ['Antiviral', 'Antiviral ilaç, virüslerin çoğalmasını durdurarak viral enfeksiyonları (örn. herpes zoster) tedavi eder.'],
    ['Alopurinol', 'Alopurinol, ürik asit düzeyini düşürerek gut hastalığını önleyen ilaçtır.'],
    ['Febuksostat', 'Febuksostat, ürik asit üretimini azaltarak gutu önleyen ilaçtır.'],
    ['Kolşisin', 'Kolşisin, gut atağında enflamasyonu azaltan ilaçtır.'],
    ['Ürik asit düşürücü', 'Ürik asit düşürücüler, kan ürik asitini düşürerek gut ataklarını önler ve eklem hasarını azaltır.'],
    ['Prednizon', 'Prednizon, güçlü enflamasyonu azaltan kortikosteroid ilaçtır; kısa süreli kullanım için yaygındır.'],
    ['Kortizon', 'Kortizon, enflamasyonu azaltan steroid ilaçtır; enjeksiyon veya tablet olarak kullanılabilir.'],
    ['Kortikosteroid', 'Kortikosteroid, enflamasyonu azaltan steroid hormon sınıfıdır; enjeksiyon, tablet veya krem olabilir.'],
    ['Steroid', 'Steroid, enflamasyonu azaltan ilaç sınıfıdır (kortikosteroid); ağrı ve şişliği hafifletebilir.'],
    ['Epidural', 'Epidural, omurganın içine uygulanan steroid/lokal anestezik enjeksiyonudur; sinir basıncından kaynaklı ağrıyı azaltır.'],
    ['Epidural enjeksiyon', 'Epidural enjeksiyon, omurgaya steroid/lokal anestezik vererek sinir ağrısını azaltan işlemdir.'],
    ['Sinir blokları', 'Sinir blokları, ağrı sinyallerini taşıyan sinire lokal anestezik/steroid uygulayarak ağrıyı keser.'],
    ['Opioid', 'Opioid, şiddetli ağrıyı kesmek için kullanılan güçlü ağrı kesici sınıfıdır; dikkatli ve kontrollü kullanılır.'],
    ['Metotreksat', 'Metotreksat, otomatik bağışıklık hastalıklarında (romatoid artrit vb.) enflamasyonu azaltan DMARD ilaçtır.'],
    ['Azatioprin', 'Azatioprin, bağışıklığı baskılayarak otomatik bağışıklık hastalıklarında enflamasyonu azaltan ilaçtır.'],
    ['Sülfasalazin', 'Sülfasalazin, romatoid artrit gibi hastalıklarda enflamasyonu azaltan DMARD ilaçtır.'],
    ['DMARD', 'DMARD, otomatik bağışıklık hastalığının ilerlemesini yavaşlatıp hasarı azaltan ilaç sınıfıdır (örn. metotreksat).'],
    ['Biyolojik ajan', 'Biyolojik ajanlar, bağışıklık sisteminin belirli proteinlerini hedefleyen ilaçlardır; otomatik hastalıklarda enflamasyonu azaltır.'],
    ['Bisfosfonat', 'Bisfosfonatlar, kemik erimesini (osteoporozu) önleyip kemiği güçlendiren ve kemik ağrısını azaltan ilaçlardır.'],
    ['Denosumab', 'Denosumab, kemik erimesini önleyip kemiği güçlendiren enjeksiyon ilaçtır.'],
    ['Verapamil', 'Verapamil, küme baş ağrısını önlemek için kullanılan kalsiyum kanalı blokörüdür.'],
    ['Triptan', 'Triptanlar, migren ve küme baş ağrısını durdurmak için kullanılan özel ağrı kesici sınıfıdır.'],
    ['Triptanlar', 'Triptanlar, migren ve küme baş ağrısını durdurmak için kullanılan özel ağrı kesici sınıfıdır.'],
    ['Kas gevşetici', 'Kas gevşeticiler, kas kasılmasını ve spazmı azaltarak ağrıyı hafifleten ilaçlardır.'],
    ['Antibiyotik', 'Antibiyotik, bakteri enfeksiyonlarını tedavi eden ilaçtır; enfeksiyona bağlı ağrıyı durdurmaya yardımcı olur.'],
    ['Oral kontraseptif', 'Oral kontraseptifler, hormon dengesini ayarlayıp adet kramplarını (dismenore) hafifletebilen ilaçlardır.'],
    ['Traneksamik asit', 'Traneksamik asit, adet kanamasını azaltan ve dismenoreyi hafifletebilen ilaçtır.'],
    ['Hormon tedavisi', 'Hormon tedavisi, düşük hormon seviyelerini düzelterek kas ve kemik sağlığını destekler.'],
    ['Fizik tedavi', 'Fizik tedavi, egzersiz ve hareketle ağrıyı azaltıp işlevselliği geri kazandıran rehabilitasyondur.'],

    // Kronik ağrı ve sendromlar
    ['Fibromiyalji', 'Fibromiyalji, genel vücut ağrısı, yorgunluk ve hassas noktalarla seyreden kronik sendromdur.'],
    ['CRPS', 'Kompleks Bölgesel Ağrı Sendromu (CRPS), genellikle bir yaralanma sonrası gelişen, orantısız şiddetli ağrı, şişlik ve deri rengi/sıcaklığı değişikliklerini içeren kronik hastalıktır.'],
    ['Kompleks Bölgesel Ağrı Sendromu', 'Kompleks Bölgesel Ağrı Sendromu (CRPS), bir bölgede orantısız şiddetli ağrı, şişlik, renk/sıcaklık değişikliği ve motor bozukluk içeren kronik hastalıktır.'],
    ['Nöropatik ağrı', 'Nöropatik ağrı, sinir sisteminde hasar/hastalık sonucu oluşan; yanma, atış, karıncalanma veya elektrik çarpması benzeri ağrıdır.'],
    ['Nöralji', 'Nöralji, bir sinir boyunca hissedilen şiddetli, keskin ağrıdır.'],
    ['Trigeminal Nöralji', 'Trigeminal Nöralji, yüzün trigeminal sinirinde elektrik çarpması benzeri şiddetli ağrı ataklarıdır.'],
    ['Siyatik', 'Siyatik, isatik sinire basınç sonucu belden bacağın arka kısmına yayılan şiddetli ağrıdır.'],
    ['Migren', 'Migren, tek taraflı şiddetli baş ağrısı, ışık/ses hassasiyeti, bulantı ile seyreden hastalıktır.'],
    ['Küme Baş Ağrısı', 'Küme Baş Ağrısı, göz/şakak çevresinde şiddetli tek taraflı ağrı ataklarının kümeler halinde olmasıdır; en ağrılı hastalıklardan biridir.'],
    ['Herpes Zoster', 'Herpes Zoster (zona), virüs yeniden aktivasyonu sonucu ağrılı kabarcıklı döküntü ve sinir ağrısına yol açar.'],
    ['Zona', 'Zona (herpes zoster), virüs yeniden aktivasyonu sonucu ağrılı kabarcıklı döküntü ve sinir ağrısına yol açan hastalıktır.'],
    ['Postherpetik Nöralji', 'Postherpetik Nöralji, herpes zoster döküntüsü iyileştikten sonra kalan sinir ağrısıdır.'],
    ['Fantom Ağrı', 'Fantom Ağrı, ampute edilmiş uzvun orada varmış gibi ağrı vermesidir; sinir ve beyin kaynaklı kronik ağrıdır.'],
    ['Kas Atrofisi', 'Kas Atrofisi, kasların zayıflaması ve küçülmesidir; kullanım eksikliği, yaş veya hastalık neden olabilir.'],
    ['Nöromüsküler', 'Nöromüsküler, sinir ve kas sistemi etkileşimini kapsayan; bozukluklarda kas zayıflığı ve işlev kaybına yol açan hastalık grubudur.'],
    ['Osteoartrit', 'Osteoartrit (artroz), eklem kıkırdağının aşınmasıyla oluşan kronik eklem hastalığıdır.'],
    ['Romatoid Artrit', 'Romatoid Artrit, simetrik eklem enflamasyonu ve hasarına yol açan otoimmün hastalıktır.'],
    ['Osteoporoz', 'Osteoporoz, kemik yoğunluğunun azalması ve kemik kırılganlığıdır; kırık riskini artırır.'],
    ['Kemik Kanseri', 'Kemik Kanseri, kemikte başlamış veya başka kanserlerin kemiğe yayılması sonucu oluşan ağrılı hastalıktır.'],

    // Belirtiler (semptomlar)
    ['Yanma', 'Yanma, ısınma/hararet benzeri ağrı hissidir; sinir (nöropatik) veya enflamatuar nedenlerle görülebilir.'],
    ['Karıncalanma', 'Karıncalanma, "karınca yürüyor" hissi olarak tarif edilen sinir uyarısıdır; sinir sıkışması veya hasarla oluşabilir.'],
    ['Uyuşma', 'Uyuşma, bir bölgenin hissetme yetisinin azalması veya kaybolmasıdır; sinir sıkışması veya hasarı işaret edebilir.'],
    ['Şişlik', 'Şişlik, bir bölgenin hacimce büyümesidir; enflamasyon, ödem veya sıvı birikiminden kaynaklanır.'],
    ['Sertlik', 'Sertlik, hareketin zorlaşması veya sınırlı kalmasıdır; genellikle kas kasılması veya eklem dejenerasyonu ile olur.'],
    ['Sabah sertliği', 'Sabah sertliği, uyanırken/öğle vakti hareketin zorlaşmasıdır; romatoid artrit ve ankilozan spondilit işaretidir.'],
    ['Hareket kısıtlılığı', 'Hareket kısıtlılığı, bir bölgenin normal aralıkta hareket edememesidir; ağrı, sertlik veya yapısal sorun neden olabilir.'],
    ['Hassasiyet', 'Hassasiyet, normalde ağrısız uyaranlarda bile ağrı hissedilmesidir; sinir hassasiyetini gösterir.'],
    ['Ağrı hassasiyeti', 'Ağrı hassasiyeti (allodini/hiperalji), ağrı eşiğinin düşmesi veya normal uyaranda bile ağrı hissedilmesidir.'],
    ['Allodini', 'Allodini, normalde ağrısız olan hafif dokunuş uyaranında ağrı hissedilmesidir.'],
    ['Hiperalji', 'Hiperalji, ağrıya neden olan uyaranlara karşı artan hassasiyet/şiddettir.'],
    ['Referred ağrı', 'Referred (yayılan) ağrı, bir bölgedeki sorunun başka bir bölgede hissedilmesidir.'],
    ['Yayılan ağrı', 'Yayılan ağrı, bir bölgedeki sorunun ağrının başka bölgeye yayılmasıdır.'],
    ['Ateş', 'Ateş, vücut ısısının yükselmesidir; genellikle enfeksiyon veya enflamasyon işaretidir.'],
    ['Bulantı', 'Bulantı, kusma hissi veya isteksizliğidir; ağrı, ilaç veya hastalıkla olabilir.'],
    ['Kusma', 'Kusma, mide içeriğinin istemsiz çıkarılmasıdır; baş ağrısı, ilaç veya hastalıkla olabilir.'],
    ['Baş dönmesi', 'Baş dönmesi, dengenin bozulması veya çevrenin dönmesi hissidir.'],
    ['Denge sorunu', 'Denge sorunu, ayakta dururken veya yürürken dengenin bozulmasıdır; düşme riskini artırır.'],
    ['Kaşıntı', 'Kaşıntı, kaşınma isteğidir; iyileşen yara veya sinir sorunlarıyla görülebilir.'],
    ['Kızarıklık', 'Kızarıklık, bir bölgenin kırmızılaşmasıdır; enflamasyon veya enfeksiyon işaretidir.'],
    ['Kas krampı', 'Kas krampı, kasın istemsiz ve ağrılı kasılmasıdır.'],
    ['Kas kasılması', 'Kas kasılması, kasın kısalması veya sertleşmesidir; spazm veya kramp ile olabilir.'],
    ['Kas yorgunluğu', 'Kas yorgunluğu, kasların yavaş güç üretmesi ve hızlı yorulmasıdır.'],
    ['Kronik yorgunluk', 'Kronik yorgunluk, dinlenmeyle düzelmeyen, uzun süren aşırı yorgunluktur.'],
    ['Sabitlik', 'Sabitlik, bir bölgenin sertliği ve hareket edememesidir.'],
    ['Simetrik', 'Simetrik, hastalığın vücudun iki tarafındaki eşleşen eklemlerde aynı biçimde görülmesidir.'],

    // Ek terimler
    ['Enflamasyon', 'Enflamasyon (iltihaplanma), dokunun koruyucu tepkisidir; kızarıklık, şişlik, ısı ve ağrıya yol açar.'],
    ['İltihaplanma', 'İltihaplanma, vücudun koruyucu tepkisidir; ağrı, şişlik, kızarıklık ve sıcaklıkla seyreder.'],
    ['Sinir sıkışması', 'Sinir sıkışması, bir sinire basınç uygulanmasıdır; ağrı, uyuşma, karıncalanma veya zayıflığa yol açabilir.'],
    ['Radikülopati', 'Radikülopati, omurgadan çıkan sinir kökünün sıkışması/hasarı sonucu bacağa/kola yayılan ağrıdır.'],
    ['Karpal Tünel', 'Karpal Tünel Sendromu, bilekteki karpal tünelde sinirin (median sinir) sıkışmasıdır; elde uyuşma ve ağrıya yol açar.'],
    ['Epikondilitis', 'Epikondilitis, dirsekteki tendonların enflamasyonudur; tenisçi/golfçü dirseği olarak da bilinir.'],
    ['Tendonit', 'Tendonit, tendonun enflamasyonudur; tekrarlayan kullanım veya aşırı yük neden olabilir.'],
    ['Bursit', 'Bursit, eklemi koruyan keselerin (bursa) şişmesi ve enflamasyonudur.'],
    ['Disfonksiyon', 'Disfonksiyon, bir organ/eklemin normal işlevinin bozulmasıdır.'],
    ['Adeziv Kapsülit', 'Adeziv Kapsülit (donmuş omuz), omuz kapsülünün kalınlaşıp sıkılaşması sonucu ağrı ve sertliktir.'],
    ['Plantar Fasiit', 'Plantar Fasiit, ayak tabanındaki plantar fasyanın enflamasyonudur; sabah ilk adımlarda ağrıya yol açar.'],
    ['Sakroiliak', 'Sakroiliak eklem, sakral kemik ile ilak kemiği arasındaki eklemdir; bel ağrısına yol açabilir.'],
    ['Ankilozan Spondilit', 'Ankilozan Spondilit, omurgayı etkileyen kronik enflamasyon ve zamanla kemik birleşmesidir; genetiktir.'],
    ['Skolyoz', 'Skolyoz, omurganın yana doğru eğrilmesidir; kas dengesizliğinden ağrı olabilir.'],
    ['Whiplash', 'Whiplash (boyun spazmı), ani ileri-geri hareket sonucu boyundaki yumuşak doku yaralanmasıdır.'],
    ['TMJ', 'TMJ/TMD, çene eklemi ve kaslarının disfonksiyonudur; ağrı, tıkırtı ve açma zorluğuna yol açar.'],
    ['Temporomandibular', 'Temporomandibular eklem, çeneyi alt çeneye bağlayan eklemdir; bozukluğu TMJ/TMD denir.'],
    ['CRPS-Tip', 'CRPS, kompleks bölgesel ağrı sendromudur; Tip I (sinir hasarı yok) ve Tip II (sinir hasarı var) vardır.'],
    ['RSD', `Refleks Sempatik Distrofi (RSD), CRPS Tip I'in eski adıdır; travma sonrası kronik ağrı ve otomatik belirtiler.`],
    ['Distoni', 'Distoni, kasların düzensiz ve sürekli kasılmasıdır; anormal duruş ve ağrıya yol açabilir.'],
    ['Motor bozukluk', 'Motor bozukluk, kasların hareket etmesindeki işlevsel bozukluktur.'],
    ['Kronik', 'Kronik, uzun süreli ve sürekli seyreden hastalık/ağrıdır.'],
    ['Akut', 'Akut, ani başlayan ve genellikle kısa süren ağrı/hastalıktır.'],

    // Kronik ağrı yönetimi
    ['Kronik ağrı', 'Kronik ağrı, 3 aydan uzun süren veya normal iyileşme süresini aşan ağrıdır.'],
    ['Ameliyat Sonrası Ağrı', 'Ameliyat Sonrası Ağrı, cerrahi işlemden sonra doku iyileşirken ve sonrasında oluşan ağrıdır.'],
    ['Cerrahi', 'Cerrahi, hastalığı tedavi etmek için ameliyatla müdahaledir.'],
    ['Radyoterapi', 'Radyoterapi, radyasyonla kanser hücrelerini öldüren tedavidir; ağrıyı da hafifletebilir.'],
    ['Ameliyat', 'Ameliyat, cerrahi müdahaledir; bazı ağrıları tedavi ederken ameliyat sonrası ağrı da olabilir.'],
    ['Cerrahi açma', 'Cerrahi açma (dekompresyon), sıkışan siniri serbest bırakmak için cerrahi müdahaledir.'],
    ['Sinir açma cerrahisi', 'Sinir açma cerrahisi, sıkışan sinire basıncı kaldırarak serbest bırakan operasyondur.'],
    ['Spinal kord stimülasyonu', 'Spinal kord stimülasyonu, omurgaya yerleştirilen cihazla ağrı sinyallerini engelleyen tedavidir.'],
    ['Hidrodilatasyon', 'Hidrodilatasyon, omuz kapsülünü sıvıyla şişirerek sertliği çözen işlemdir.'],
    ['Kanal tedavisi', 'Kanal tedavisi, dişin içindeki siniri temizleyip kapatan diş hekimliği işlemidir.'],
    ['Diş çekimi', 'Diş çekimi, sorunlu dişin çıkarılmasıdır.'],
    ['Oral kontraseptifler', 'Oral kontraseptifler, hormon dengesini ayarlayan ilaçlardır; adet kramplarını hafifletebilir.'],
    ['Anti-vertigo', 'Anti-vertigo ilaçlar, baş dönmesini ve denge sorunlarını azaltır.'],
    ['Vestibüler egzersiz', 'Vestibüler egzersizler, denge sistemini eğiterek baş dönmesini azaltır.'],
    ['Steroid enjeksiyonu', 'Steroid enjeksiyonu, enflamasyonu azaltmak için bölgeye kortikosteroid verilmesidir.'],
    ['Kortikosteroid enjeksiyonu', 'Kortikosteroid enjeksiyonu, enflamasyonu azaltmak için bölgeye steroid verilmesidir.'],

    // Kronik yorgunluk sendromu
    ['Kronik Yorgunluk Sendromu', 'Kronik Yorgunluk Sendromu, altta yatan nedenle açıklanamayan, dinlenmeyle düzelmeyen şiddetli yorgunluk hastalığıdır.'],
    ['Düşünme bulanıklığı', 'Düşünme bulanıklığı (brain fog), konsantrasyon, hafıza ve zihinsel netlik bozukluğudur.'],
    ['Efor sonrası kötüleşme', 'Efor sonrası kötüleşme, fiziksel/zihinsel aktiviteden sonra semptomların artmasıdır.'],
    ['Semptom yönetimi', 'Semptom yönetimi, hastalığın belirtilerini azaltacak destekleyici tedavilerdir.'],

    // Kardiyovasküler vb. eşlik eden durumlar (ağrı nedenleri)
    ['Diyabet', 'Diyabet, kan şekeri düzenlemesinin bozuk olduğu hastalıktır; uzun süreli yüksek şeker sinir hasarı (nöropati) ve ağrıya yol açabilir.'],
    ['Diyabetik Nöropati', 'Diyabetik Nöropati, yüksek kan şekeri sonucu sinir hasarıdır; ayaklarda yanma, karıncalanma, uyuşma ve ağrıya yol açar.'],
    ['Şeker Hastalığı', 'Şeker Hastalığı (diyabet), kan şekeri düzenlemesinin bozuk olduğu kronik hastalıktır.'],
    ['Kanser Ağrısı', 'Kanser Ağrısı, tümör büyümesi, tedavi veya tümörün komşu yapılara basmasından kaynaklanır.'],
    ['Enfeksiyon', 'Enfeksiyon, bakteri/virüs/mantar kaynaklı hastalıktır; enflamasyon ve ağrıya yol açar.'],
    ['Poliomiyelit', 'Poliomiyelit, sinir sistemini etkileyen bir viral hastalıktır; kronik sinir ağrısına yol açabilir.'],
  ].map(([term, explanation]) => ({ term, key: normalizeText(term), explanation }));

  // Bir metinde geçen sözlük terimlerinin açıklamalarını bul
  function findExplanations(text) {
    const n = normalizeText(text);
    const out = [];
    GLOSSARY.forEach(g => {
      if (n.indexOf(g.key) !== -1 && !out.some(o => o.term === g.term)) out.push(g);
    });
    return out;
  }

  // Virgülle ayrılmış liste - parantez içindeki virgülleri bölme
  function splitList(str) {
    const parts = [];
    let depth = 0, cur = '';
    const chars = [...String(str)];
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch === '(' || ch === '[' || ch === '{') depth++;
      else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
      const decimalComma = ch === ',' && depth === 0 && /\d/.test(chars[i - 1] || '') && /\d/.test(chars[i + 1] || '');
      if (ch === ',' && depth === 0 && !decimalComma) { parts.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    if (cur.trim()) parts.push(cur.trim());
    return parts.filter(Boolean);
  }


  // Anlamlı, tekrarsız belirti açıklaması (sözlükte yoksa bağlama uygun Türkçe açıklama)
  const SYMPTOM_MAP = {"agri":"Vücudun hasar, enflamasyon veya sinir uyarısına karşı verdiği his; şiddeti değişebilir.","yaygin agri":"Vücudun birden fazla bölgesinde veya genelinde hissedilen ağrı; bazen kronik/fibromiyalji gibi sendromlarla ilişkili.","orantisiz":"Yaralanma/uyaran ile ağrı arasında oran bozukluğu; CRPS gibi durumlarda ağrı gerekenden fazladır.","kronik":"Kronik, 3+ ay süren veya uzun süreli; genellikle tekrarlayan seyreden hastalık/ağrıdır.","akut":"Akut, ani başlayan ve kısa süreli (genellikle yeni/şiddetli) durum.","nadir":"Nadir, yaygın olmayan, düşük sıklıklı hastalık/ durum; tanı ve tedavi konusunda uzman hekime ihtiyaç duyulabilir.","surekli":"Sürekli, kesintisiz hissedilen durum.","siddetli":"Şiddetli, güçlü, dayanılmaz derecedeki bulgu.","simetrik":"Simetrik, vücudun iki tarafındaki eşleşen bölgelerde aynı biçimde görülen.","kasinti":"Kaşıntı, kaşınma isteğidir; alerji, kuruluk, enfeksiyon, irritasyon veya sinir sorunlarıyla olabilir.","dokuntu":"Döküntü, deride renk değişikliği, kabarcık, leke, kızarıklık veya leke olmasıdır; alerji, enfeksiyon, otoimmün veya diğer nedenlerle olabilir.","urtiker":"Ürtiker, deride ani kızarıklık, şişlik ve şiddetli kaşıntı (kurdeşen)dır.","kabarcik":"Kabarcık, deride sıvı dolu küçük kabarcık oluşumudur.","anjiyoodem":"Anjiyoödem, derin dokuda şişlik; genellikle dudak, göz kapağı, yüz; bazen nefes yolunu etkiler; acil olabilir.","anafilaksi":"Anafilaksi, şiddetli, yaşam tehdit edici alerjik reaksiyon; nefes darlığı, boğaz sıkışması, kan basıncı düşüklüğü, bayılma, ürtiker; acil.","alerjen":"Alerjen, bağışıklık sisteminde reaksiyon tetikleyen madde (polen, toz akarı, küf, gıda, ilaç, böcek, lateks vb.).","otoimmun":"Otoimmün, bağışıklık sisteminin kendi vücut hücrelerine saldırması; kronik enflamasyon ve çoklu sistem etkileri.","enflamasyon":"Enflamasyon (iltihaplanma), koruyucu tepki; kızarıklık, şişlik, ısı, ağrı.","hipermobilite":"Hipermobilite, eklemlerin normalden daha geniş aralıkta hareket etmesi; ağrı, sertlik ve hasar riski.","eklem":"Eklem, iki kemiğin buluştuğu yer; hareket sağlar; ağrı, şişlik, sertlik veya hasarla sorun çıkabilir.","kas":"Kas, vücudu hareket ettiren doku; kasılma, gerilme, kramp, spazm veya enflamasyonla ağrı verebilir.","cilt":"Cilt, vücudun dış koruyucu katmanı; kaşıntı, döküntü, kızarıklık, kuruluk, kabuk, kabarcık veya enfeksiyonla sorun çıkabilir.","sinir":"Sinir, vücudun elektrik sinyallerini taşıyan sistem; sıkışma, hasar veya enflamasyon nöropatik ağrı, uyuşma, karıncalanma verebilir.","noropatik":"Nöropatik, sinir sisteminde hasar/hastalık sonucu; yanma, atış, karıncalanma, uyuşma, hassasiyet.","noralji":"Nöralji, bir sinir boyunca hissedilen şiddetli, keskin ağrı.","hassasiyet":"Hassasiyet, normal uyaranda bile ağrı/his artışı; sinir duyarlılığı.","kizariklik":"Kızarıklık, bölgenin kırmızılaşması; enflamasyon veya enfeksiyon işareti.","sislik":"Şişlik, bölgedeki sıvı birikimi veya enflamasyon; sıcaklık ve hassasiyet eşlik edebilir.","sertlik":"Sertlik, hareketin zorlaşması/sınırlı kalması; kas kasılması veya eklem dejenerasyonu.","kisitli":"Kısıtlı, hareketin sınırlı kalması.","sabah sertligi":"Sabah sertliği, sabah uyanınca hareketin zorlaşması; otomatik/enflamatuar hastalıklarda sık.","kasilma":"Kasılma, kasın kısalıp sertleşmesi; kramp veya spazm.","spazm":"Spazm, kasın istemsiz sert kasılması.","kramp":"Kramp, kasın istemsiz kasılması ve ağrısı.","yanma":"Yanma, ısınma/yanık benzeri ağrı hissi; enflamasyon veya sinir ağrısı.","karincalanma":"Karıncalanma, karınca yürüyor hissi; sinir uyarısı/sıkışması.","uyusma":"Uyuşma, bölgenin hissetme yetisinin azalması/kaybı; sinir sıkışması.","orantisiz agri":"Orantısız ağrı, yaralanma ile ağrı oranı bozuk; CRPS.","sirt":"Sırt, omurga ve kaslar; ağrı, sertlik, kas kaynaklı veya sinir kaynaklı olabilir.","bel":"Bel (lomber), omurganın alt bölümü; kas, disk, sinir veya eklem kaynaklı ağrı.","boyun":"Boyun (servikal), omurganın üst bölümü; kas sertliği, duruş, sinir basıncı.","omuz":"Omuz, eklem ve kaslar; kısıtlı hareket, ağrı, sertlik.","kol":"Kol; kas, sinir, eklem veya sinir sıkışması kaynaklı ağrı.","bilek":"Bilek; tendon, sinir (karpal tünel), kas kaynaklı ağrı.","el":"El; kas, sinir, eklem kaynaklı ağrı ve kavrama zorluğu.","kalca":"Kalça; eklem, kas, sinir kaynaklı ağrı ve yürüme zorluğu.","bacak":"Bacak; kas, sinir, eklem, damar kaynaklı ağrı.","diz":"Diz; eklem, menisküs, bağ, kıkırdak kaynaklı ağrı.","ayak":"Ayak; taban, tendon, eklem, sinir kaynaklı ağrı ve yürüme zorluğu.","karin":"Karın; sindirim, kas, sinir, pelvik kaynaklı ağrı.","gogus":"Göğüs; kalp, akciğer, kas, omurga kaynaklı ağrı; acil durumlar olabilir.","bas":"Baş; baş ağrısı türleri, basınç, sinir, uyku, stres.","yorgunluk":"Yorgunluk, dinlenmeyle düzelmeyen/artan halsizlik; kronik hastalık, uyku, anemi, stres.","kronik yorgunluk":"Kronik yorgunluk, uzun süren, dinlenmeyle düzelmeyen aşırı halsizlik.","kys":"KYS, kronik yorgunluk sendromu.","uyku":"Uyku sorunu; uykusuzluk, kalite düşüklüğü, ağrı ve yorgunlukla ilişkili.","stres":"Stres; gerilim, kas sıkışması, uyku bozukluğu, ağrı ve duygusal etkiler.","kas yorgunluk":"Kas yorgunluk; kasların hızlı yorulması.","kas zayiflik":"Kas zayıflık; kuvvet kaybı.","kas zayifligi":"Kas zayıflığı; kuvvet kaybı.","kuruluk":"Kuruluk, ciltte nem eksikliği; kaşıntı, kabuk, çatlak.","kanama":"Kanama, kan kaybı; bölgeden kan çıkması.","enfeksiyon":"Enfeksiyon, bakteri/virüs/mantar kaynaklı hastalık; ağrı ve enflamasyon.","ates":"Ateş, vücut ısısının yükselmesi; enfeksiyon/enflamasyon.","bulanti":"Bulantı, kusma hissi/isteksizlik.","kusma":"Kusma, mide içeriğinin istemsiz çıkarılması.","diyet":"Diyet/beslenme faktörü.","kan sekeri":"Kan şekeri dengesizliği (diyabet).","diyabet":"Diyabet, kan şekeri düzenlemesinin bozuk olduğu kronik hastalık.","bas donmesi":"Baş dönmesi, denge bozukluğu/çevrenin dönmesi.","denge":"Denge sorunu; düşme riski.","bayilma":"Bayılma, bilinç kaybı.","konfuzyon":"Konfüzyon, bilişsel karışıklık.","bilis":"Biliş (bilişsel) bozukluk; hafıza, dikkat, düşünme.","halusinasyon":"Halüsinasyon, gerçek olmayan algı.","psikoz":"Psikoz; gerçeklikten kopma.","duygusal":"Duygusal değişiklik.","depresyon":"Depresyon; duygusal düşüklük.","anksiyete":"Anksiyete; stres/korku.","korku":"Korku.","kan":"Kan sorunu; anemi, kanama, pıhtı, hücre sayısı.","kalp":"Kalp sorunu; aritmi, yetmezlik, ağrı, kan akışı.","nefes":"Nefes/solunum sorunu.","solunum":"Solunum sorunu.","sindirim":"Sindirim sorunu.","karaciger":"Karaciğer sorunu.","bobrek":"Böbrek sorunu.","tiroid":"Tiroid sorunu.","kanser":"Kanser; tümör.","crps":"CRPS, kompleks bölgesel ağrı sendromu; orantısız ağrı, renk/sıcaklık, şişlik, hassasiyet.","fm":"FM, fibromiyalji; yaygın ağrı + yorgunluk + hassasiyet.","fibromiyalji":"Fibromiyalji; yaygın ağrı, yorgunluk, uyku, hassasiyet.","eds":"EDS, Ehlers-Danlos sendromu; hipermobilite, eklem, cilt, ağrı, kanama.","ra":"RA, romatoid artrit; eklem, sabah sertlik, yorgunluk.","ankilozan":"Ankilozan spondilit; omurga enflamasyonu + ankiloz.","psa":"PsA, psöriyatik artrit; eklem + cilt.","ms":"MS, multiple skleroz; sinir, yorgunluk, uyuşma, kas, denge."};
  function symptomExplain(s, title) {
    const s0 = String(s || '').trim();
    const n = normalizeText(s0);
    // doğrudan bilinen anahtar kelimeler
    if (SYMPTOM_MAP[n]) return SYMPTOM_MAP[n];
    // Türkçe-normalize anahtar eşleşmesi
    for (const key in SYMPTOM_MAP) { if (n.includes(key)) return SYMPTOM_MAP[key]; }
    const map = [
      ['ayak ağrısı','Ayakta veya yürürken hissedilen ağrı; ayakkabı, duruş, yapısal sorun veya enflamasyonla artabilir.'],
      ['ayak ağrı','Ayakta veya yürürken hissedilen ağrı; ayakkabı, duruş, yapısal sorun veya enflamasyonla artabilir.'],
      ['düzen','Vücudun veya hareketin dengesiz/bozuk durumu; denge ve koordinasyon etkilenir.'],
      ['yürüme','Yürürken hissedilen ağrı, zorluk veya kısıtlılık; uygun ayakkabı ve destek önemlidir.'],
      ['ayakkabı','Kötü veya uygunsuz ayakkabı; ayak tabanı, diz ve bel ağrısını artırabilir.'],
      ['ağrı','Vücudun hasar, enflamasyon veya sinir uyarısına karşı verdiği his; şiddeti değişebilir.'],
      ['şişlik','Bölgedeki sıvı birikimi veya enflamasyon; sıcaklık ve hassasiyet eşlik edebilir.'],
      ['sırt ağrısı','Omurga/kas kaynaklı sırtta hissedilen ağrı; duruş, kas veya diskla ilişkili olabilir.'],
      ['boyun ağrısı','Boyun bölgesindeki ağrı; kas sertliği, duruş veya sinir basıncıyla artabilir.'],
      ['kas ağrısı','Kasların ağrılı hissi; gerilim, kasılma, yorgunluk veya enflamasyonla olabilir.'],
      ['eklem ağrısı','Eklemde hissedilen ağrı; hareketle artabilir, artroz veya enflamasyonla ilişkili olabilir.'],
      ['sabah sertliği','Sabah uyanınca hareketin zorlaşması; otomatik/enflamatuar hastalıklarda sık görülür.'],
      ['hareket kısıtlılığı','Normal aralıkta hareket edememe; ağrı, sertlik veya yapısal sorun neden olabilir.'],
      ['hassasiyet','Normal uyaranda bile ağrı/his artışı; sinir duyarlılığını gösterir.'],
      ['uyuşma','Bir bölgenin hissetme yetisinin azalması veya kaybolması; sinir sıkışması işareti olabilir.'],
      ['karıncalanma','Karınca yürüyor hissi; sinir uyarısı veya sıkışma ile olabilir.'],
      ['yanma','Isınma/yanık benzeri ağrı hissi; enflamasyon veya sinir ağrısıyla olabilir.'],
      ['kramp','Kasın istemsiz kasılması ve ağrısı.'],
      ['karın krampı','Karın kaslarının istemsiz kasılması ve ağrısı.'],
      ['kas krampı','Kasın istemsiz kasılması ve ağrısı.'],
      ['ateş','Vücut ısısının yükselmesi; enfeksiyon/enflamasyon işareti olabilir.'],
      ['yorgunluk','Dinlenmeyle düzelmeyen veya artan halsizlik.'],
      ['bulantı','Kusma hissi veya isteksizlik.'],
      ['kusma','Mide içeriğinin istemsiz çıkarılması.'],
      ['baş dönmesi','Denge bozukluğu veya çevrenin dönmesi hissi.'],
      ['denge','Denge sorunu; ayakta/yürürken düşme riski.'],
      ['kaşıntı','Kaşınma isteği; alerji veya deri sorunu işareti.'],
      ['kızarıklık','Bölgenin kırmızılaşması; enflamasyon veya enfeksiyon.'],
      ['enfeksiyon','Bakteri/virüs/mantar kaynaklı hastalık; ağrı ve enflamasyona yol açabilir.'],
      ['enflamasyon','Dokunun koruyucu tepkisi; kızarıklık, şişlik, ısı, ağrı.']
    ];
    for (const pair of map) { if (n.includes(normalizeText(pair[0]))) return pair[1]; }
    // son çare: hastalıkla anlamlı bağ kuran temiz açıklama (aynı genel metin tekrarlanmaz)
    return 'Bu belirti ' + (title ? (title + ' ') : '') + 'sürecinde görülebilen bir bulgudur; şiddeti ve eşlik eden belirtiler doktorunuzla değerlendirilmelidir.';
  }

  // Belirti için açıklama ekle
  function annotateSymptom(s) {
    const found = findExplanations(s);
    if (found.length > 0) {
      return found.map(f => `<div class="item-explanation"><strong>${escapeHtml(f.term)}:</strong> ${escapeHtml(f.explanation)}</div>`).join('');
    }
    return `<div class="item-explanation"><strong>${escapeHtml(s)}:</strong> ${escapeHtml(symptomExplain(s, diseaseDetail.title))}</div>`;
  }

  // Çözüm öğesi için açıklama ekle
  function annotateSolution(item) {
    const found = findExplanations(item);
    if (found.length > 0) {
      return found.map(f => `<div class="item-explanation"><strong>${escapeHtml(f.term)}:</strong> ${escapeHtml(f.explanation)}</div>`).join('');
    }
    return '';
  }


  // ===================== Doğal İlaç Hazırlığı + Kullanım Aşamaları + Süre =====================
  // Her doğal çözüm için: hazırlık (nasıl hazırlanır), kullanım aşamaları (adım adım), süre.
  const NATURAL_REMEDY = [
    ['Ayna terapisi', 'Ayna terapisi için sağlam tarafı görecek bir ayna ve oturabileceğiniz sakin bir alan hazırlayın; keskin kenar olmayan bir yüzey kullanın.',
      ['1. Sağlam el/ayağı aynanın önüne yerleştirin; etkilenen taraf aynanın arkasında kalsın.','2. Aynadaki yansımaya bakarak sağlam tarafla yavaş hareketler yapın.','3. Beynin hareketi görmesini sağlayarak ağrılı tarafta gerginliği azaltmaya çalışın; ağrı artarsa durdurun.','4. Aynı hareketleri günde 1-2 kez düzenli tekrarlayın.'],
      'Günde 15-30 dakika; 4-6 hafta düzenli uygulama önerilir.'],
    ['Kademeli motor imgeleme', 'Sessiz bir ortam seçin; mümkünse fizyoterapist yönlendirmesi alın. Hareketi zorlamadan, hayal etme aşamasıyla başlayın.',
      ['1. Etkilenen tarafı hareket ettirmeyi gözünüzde canlandırın (5 dakika).','2. Sol-sağ ayrımı veya hareket hayali egzersizlerini ağrısız şekilde yapın.','3. Daha sonra aynayla veya gerçek hareketle kademeli ilerleyin.','4. Ağrı artarsa bir önceki aşamaya dönün.'],
      'Günde 10-20 dakika; 4-8 hafta kademeli program.'],
    ['Isı uygulaması', 'Sıcak su torbası, ısı pedi veya ılık havlu hazırlayın; sıcaklığı bileğinizde test edin ve cilde doğrudan temas ettirmeyin.',
      ['1. Isı kaynağını ince bir havluya sarın.','2. Ağrılı bölgeye yerleştirin ve 15-20 dakika tutun.','3. Uygulama sonrası bölgeyi dinlendirin; gerekirse nazik germe yapın.','4. Ciltte kızarıklık veya yanma olursa uygulamayı sonlandırın.'],
      'Günde 2-3 kez, her seans 15-20 dakika.'],
    ['Buz uygulaması', 'Buz torbası veya donmuş bez hazırlayın; cildi korumak için mutlaka ince bir havlu kullanın.',
      ['1. Buzu/havluyu ağrılı bölgeye yerleştirin.','2. 15-20 dakika uygulayın; daha uzun tutmayın.','3. Cildi 20-30 dakika dinlendirip tekrar değerlendirin.','4. Uyuşma, morarma veya cilt hasarı olursa bırakın.'],
      'İlk 48-72 saatte 2-3 saat arayla, 15-20 dakika.'],
    ['Kompres', 'Sıcak veya soğuk kompres için temiz bez ve su/buz hazırlayın; bezin çok ıslak olmamasına dikkat edin.',
      ['1. Bezi ılık suya batırıp sıkın veya buzla soğutun.','2. Uygulama bölgesine yerleştirin.','3. 10-15 dakika bekleyin.','4. Cilt tepkisine göre gün içinde tekrarlayın.'],
      'Günde 2-4 kez, 10-15 dakika.'],
    ['Düzenli egzersiz', 'Uygun ayakkabı ve rahat kıyafet seçin; ağır ağrıda zorlamayın, gerekiyorsa hekime danışın.',
      ['1. 5 dakika hafif ısınma (yürüyüş, eklem açma).','2. Planlanan hareketi düşük şiddette başlayın.','3. Nefesi tutmadan, doğru formda sürdürün.','4. 5 dakika soğuma ve germe ile bitirin.'],
      'Haftada 3-5 gün, 20-40 dakika.'],
    ['Egzersiz', 'Hareketi durumunuza göre seçin; ağrı sınırını aşmayın ve doktor/fizyoterapist önerisine uyun.',
      ['1. 5 dakika ısınma yapın.','2. Hareketi küçük aralıkta ve kontrollü uygulayın.','3. Ağrı artarsa şiddeti azaltın veya durun.','4. 5 dakika soğuma ile tamamlayın.'],
      'Haftada 3-5 gün; seans süresi duruma göre 10-30 dakika.'],
    ['Stres yönetimi', 'Gün içinde 10-20 dakikalık kesintisiz bir zaman ayırın; telefonu sessize alın.',
      ['1. Tetikleyici stresi not edin.','2. 4-7-8 nefes veya kısa yürüyüş gibi bir yöntem seçin.','3. Uygulamayı aynı saatte rutin hâline getirin.','4. Uyku ve sosyal destekle birlikte sürdürün.'],
      'Günde 10-20 dakika, düzenli.'],
    ['Fizyoterapi', 'Fizyoterapist değerlendirmesi için şikâyetlerinizi, ilaçlarınızı ve hareket kısıtlarınızı not edin.',
      ['1. İlk seansta değerlendirme ve hedef belirleme yapılır.','2. Size özel egzersiz/manuel terapi programı uygulanır.','3. Verilen ev programını günlerine göre yapın.','4. Kontrollerde ağrı ve hareket açıklığı yeniden değerlendirilir.'],
      'Genellikle haftada 2-3 seans; 4-8 hafta ve ev programı ile sürer.'],
    ['Fizik tedavi', 'Fizik tedavi öncesi doktor raporlarınızı ve görüntülemelerinizi yanınıza alın.',
      ['1. Hekim/fizyoterapist değerlendirmesi yapılır.','2. Isı, elektroterapi veya egzersiz gibi yöntemler planlanır.','3. Uygulama sonrası ev egzersizleri verilir.','4. Yanıt izlenir ve program güncellenir.'],
      'Seans planı hekime göre değişir; genellikle haftada 2-5 seans.'],
    ['Akupunktur', 'Uygulamayı lisanslı bir uzmana yaptırın; kan sulandırıcı ve kronik hastalık bilgisi verin.',
      ['1. Uzman değerlendirme yapar.','2. Steril tek kullanımlık iğneler yerleştirilir.','3. 15-30 dakika dinlenirsiniz.','4. Etki ve yan etkiler izlenerek seans planı düzenlenir.'],
      'Haftada 1-2 seans; 4-10 seans arasında değerlendirilir.'],
    ['Masaj', 'Masajı eğitimli bir uygulayıcıya yaptırın; ağrı, uyuşma ve ilaç bilgilerini paylaşın.',
      ['1. Ağrılı bölge ve baskı düzeyi belirlenir.','2. Bölgeye nazik ve kontrollü masaj uygulanır.','3. Uygulama sonrası su için ve dinlenin.','4. Şiddetli ağrı veya morarma olursa ara verin.'],
      'Haftada 1-2 kez, 20-45 dakika.'],
    ['Osteopati', 'Lisanslı osteopat seçin; ameliyat, kırık, kanama bozukluğu varsa önceden bildirin.',
      ['1. Duruş ve hareket değerlendirmesi yapılır.','2. Manuel teknikler nazikçe uygulanır.','3. Ev için duruş/egzersiz önerisi alınır.','4. Gerekirse belirli aralıklarla kontrol planlanır.'],
      'İhtiyaca göre 2-6 seans; uzman önerisiyle.'],
    ['Pilates', 'Mat, rahat kıyafet ve gerekirse direnç bandı hazırlayın; başlangıçta temel seviye seçin.',
      ['1. 5 dakika nefes ve ısınma ile başlayın.','2. Hareketleri yavaş ve kontrollü yapın; bel-boyun nötr kalsın.','3. Nefesi hareketle uyumlu kullanın.','4. 5 dakika germe ile bitirin.'],
      'Haftada 2-3 gün, 30-45 dakika.'],
    ['Yoga', 'Kaymayan mat ve rahat kıyafet kullanın; ağrılı pozları zorlamayın.',
      ['1. 5 dakika nefes ve ısınma yapın.','2. Temel pozları ağrısız aralıkta uygulayın.','3. Pozlarda nefesi tutmayın; gerekirse destek kullanın.','4. Kısa gevşeme ile bitirin.'],
      'Haftada 2-5 gün, 20-40 dakika.'],
    ['Köpük rulo', 'Orta sertlikte köpük rulo ve düz bir zemin hazırlayın; kemik çıkıntılarına doğrudan baskı yapmayın.',
      ['1. Hedef kası rulonun üzerine yerleştirin.','2. Yavaşça ileri-geri yuvarlanın.','3. Hassas noktada 20-30 saniye bekleyip nefes verin.','4. Aynı bölgeyi 1-2 dakika aşmayın.'],
      'Günde 5-10 dakika; özellikle egzersiz sonrası.'],
    ['Kuru iğne', 'İşlemi sadece eğitimli sağlık profesyoneline yaptırın; kanama bozukluğu veya ilaçları bildirin.',
      ['1. Tetik nokta elle tespit edilir.','2. Steril iğne kısa süreyle uygulanır.','3. Uygulama sonrası bölge gerilir ve ıslanabilir.','4. 24 saat ağır zorlanmadan kaçınılır.'],
      'Uzman planına göre; genellikle 1-6 seans.'],
    ['Omega-3', 'Balık yağı/EPA-DHA kapsülü veya haftalık yağlı balık planı oluşturun; kan sulandırıcı kullanıyorsanız doktora danışın.',
      ['1. Ürünün EPA+DHA miktarını kontrol edin.','2. Yemekle birlikte alın.','3. Düzenli kullanım için günü sabitleyin.','4. Mide hassasiyeti olursa dozu bölerek alın.'],
      'Günde 1-2 g EPA+DHA veya haftada 2 porsiyon yağlı balık; 8-12 hafta düzenli.'],
    ['Omega-3 yağ asidi', 'Balık yağı/EPA-DHA kapsülü veya haftalık yağlı balık planı oluşturun; kan sulandırıcı kullanıyorsanız doktora danışın.',
      ['1. Ürünün EPA+DHA miktarını kontrol edin.','2. Yemekle birlikte alın.','3. Düzenli kullanım için günü sabitleyin.','4. Mide hassasiyeti olursa dozu bölerek alın.'],
      'Günde 1-2 g EPA+DHA veya haftada 2 porsiyon yağlı balık; 8-12 hafta düzenli.'],
    ['Magnezyum', 'Magnezyum formunu (glisinat/sitrat vb.) ve dozunu doktor/eczacıya danışarak seçin.',
      ['1. Ürünü yemekle veya akşam alın.','2. Bol su ile için.','3. İshal/karın ağrısı olursa dozu azaltıp danışın.','4. Düzenli uyku ve hidrasyonla birlikte kullanın.'],
      'Genellikle akşam 200-400 mg; doktor önerisine göre.'],
    ['Kalsiyum', 'Kalsiyum ihtiyacınızı besinlerden karşılamayı öncelikleyin; takviye gerekiyorsa D vitamini düzeyini de kontrol ettirin.',
      ['1. Günlük toplam kalsiyum miktarını hesaplayın.','2. Takviyeyi yemekle ve bölünmüş dozda alın.','3. Yeterli su tüketin.','4. Böbrek taşı/hiperkalsemi riski varsa doktora danışın.'],
      'Günlük ihtiyaç kadar; tek seferde genellikle 500-600 mg üzerini bölün.'],
    ['Vitamin D', 'D vitamini düzeyini mümkünse kan testiyle kontrol ettirin; uygun formu (D3) seçin.',
      ['1. Hekimin önerdiği dozu belirleyin.','2. Yağ içeren bir öğünle alın.','3. Haftalık/günlük düzeni kaçırmayın.','4. Uzun süre yüksek doz almadan önce kontrol ettirin.'],
      'Doktor önerisine göre; genellikle günlük veya haftalık tek doz.'],
    ['D vitamini', 'D vitamini düzeyini mümkünse kan testiyle kontrol ettirin; uygun formu (D3) seçin.',
      ['1. Hekimin önerdiği dozu belirleyin.','2. Yağ içeren bir öğünle alın.','3. Haftalık/günlük düzeni kaçırmayın.','4. Uzun süre yüksek doz almadan önce kontrol ettirin.'],
      'Doktor önerisine göre; genellikle günlük veya haftalık tek doz.'],
    ['Kurkuma', 'Toz veya kapsül formunu seçin; emilim için yemekle ve karabiber/yağla birlikte kullanabilirsiniz.',
      ['1. Günde kullanılacak miktarı belirleyin.','2. Yemek, yoğurt veya ılık içeceğe ekleyin.','3. Düzenli kullanın; mide hassasiyetini izleyin.','4. Kan sulandırıcı kullanıyorsanız doktora danışın.'],
      'Günde 1 kez yemekle; 4-8 hafta düzenli kullanım.'],
    ['Zencefil', 'Taze zencefil veya toz zencefil hazırlayın; mide hassasiyetiniz varsa küçük dozla başlayın.',
      ['1. 1-2 dilim taze zencefili sıcak suda 5-10 dakika demleyin.','2. Ilıdıktan sonra yudumlayın.','3. Gerekirse günde 1-2 fincan tüketin.','4. Reflü/kanama riski varsa doktora danışın.'],
      'Günde 1-2 fincan; semptom günlerinde.'],
    ['Boswellia', 'Standardize boswellia kapsülü seçin; ürün etiketindeki dozu aşmayın.',
      ['1. Kapsülü yemekle alın.','2. Günlük saati sabitleyin.','3. 2-4 hafta düzenli kullanıp yanıtı izleyin.','4. Hamilelik/ilaç etkileşimi durumunda doktora danışın.'],
      'Günde 1-2 kez yemekle; 4-8 hafta.'],
    ['Glukozamin', 'Glukozamin sülfat formunu tercih edin; kabuklu deniz ürünü alerjiniz varsa kontrol edin.',
      ['1. Etiket dozunu öğrenin.','2. Yemekle birlikte alın.','3. Her gün aynı saatte kullanın.','4. Etkiyi 6-8 haftada değerlendirin.'],
      'Günde 1500 mg (tek veya bölünmüş doz); en az 6-8 hafta.'],
    ['Kondroitin', 'Kondroitin ürününü tek başına veya glukozaminle birlikte planlayın; kan sulandırıcı kullanıyorsanız danışın.',
      ['1. Etiket dozunu kontrol edin.','2. Yemekle alın.','3. Düzenli kullanın.','4. 2-3 ay sonra faydayı değerlendirin.'],
      'Günde 800-1200 mg; 8-12 hafta.'],
    ['Alfa lipoik', 'Alfa lipoik asit takviyesini doktor/eczacı önerisiyle seçin; diyabet ilacı kullanıyorsanız kan şekerini izleyin.',
      ['1. Ürünü yemekle veya önerilen saatte alın.','2. Su ile için.','3. Düzenli kullanın.','4. Baş dönmesi/mide bulantısı olursa danışın.'],
      'Günde 300-600 mg; doktor önerisine göre.'],
    ['Riboflavin', 'B2 (riboflavin) takviyesini yemekle alın; idrar renginin sarılaşması normal olabilir.',
      ['1. Etiket dozunu kontrol edin.','2. Kahvaltı veya öğünle alın.','3. Her gün aynı saatte kullanın.','4. Migren günlüğüyle etkisini izleyin.'],
      'Günde 1 kez; genellikle 400 mg, 8-12 hafta.'],
    ['C vitamini', 'C vitamini kaynağını (besin veya takviye) seçin; yüksek doz mide hassasiyeti yapabilir.',
      ['1. Günlük dozu belirleyin.','2. Yemekle alın.','3. Bol su tüketin.','4. Böbrek taşı öyküsü varsa yüksek dozdan kaçının.'],
      'Günde 1 kez yemekle; önerilen doz aralığında.'],
    ['Melatonin', 'Düşük dozla başlayın; uyku saatinden önce ekran ışığını azaltın.',
      ['1. 1-3 mg gibi düşük doz seçin.','2. Yatmadan 30-60 dakika önce alın.','3. Odayı karanlık ve serin tutun.','4. Gündüz uykululuk yaparsa dozu azaltıp danışın.'],
      'Kısa süreli kullanım; yatmadan 30-60 dakika önce.'],
    ['Karanfil', 'Diş eti/ağız için karanfil yağı kullanacaksanız seyrelterek uygulayın; yutmayın.',
      ['1. 1 damla karanfil yağını taşıyıcı yağla seyreltin.','2. Pamukla hassas bölgeye kısa süre dokundurun.','3. Ağızı suyla çalkalayın.','4. Yanma/alerji olursa bırakın.'],
      'Günde en fazla 2-3 kez, kısa süreli.'],
    ['Tuzlu su', '1 bardak ılık suya yarım çay kaşığı tuz ekleyin; suyu yutmayın.',
      ['1. Tuzu suda tamamen çözün.','2. 20-30 saniye gargara yapın veya bölgeyi çalkalayın.','3. Suyu tükürün.','4. Gün içinde ihtiyaç kadar tekrarlayın.'],
      'Günde 2-4 kez; 3-7 gün.'],
    ['Oksijen terapisi', 'Oksijen tedavisi doktor değerlendirmesiyle planlanır; ekipmanı reçeteye göre kullanın.',
      ['1. Maske/kanül bağlantısını kontrol edin.','2. Hekimin belirlediği akış hızını ayarlayın.','3. Uygulama süresince oturun veya uzanın.','4. Baş dönmesi/nefes kötüleşmesi olursa sağlık ekibine bildirin.'],
      'Hekimin belirlediği süre ve akış hızında.'],
    ['PRP', 'PRP işlemi klinik ortamda yapılır; işlem öncesi kullanılan ilaçları doktorunuza bildirin.',
      ['1. Kan örneği alınır.','2. Kan santrifüjde hazırlanır.','3. Hedef bölgeye enjeksiyon uygulanır.','4. İşlem sonrası dinlenme ve kontrol planına uyulur.'],
      'Hekim planına göre; genellikle 1-3 seans.'],
    ['Trombositten zengin plazma', 'PRP işlemi klinik ortamda yapılır; işlem öncesi kullanılan ilaçları doktorunuza bildirin.',
      ['1. Kan örneği alınır.','2. Kan santrifüjde hazırlanır.','3. Hedef bölgeye enjeksiyon uygulanır.','4. İşlem sonrası dinlenme ve kontrol planına uyulur.'],
      'Hekim planına göre; genellikle 1-3 seans.'],
    ['Lidokain', 'Lokal anestezik ürünü yalnızca önerilen bölgeye uygulayın; göz ve açık yaradan uzak tutun.',
      ['1. Bölgeyi temiz ve kuru hâle getirin.','2. İnce bir tabaka uygulayın.','3. Etkiyi bekleyin; bandajı önerildiyse kapatın.','4. Uyuşukluk artarsa veya döküntü olursa bırakın.'],
      'Doktor/ürün talimatına göre; günde azami dozu aşmayın.'],
    ['Lidokain krem', 'Lokal anestezik ürünü yalnızca önerilen bölgeye uygulayın; göz ve açık yaradan uzak tutun.',
      ['1. Bölgeyi temiz ve kuru hâle getirin.','2. İnce bir tabaka uygulayın.','3. Etkiyi bekleyin; bandajı önerildiyse kapatın.','4. Uyuşukluk artarsa veya döküntü olursa bırakın.'],
      'Doktor/ürün talimatına göre; günde azami dozu aşmayın.'],
    ['Kapsaisin', 'Kapsaisin kremi ince tabaka hâlinde uygulayın; uygulama sonrası elleri yıkayın ve gözle temas ettirmeyin.',
      ['1. Bölgeyi temizleyip kurulayın.','2. Bezelye kadar kremi ince sürün.','3. İlk yanma hissi geçicidir; sıcak suyla yıkamayın.','4. Cilt tahrişi olursa ara verip danışın.'],
      'Günde 3-4 kez; düzenli kullanımda etki artabilir.'],
    ['Atel', 'Ateli doktor/fizyoterapist önerisine göre kullanın; cilt baskısını günlük kontrol edin.',
      ['1. Ateli ölçünüze uygun şekilde takın.','2. Parmak/deri rengini ve uyuşmayı kontrol edin.','3. Verilen saatler dışında çıkarıp cildi havalandırın.','4. Baskı yarası veya ağrı artışı olursa uzmana başvurun.'],
      'Hekimin önerdiği süre boyunca; genellikle gün içinde/uykuda.'],
    ['Ortez', 'Ortezi uzman ölçüsüne göre seçin; ilk günlerde kullanım süresini kademeli artırın.',
      ['1. Ortezi doğru hizayla yerleştirin.','2. İlk günlerde kısa süre kullanıp cildi kontrol edin.','3. Rahatsızlık yoksa kullanım süresini artırın.','4. Ağrı/baskı oluşturursa ölçü ve uyumu kontrol ettirin.'],
      'Hekim planına göre; kademeli ve düzenli kullanım.'],
    ['Gece plağı', 'Gece plağını diş hekimi ölçüsüyle yaptırın; kullanmadan önce temizleyin.',
      ['1. Plağı takmadan önce dişleri fırçalayın.','2. Plağı nazikçe yerleştirin.','3. Sabah çıkarıp ılık su ve fırça ile temizleyin.','4. Kırık/uyumsuzluk olursa diş hekimine gösterin.'],
      'Her gece; hekim kontrolüyle düzenli.'],
    ['Botulinum toksin', 'Uygulama tıbbi değerlendirme sonrası yapılır; kan sulandırıcı ve nörolojik hastalıkları bildirin.',
      ['1. Hekim uygun kasları değerlendirir.','2. Enjeksiyon planlanan noktalara yapılır.','3. İlk gün ağır masajdan ve sporundan kaçının.','4. Etki ve yan etkiler kontrol randevusunda değerlendirilir.'],
      'Etkisi genellikle 3-6 ay sürer; tekrarı hekim planlar.'],
    ['Botoks', 'Uygulama tıbbi değerlendirme sonrası yapılır; kan sulandırıcı ve nörolojik hastalıkları bildirin.',
      ['1. Hekim uygun kasları değerlendirir.','2. Enjeksiyon planlanan noktalara yapılır.','3. İlk gün ağır masajdan ve sporundan kaçının.','4. Etki ve yan etkiler kontrol randevusunda değerlendirilir.'],
      'Etkisi genellikle 3-6 ay sürer; tekrarı hekim planlar.'],
    ['Tuzlu su ile çalkalama', '1 bardak ılık suya yarım çay kaşığı tuz ekleyin; suyu yutmayın.',
      ['1. Tuzu suda tamamen çözün.','2. 20-30 saniye gargara yapın veya bölgeyi çalkalayın.','3. Suyu tükürün.','4. Gün içinde ihtiyaç kadar tekrarlayın.'],
      'Günde 2-4 kez; 3-7 gün.'],
    ['Buz', 'Buz torbasını ince havluya sarın; cilde doğrudan temas ettirmeyin.',
      ['1. Bölgeyi rahat bir pozisyona alın.','2. Sarılı buz torbasını 15-20 dakika uygulayın.','3. Cildi 20-30 dakika dinlendirin.','4. Şişlik/acıya göre tekrarlayın.'],
      'İlk 48-72 saatte 2-3 saat arayla, 15-20 dakika.'],
    ['Buzlu kompres', 'Buz torbasını ince havluya sarın; cilde doğrudan temas ettirmeyin.',
      ['1. Bölgeyi rahat bir pozisyona alın.','2. Sarılı buz torbasını 15-20 dakika uygulayın.','3. Cildi 20-30 dakika dinlendirin.','4. Şişlik/acıya göre tekrarlayın.'],
      'İlk 48-72 saatte 2-3 saat arayla, 15-20 dakika.'],
    ['Soğuk kompres', 'Buz torbasını ince havluya sarın; cilde doğrudan temas ettirmeyin.',
      ['1. Bölgeyi rahat bir pozisyona alın.','2. Sarılı buz torbasını 15-20 dakika uygulayın.','3. Cildi 20-30 dakika dinlendirin.','4. Şişlik/acıya göre tekrarlayın.'],
      'İlk 48-72 saatte 2-3 saat arayla, 15-20 dakika.'],
    ['Sıcak kompres', 'Ilık havlu veya sıcak su torbası hazırlayın; yanmayacak sıcaklıkta olmalı.',
      ['1. Sıcaklığı bileğinizde test edin.','2. Bölgeye 10-15 dakika uygulayın.','3. Uygulama sonrası bölgeyi dinlendirin.','4. Kızarıklık/yanma olursa sonlandırın.'],
      'Günde 2-3 kez, 10-15 dakika.'],
    ['Dinlenme', 'Ağrılı bölgeyi zorlayacak aktiviteleri geçici olarak azaltın; tam hareketsizlik yerine konforlu dinlenme hedefleyin.',
      ['1. Ağrıyan bölgeyi destekli ve rahat bir pozisyona alın.','2. İlk 24-48 saatte zorlayıcı hareketlerden kaçının.','3. Ağrı azaldıkça hafif hareketlere dönün.','4. Uzayan ağrıda hekime danışın.'],
      'Akut dönemde 24-72 saat; sonra kademeli hareket.'],
    ['Sıvı', 'Su, ayran veya oral rehidratasyon sıvısı bulundurun; şekerli içecekleri sınırlayın.',
      ['1. Gün içine yayarak küçük yudumlarla için.','2. İshal/kusma varsa elektrolit dengesi için uygun sıvı alın.','3. İdrar renginin açık sarı olmasını hedefleyin.','4. Çok az idrar, baş dönmesi veya ağız kuruluğu varsa doktora başvurun.'],
      'Günlük 1,5-2 litre; ateş/ishalde daha fazla.'],
    ['Su', 'Yanınızda su bulundurun; gün içine eşit yaymayı hedefleyin.',
      ['1. Sabah bir bardak su ile başlayın.','2. Öğün aralarında düzenli yudumlayın.','3. Kafein/alkol aldıysanız suyu artırın.','4. Susuzluk beklemeden küçük miktarlarda için.'],
      'Günlük 1,5-2 litre; ihtiyaca göre ayarlayın.'],
    ['Uyku hijyeni', 'Yatak odasını serin, karanlık ve sessiz tutun; uyku saatini sabitleyin.',
      ['1. Her gün aynı saatte yatıp kalkın.','2. Yatmadan 1 saat önce ekran ve kafeini bırakın.','3. Yatak odasını sadece uyku için kullanın.','4. 20 dakikada uyuyamazsanız kalkıp sakin bir aktivite yapın.'],
      'Her gece 7-9 saat; rutin sürekli.']  ].map(([term, prep, steps, duration, visual]) => ({ term, key: normalizeText(term), prep, steps, duration, visual }));



  const AG_EXTRA_REMEDY = [{"term":"Hastalıktan kaçınma","key":"kacinma","prep":"Sizi rahatsız eden şeyi bulun. Mümkünse o şeyle teması azaltacak basit bir düzen kurun.","steps":["Belirtiyi artıran şeyi not edin (toz, polen, gıda, koku, duman, sıcak-soğuk gibi).","Bu şeyden uzak durun; mümkünse ortamdan kaldırın.","Gerekirse maske, eldiven, havalandırma veya koruyucu önlem kullanın.","Belirti kötüleşirse teması bırakın. Nefes darlığı veya ciddi reaksiyon olursa acil yardım alın."],"duration":"Tetikleyici olduğu sürece uygulayın. Belirti kötüleşirse doktora danışın."},{"term":"kart","key":"kart","prep":"Acil durumda gösterilecek küçük bir kart veya telefon notu hazırlayın; bilgilerin güncel olduğundan emin olun.","steps":["1. Ad-soyad, tanı/alerjen ve geçmiş ciddi reaksiyonu yazın.","2. Kullandığınız ilaçları ve acilde uygulanacak ilacı (varsa adrenalin otoenjektörü) ekleyin.","3. Yakın kişi ve hekim iletişim bilgisini ekleyin.","4. Kartı cüzdanda/telefonda taşıyın; çevrenize yerini söyleyin."],"duration":"Sürekli taşıyın; bilgiler değiştikçe güncelleyin."},{"term":"kas güçlendirme","key":"kas guclendirme","prep":"Hafif direnç (ağırlık bandı, su şişesi) ve düz bir zemin hazırlayın; ağrısız aralıkta çalışın.","steps":["1. 5 dakika ısınma yapın.","2. Seçtiğiniz kas grubu için 8-12 tekrar yapın; 1-2 dakika dinlenin.","3. 2-3 set tamamlayın; nefesi tutmayın.","4. 5 dakika germe ile bitirin; ağrı artarsa hareketi küçültün."],"duration":"Haftada 2-3 gün; 20-30 dakika; gün aşırı dinlenme."},{"term":"kas zayıflık","key":"kas zayiflik","prep":"Güvenli bir sandalye ve destek noktası hazırlayın; ani yüklenmeden kaçının.","steps":["1. Düşük zorlukta 5-8 tekrarla başlayın.","2. Hareketi yavaş ve kontrollü yapın.","3. Set arasında 1-2 dakika dinlenin.","4. Güç arttıkça tekrarı değil önce doğru formu artırın."],"duration":"Haftada 2-3 gün; kısa seanslar (10-20 dakika)."},{"term":"diyet","key":"diyet","prep":"Bir hafta boyunca yediklerinizi ve belirtileri not edin; tetikleyici besinleri belirleyin.","steps":["1. Öğünleri ve semptom saatini yazın.","2. Şüpheli besini 2-4 hafta kontrollü şekilde çıkarın.","3. Yerine dengeli alternatif (protein, lif, sebze) ekleyin.","4. Belirgin kötüleşme veya eksiklik şüphesinde diyetisyen/hekime danışın."],"duration":"2-4 hafta izlem; etkisine göre uzun vadeye uyarlayın."},{"term":"stres","key":"stres","prep":"Sakin bir alan ve zamanlayıcı ayarlayın; sizi rahatlatan bir nefes/gevşeme tekniği seçin.","steps":["1. Stresi tetikleyen durumu fark edin.","2. 4 saniye al, 7 saniye tut, 8 saniye ver nefesini 5 tur uygulayın.","3. Kısa yürüyüş veya omuz gevşetme ekleyin. ","4. Uygulamayı günün aynı saatinde tekrarlayın."],"duration":"Günde 10-20 dakika; düzenli."},{"term":"uyku","key":"uyku","prep":"Uyku ortamını serin, karanlık ve sessiz hazırlayın; kafeini akşamdan azaltın.","steps":["1. Yatış-kalkış saatini sabitleyin. ","2. Yatmadan 1 saat önce ekranı bırakın. ","3. Yatakta yalnızca uyku/dinlenme yapın. ","4. 20 dakikada uyuyamazsanız kalkıp sakinleşince dönün."],"duration":"Her gece 7-9 saat."},{"term":"sıvı","key":"sivi","prep":"Günlük su hedefinizi belirleyin; yanınıza su şişesi alın.","steps":["1. Suyu gün içine yayarak için. ","2. Terleme/ishal/kusmada elektrolit ekleyin. ","3. Koyu idrar rengini sıvı artırma uyarısı olarak kullanın. ","4. Kalp/böbrek hastalığınız varsa sıvı miktarını doktora sorun."],"duration":"Gün boyunca; günlük 1,5-2 litre hedef."},{"term":"dinlenme","key":"dinlenme","prep":"Ağrıyı artıran işi bırakıp destekli bir dinlenme pozisyonu hazırlayın.","steps":["1. Bölgeyi rahat konuma getirin. ","2. 24-72 saat zorlayıcı aktiviteden kaçının. ","3. Ağrı azalınca kısa ve hafif hareket ekleyin. ","4. Belirti sürerse veya kötüleşirse değerlendirme alın."],"duration":"Akut dönemde 24-72 saat; sonra kademeli dönüş."},{"term":"buz","key":"buz","prep":"Buzu ince havluya sarın; cilde doğrudan koymayın.","steps":["1. Sarılı buzu ağrılı bölgeye yerleştirin. ","2. 15-20 dakika uygulayın. ","3. 20-30 dakika ara verin. ","4. Cilt solukluğu/uyușma olursa bırakın."],"duration":"İlk 48-72 saatte 15-20 dakika, 2-3 saat arayla."},{"term":"ısı","key":"isi","prep":"Ilık havlu veya sıcak su torbası hazırlayın; sıcaklığı test edin.","steps":["1. Isı kaynağını havluya sarın. ","2. Bölgeye 10-20 dakika uygulayın. ","3. Sonrasında hafif hareket veya germe yapın. ","4. Yanma/kızarıklıkta uygulamayı durdurun."],"duration":"Günde 2-3 kez, 10-20 dakika."},{"term":"germe","key":"germe","prep":"Kasları zorlamadan önce kısa bir ısınma yapın; ağrısız aralığı hedefleyin.","steps":["1. 3-5 dakika hafif yürüyüşle ısının. ","2. Hedef kası yavaşça gerin. ","3. 15-30 saniye tutup bırakın. ","4. Her hareketi 2-3 tekrar yapın."],"duration":"Günde 1-2 kez; 5-10 dakika."},{"term":"hareket","key":"hareket","prep":"Rahat kıyafet ve güvenli alan seçin; hareketi küçük başlatın.","steps":["1. 5 dakika ısınma yapın. ","2. Hareketi kontrollü ve ağrısız aralıkta uygulayın. ","3. Nefesi tutmayın. ","4. 5 dakika soğuma ile bitirin."],"duration":"Günde 10-30 dakika; haftanın çoğu günü."},{"term":"egzersiz","key":"egzersiz","prep":"Durumunuza uygun egzersiz türünü seçin; gerekirse fizyoterapiste danışın.","steps":["1. 5 dakika ısınma yapın. ","2. Planlanan hareketleri kontrollü uygulayın. ","3. Ağrı artarsa yoğunluğu azaltın. ","4. 5 dakika soğuma/germe ile tamamlayın."],"duration":"Haftada 3-5 gün; 20-30 dakika."},{"term":"yoga","key":"yoga","prep":"Mat ve rahat kıyafet hazırlayın; hareketleri ağrısız aralıkta seçin.","steps":["1. 5 dakika nefes ve ısınma yapın. ","2. Temel pozları destek kullanarak uygulayın. ","3. Pozlarda nefesi akıcı tutun. ","4. 5 dakika gevşeme ile bitirin."],"duration":"Haftada 2-3 gün; 20-40 dakika."},{"term":"masaj","key":"masaj","prep":"Masaj öncesi hassas bölge, ağrı ve ilaç bilgilerinizi paylaşın.","steps":["1. Uygun pozisyon alın. ","2. Bölgeye nazik baskıyla başlanır. ","3. Ağrı olursa baskı azaltılır. ","4. Sonrasında su için ve dinlenin."],"duration":"Haftada 1-2 kez; 20-45 dakika."},{"term":"fizik tedavi","key":"fizik tedavi","prep":"Önceki tetkik ve doktor notlarınızı randevuya götürün.","steps":["1. Değerlendirme yapılır. ","2. Size uygun modalite/egzersiz planı uygulanır. ","3. Ev programı verilir. ","4. İlerleme düzenli kontrol edilir."],"duration":"Hekim planına göre; haftada 2-5 seans."},{"term":"fizyoterapi","key":"fizyoterapi","prep":"Şikâyetleriniz, hedefiniz ve günlük yaşam kısıtlarınızı fizyoterapiste anlatın.","steps":["1. Değerlendirme ve ölçüm yapılır. ","2. Kişisel egzersiz/manuel terapi uygulanır. ","3. Ev programı yazılır. ","4. Ağrı ve fonksiyon takibi yapılır."],"duration":"Haftada 2-3 seans; 4-8 hafta."},{"term":"akupunktur","key":"akupunktur","prep":"Lisanslı uygulayıcı seçin; kullandığınız ilaçları ve hastalıkları bildirin.","steps":["1. Kısa değerlendirme yapılır. ","2. Steril iğneler yerleştirilir. ","3. 15-30 dakika dinlenilir. ","4. Yanıt ve yan etkiler değerlendirilir."],"duration":"Haftada 1-2 seans; 4-10 seans."},{"term":"pacing","key":"pacing","prep":"Bir gün boyunca yapabildiğiniz aktiviteleri ve yorulma sınırınızı not edin.","steps":["1. Aktiviteyi küçük parçalara bölün. ","2. Belirti artmadan önce kısa mola verin. ","3. İyi günlerde aşırı yüklenmeyin. ","4. Süreyi haftalık küçük artışlarla yükseltin."],"duration":"Her gün; aktivite sırasında düzenli molalarla."},{"term":"cbt","key":"cbt","prep":"Lisanslı bir terapist veya güvenilir bir yapılandırılmış program belirleyin.","steps":["1. Tetikleyici düşünce/durumları yazın. ","2. Düşünce-duygu-davranış bağlantısını inceleyin. ","3. Daha dengeli bir alternatif düşünce ve davranış deneyin. ","4. Uygulamayı günlük kayıtla takip edin."],"duration":"Genellikle haftada 1 seans; 6-12 hafta."},{"term":"kart, kaçınma","key":"kart, kacinma","prep":"Acil kartınızı hazırlayın ve tetikleyiciden kaçınma planınızı netleştirin.","steps":["1. Tetikleyiciyi ve kaçınma önlemlerini yazın. ","2. Acil kartına alerjen/ilaç/iletişim bilgilerini ekleyin. ","3. Kartı yanınızda taşıyın. ","4. Ciddi reaksiyon belirtisinde acil yardım alın."],"duration":"Sürekli."}];
  NATURAL_REMEDY.push.apply(NATURAL_REMEDY, AG_EXTRA_REMEDY);

  // Bir doğal çözüm öğesi için hazırlık + kullanım aşamaları + süre
  function cleanStep(s){ return String(s).replace(/^\s*\d+[.)]\s*/, '').trim(); }
  function naturalRemedyBlock(item, context) {
    // Egzersiz programı zaten hareket, set/tekrar ve süre içeriyor; ayrıca hazırlık metni ekleme.
    if (/egzersiz planı/i.test(String(item))) return '';
    const n = normalizeText(item);
    let found = null;
    NATURAL_REMEDY.slice().sort((a,b)=>b.key.length-a.key.length).forEach(g => {
      if (found) return;
      const safeKey = String(g.key).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp('(^|[^a-z0-9])' + safeKey).test(n)) found = g;
    });
    // "Hastalıktan kaçınma" kısa etiketi için anlaşılır varsayılan açıklama.
    if (!found && /(^|[^a-z0-9])(kacinma|kacin)([^a-z0-9]|$)/.test(n)) {
      found = {
        prep: 'Belirtiyi artıran şeyi belirleyin. Ortamı bu şeye göre sadeleştirin.',
        steps: [
          'Belirtiyi artıran şeyi not edin (toz, polen, gıda, koku, duman, stres gibi).',
          'Mümkünse bu şeyden uzak durun; kaynağı ortamdan kaldırın veya teması azaltın.',
          'Gerekirse maske, eldiven, havalandırma veya koruyucu önlem kullanın.',
          'Belirti kötüleşirse teması bırakın. Nefes darlığı veya ciddi reaksiyon olursa acil yardım alın.'
        ],
        duration: 'Tetikleyici olduğu sürece uygulayın; kötüleşme olursa doktora danışın.'
      };
    }
    // Sözlükte karşılığı olmayan öğeler için uydurma "hazırlık" metni üretme; kart metni zaten ayrıntılı.
    if (!found) return '';
    const ctx = context ? (' [' + String(context).trim() + ']') : '';
    const prep = found ? found.prep : ('Özel hazırlık' + ctx + ': ' + String(item).trim() + ' için güvenli/temiz ortam; ihtiyaçları belirle; bir sağlık profesyoneliyle konuş.');
    const steps = found ? found.steps : [
      '1. ' + String(item).trim() + (context ? ' - ' + String(context).trim() + ' için' : '') + ' ne işe yarar onu belirle.',
      '2. Güvenli/temiz biçimde uygula; ne kadar yapacağını sınırlı başla.',
      '3. Etkiyi izle; ağrı/duyu kötüleşirse dur.',
      '4. Kademeli tekrarla; kötüleşmede bırak ve doktora danış.'
    ];
    const duration = found ? found.duration : ('Süre' + ctx + ': ' + String(item).trim() + ' için kademeli başla; kötüleşmede dur; doktora danış.');
    // alerji kartlarında hastalığa göre korunma/çözüm metni (hepsi aynı 'Kaçınma' değil)
    let finalPrep = prep, finalSteps = steps, finalDuration = duration;
    const ctxTitle = context ? String(context) : '';
    if (/alerji|alerj|anafilaksi|ürtiker|urtiker|egzama|dermatit|saman|polen|toz akar|küf|kuf|kedi|köpek|kopus|böcek|bocek|lateks|nikel|kobalt|gıda|gida|süt|sut|yumurta|fıstık|fistik|fındık|findik|buğday|bugday|gluten|soya|susam|sülfit|sulfit|süt a|süt|penisilin|aspirin|ilaç|ilac|krom|deterjan|krem|parfüm|parfum|kozmetik|koku|duman|kimya|nikel|metal/i.test(ctxTitle)) {
      // doğal çözüm yoksa korunma yolları; çözüm varsa çözüm
      const isAllergy = /alerji|alerj|anafilaksi|ürtiker|urtiker|egzama|dermatit|saman|polen|toz akar|küf|kuf|kedi|köpek|kopus|böcek|bocek|lateks|nikel|kobalt|gıda|gida|süt|sut|yumurta|fıstık|fistik|fındık|findik|buğday|bugday|gluten|soya|susam|sülfit|sulfit|penisilin|aspirin|ilaç|ilac|krom|deterjan|krem|parfüm|parfum|kozmetik|koku|duman|kimya|metal/i.test(ctxTitle);
      if (isAllergy && String(item).trim().toLowerCase().indexOf('kaçınma') !== -1) {
        // 'Kaçınma' için hastalığa göre detaylandır
        const prev = finalPrep;
        // keep original + disease context
        finalPrep = prev + (ctxTitle ? ' Hastalık: ' + ctxTitle + '.' : '');
      }
    }
    return '<div class="natural-meta">' +
      '<div class="natural-prep"><strong>Hazırlık (nasıl hazırlanır):</strong> ' + escapeHtml(finalPrep || prep) + '</div>' +
      '<div class="natural-steps"><strong>Kullanım aşamaları:</strong><ol>' + (finalSteps || steps).map(s => '<li>' + escapeHtml(String(s).replace(/^\s*\d+[.)]\s*/, '').trim()) + '</li>').join('') + '</ol></div>' +
      '<div class="natural-duration"><strong>Süre:</strong> ' + escapeHtml(finalDuration || duration) + '</div>' +
      '</div>';
  }

  // Kartta kısa isim göster; uzun açıklama detay kutusunda.
  function naturalSolutionLabel(item, context) {
    const raw = cleanStep(item);
    const n = normalizeText(raw).replace(/[.,;]+/g, ' ').replace(/\s+/g, ' ').trim();
    const isShort = n.length <= 40;
    if (n === 'kacinma' || n === 'kacin' || /^hastalik(tan)? kacinma$/.test(n) || (isShort && /(^|\s)(kacinma|kacin)(\s|$)/.test(n))) {
      return 'Hastalıktan kaçınma';
    }
    if (isShort && /(^|\s)kart(\s|$)/.test(n)) {
      return 'Alerji/anafilaksi kartı';
    }
    // "Hastalıktan kaçınma: uzun açıklama" gibi metinleri kısa başlığa indir.
    const m = raw.match(/^\s*Hastalıktan\s+kaçınma\s*[:\-]?\s*/i);
    if (m) return 'Hastalıktan kaçınma';
    return raw;
  }

  // Çözüm metnini listeye dönüştür (baştaki "Doğal:"/"İlaçlı:" etiketini kaldır)
  function renderSolutionList(raw, label) {
    let text = String(raw || '').trim();
    // baştaki etiketi kaldır
    text = text.replace(/^(Doğal|İlaçlı)\s*:\s*/i, '').trim();
    if (!text || text === 'Yok') return `<em>${label} çözüm kaydı yok.</em>`;
    let items = splitList(text);
    // Egzersiz planını ayrı bir çözüm maddesi olarak göster; önceki cümleye yapışık kalmasın.
    items = items.flatMap(it => {
      const m = it.match(/^([\s\S]*?)[,;]\s*(egzersiz planı\s*\([\s\S]*)$/i);
      return m ? [m[1].trim(), m[2].trim()] : [it];
    }).filter(Boolean);
    const naturalExtra = (label === 'Doğal') ? (it => naturalRemedyBlock(it, diseaseDetail.title)) : (it => '');
    const shown = (label === 'Doğal') ? (it => naturalSolutionLabel(it, diseaseDetail.title)) : (it => it);
    if (items.length <= 1) {
      const item = items[0] || text;
      return `<div class="solution-item"><span>${escapeHtml(shown(item))}</span>${naturalExtra(item)}</div>`;
    }
    return `<ul class="solution-list">${items.map(it => `<li class="solution-item"><span>${escapeHtml(shown(it))}</span>${naturalExtra(it)}</li>`).join('')}</ul>`;
  }

  // Hastalık detay bilgisi
  const diseaseDetail = {
    title: '',
    description: '',
    symptoms: [],
    naturalSol: '',
    medicalSol: ''
  };

  // Hastalık kartı tıklama işleyicisi - sayfa içi detay bölümünde ayrıntılı bilgi gösterir
  function showDiseaseDetail(card) {
    diseaseDetail.title = card.querySelector('h3')?.textContent || 'Başlık yok';
    diseaseDetail.description = card.querySelector('p')?.textContent || 'Açıklama yok';
    diseaseDetail.symptoms = Array.from(card.querySelectorAll('ul li')).map(li => li.textContent);
    diseaseDetail.naturalSol = card.querySelector('.natural')?.textContent || 'Yok';
    diseaseDetail.medicalSol = card.querySelector('.medical')?.textContent || 'Yok';

    // Detay bölümünde göster
    showDiseaseDetailSection();
  }

  // Hastalık detay bölümünü göster
  function showDetailAd(detailSection, scrollToAd) {
    const ad = detailSection && detailSection.querySelector('#disease-ad');
    if (!ad) return;
    const ready = ad.getAttribute('data-ad-filled') === '1' || ad.classList.contains('show-ad');
    if (!ready) { ad.style.display = 'none'; return; }
    ad.removeAttribute('data-ad-closed');
    ad.style.display = 'block';
    const close = ad.querySelector('.ad-close-btn');
    if (close) {
      close.onclick = function(ev) {
        if (ev) ev.stopPropagation();
        ad.setAttribute('data-ad-closed', '1');
        ad.style.display = 'none';
      };
    }
    if (scrollToAd) {
      const scroller = ad.closest('.disease-detail-section');
      const go = function() {
        if (typeof ad.scrollIntoView === 'function') ad.scrollIntoView({ behavior: 'smooth', block: 'end' });
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
      };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(go); else setTimeout(go, 0);
    }
  }

  // Detaylı bölümün en altındaki reklamı sadece gerçek reklam varsa göster; karttan detaya basan kişiyi reklama kaydır.
  function cleanPlusText(t){t=String(t||"").trim();if(t.indexOf("+")===-1)return t;return t.split("+").map(function(x){return x.trim();}).filter(Boolean).join(". ");}
  function agSame(a,b){function norm(s){s=String(s||"");const m={"İ":"i","I":"i","ı":"i","Ş":"s","ş":"s","Ğ":"g","ğ":"g","Ü":"u","ü":"u","Ö":"o","ö":"o","Ç":"c","ç":"c"};return s.replace(/[İIıŞşĞğÜüÖöÇç]/g,function(c){return m[c]||c;}).toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").replace(/[+.!?,;:\s]/g,"").trim();}return norm(a)===norm(b);}
  function showDiseaseDetailSection() {
    // Reklam her detaylı bölümün en altındadır; gerçek reklam AdSense onayından sonra eklenecek, şimdilik gizli.
    // Detay bölümünü oluştur veya güncelle
    let detailSection = document.querySelector('.disease-detail-section');

    if (!detailSection) {
      detailSection = document.createElement('div');
      detailSection.className = 'disease-detail-section';
      detailSection.innerHTML = `
        <div class="detail-header">
          <h2 id="detail-title"></h2>
          <span class="close-detail-btn" title="Kapat">&times;</span>
        </div>
        <div class="detail-content">
          <p id="detail-description"></p>
          <div class="detail-extra" id="detail-extra"></div>
          <div class="detail-symptoms">
            <h4>Belirtiler <span class="hint">(her belirti açıklanır)</span></h4>
            <ul id="detail-symptoms-list"></ul>
          </div>
          <div class="detail-solutions">
            <h4>Çözümler <span class="hint">(her seçenek açıklanır)</span></h4>
            <div class="detail-natural"></div>
            <hr>
            <div class="detail-medical"></div>
          </div>
          <div class="detail-glossary" id="detail-glossary"></div>
          <!-- Detay sayfası sponsorlu alan: yalnızca gerçek reklam yüklendiğinde görünür. -->
          <div class="disease-ad ad-space ad-slot detail-ad-space" id="disease-ad" data-ad-slot="detail" data-ad-filled="0" role="region" aria-label="Sponsorlu alan">
            <button type="button" class="ad-close-btn" title="Reklamdan çık" aria-label="Reklamdan çık">&times;</button>
            <div class="ad-content" id="disease-ad-content"></div>
          </div>
        </div>
      `;
      document.body.appendChild(detailSection);
    }

    // Detay içeriğini doldur
    detailSection.querySelector('#detail-title').textContent = diseaseDetail.title;
    var _ddesc = detailSection.querySelector('#detail-description'); var _dttl = detailSection.querySelector('#detail-title').textContent; var _desc = diseaseDetail.description; _ddesc.textContent = (_desc && !agSame(_desc, _dttl) && _desc.indexOf('+') === -1) ? _desc : (_desc ? _desc : ''); _ddesc.textContent = cleanPlusText(_ddesc.textContent); _ddesc.style.display = _ddesc.textContent ? 'block' : 'none';

    // Başlık + açıklama için ayrıntılı açıklama bloğu
    const extraEl = detailSection.querySelector('#detail-extra'); if (extraEl) { extraEl.innerHTML=''; extraEl.style.display='none'; }

    // Belirti listesi - her belirti açıklanır
    const symptomsList = detailSection.querySelector('#detail-symptoms-list');
    symptomsList.innerHTML = diseaseDetail.symptoms.map(s => `<li class="symptom-item">${escapeHtml(s)}</li>`).join('');

    // Doğal çözüm - her seçenek açıklanır
    detailSection.querySelector('.detail-natural').innerHTML =
      `<h5 class="solution-group-title">Doğal:</h5>${renderSolutionList(diseaseDetail.naturalSol, 'Doğal')}`;

    // İlaçlı çözüm - her seçenek açıklanır
    detailSection.querySelector('.detail-medical').innerHTML =
      `<h5 class="solution-group-title">İlaçlı:</h5>${renderSolutionList(diseaseDetail.medicalSol, 'İlaçlı')}`;

    // Tüm karttaki terimler için ayrıntılı sözlük
    const glossaryEl = detailSection.querySelector('#detail-glossary');
    if (glossaryEl) {
      const combined = [diseaseDetail.title, diseaseDetail.description,
        diseaseDetail.symptoms.join(' '), diseaseDetail.naturalSol, diseaseDetail.medicalSol].join(' ');
      const allExpl = findExplanations(combined);
      // sadece tıbbi terimler; tekrarsız; tek bir bölüm; sayfa en altında
      const seen = new Set();
      const medicalOnly = allExpl.filter(f => { const k = (f.term||'').toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
      if (medicalOnly.length > 0) {
        glossaryEl.innerHTML = '<h4>Tıbbi Terimler</h4>' +
          medicalOnly.map(f => `<div class="glossary-item"><strong>${escapeHtml(f.term)}:</strong> ${escapeHtml(f.explanation)}</div>`).join('');
        glossaryEl.style.display = 'block';
      } else {
        glossaryEl.innerHTML = '';
        glossaryEl.style.display = 'none';
      }
    }

    // Reklam detaylı bölümün en altında; gerçek reklam yoksa gizli kalır, reklam varsa en alta kaydırılır.
    // standalone reklam bölümündeki çarpı
    document.querySelectorAll('.ad-space .ad-close-btn').forEach(function(btn) {
      if (btn.closest('#disease-ad')) return; // detaylı reklam çarpısı showDetailAd ile yönetilir
      btn.onclick = function(ev) { if (ev) ev.stopPropagation(); const slot = btn.closest('.ad-space'); if (slot) { slot.setAttribute('data-ad-closed', '1'); slot.style.display = 'none'; } };
    });
    // standalone reklam bölümündeki çarpı
    const adSpace = document.querySelector('#ad-space');
    if (adSpace) {
      const adSpaceClose = adSpace.querySelector('.ad-close-btn');
      if (adSpaceClose) adSpaceClose.onclick = function() { adSpace.setAttribute('data-ad-closed', '1'); adSpace.style.display = 'none'; };
    }

    // Bölümü göster
    detailSection.style.display = 'block';
    detailSection.style.position = 'fixed';
    detailSection.style.top = '0';
    detailSection.style.left = '0';
    detailSection.style.width = '100%';
    detailSection.style.height = '100%';
    detailSection.style.background = 'rgba(0,0,0,0.9)';
    detailSection.style.zIndex = '9999';
    detailSection.style.color = 'white';
    detailSection.style.padding = '2rem';
    detailSection.style.overflowY = 'auto';

    // Reklam en altta; karttan detaya basan kişi gerçek reklam varsa en alta kaydırılır, şimdilik gizli kalır.
    fillAdsenseSlot(detailSection.querySelector('#disease-ad'), 'detail');
    showDetailAd(detailSection, true);

    // Kapat düğmesi
    const closeBtn = detailSection.querySelector('.close-detail-btn');
    closeBtn.style.cssText = 'position: absolute; top: 1rem; right: 1rem; color: white; font-size: 2rem; cursor: pointer;';
    closeBtn.onclick = () => { detailSection.style.display = 'none'; };

    // Dışarı tıklayınca kapat
    detailSection.addEventListener('click', (e) => {
      if (e.target === detailSection || e.target.className === 'close-detail-btn') {
        detailSection.style.display = 'none';
      }
    });
  }


  // Hastalık kartları için olay delegasyonu (mevcut ve gelecek kartlar için çalışır)
  document.body.addEventListener('click', function(e) {
    const card = e.target.closest('.disease-card');
    if (card) {
      showDiseaseDetail(card);
    }
  });

  // Sayaç animasyonu (istatistikler için ileride eklenebilir)
  function animateCounter(element, target) {
    let current = 0;
    const increment = target / 100;
    const duration = 1500;
    const stepTime = duration / 100;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = target + (element.dataset.units || '');
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(current);
      }
    }, stepTime);
  }

  
  // ===================== Yönetici Girişi + Eksikler + Hatalar + Loglar =====================
  // Statik site; veriler kullanıcının tarayıcısında localStorage'da tutulur, sunucuya gönderilmez.
  // NOT: İstemci tarafı giriş; gerçek bir backend/güvenlik katmanı değildir, sadece görünüm kilididir.
  const EKSIK_KEY = 'eksikler';
  const HATALAR_KEY = 'hatalar';
  function isEksikHataType(t) { t = String(t || ''); return t.indexOf('eksik') === 0 || t.indexOf('hata') === 0 || t === 'tamamlandi'; }
  const LOG_KEY = 'eksik-hata-loglar';
  const TAMAMLANDI_KEY = 'tamamlandi';
  const ADMIN_KEY = 'yonetici';
  const SESSION_KEY = 'yoneticiOturum';

  function safeParse(str, fallback) { try { return JSON.parse(str); } catch (e) { return fallback; } }
  function readLS(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = safeParse(raw, fallback);
      return parsed === null ? fallback : parsed;
    } catch (e) { return fallback; }
  }
  function writeLS(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }
  function nowIso() { return new Date().toISOString(); }
  function fmtTime(iso) { try { return new Date(iso).toLocaleString('tr-TR'); } catch (e) { return ''; } }

  // ---------- Loglar ----------
  function loadLogs() { return readLS(LOG_KEY, []); }
  function renderLoglar() {
    const items = loadLogs();
    const isEksikHata = isEksikHataType;
    const renderInto = function(sel, emptySel, listItems) {
      const list = document.querySelector(sel);
      const empty = document.querySelector(emptySel);
      if (list) {
        list.innerHTML = listItems.map(it => {
          const k = it.type.indexOf('hata') === 0 ? 'hata' : (it.type.indexOf('eksik') === 0 ? 'eksik' : it.type);
          const showDone = isEksikHata(it.type);
          return '<li class="eksik-item log-item log-' + escapeHtml(it.type) + '">' +
            '<span class="eksik-time">' + escapeHtml(fmtTime(it.time)) + '</span>' +
            '<span class="log-type">[' + escapeHtml(it.type) + ']</span>' +
            '<span class="eksik-text">' + escapeHtml(it.message) + '</span>' +
            (showDone ? '<button type="button" class="log-done" title="Tamamlandı işaretle" aria-label="Tamamlandı işaretle" data-kind="' + escapeHtml(k) + '" data-msg="' + escapeHtml(it.message) + '" data-time="' + escapeHtml(it.time || '') + '">✓</button>' : '') +
          '</li>';
        }).join('');
      }
      if (empty) empty.classList.toggle('has-items', listItems.length > 0);
    };
    const normal = items.filter(it => !isEksikHata(it.type));
    const eksikHata = items.filter(it => isEksikHata(it.type));
    renderInto('#log-list', '#log-empty', normal);                                  // Genel Loglar
    renderInto('#eksik-hatalar-log-list', '#eksik-hatalar-log-empty', eksikHata);   // Eksik ve Hatalar Logu
  }
  function logEvent(type, message) {
    const items = loadLogs();
    items.unshift({ type: type, message: message, time: nowIso() });
    // son 500 logu tut
    writeLS(LOG_KEY, items.slice(0, 500));
    renderLoglar();
  }
  const logClearBtn = document.querySelector('#log-clear');
  if (logClearBtn) {
    logClearBtn.addEventListener('click', function() {
      // sadece GENEL logları sil; Eksik ve Hatalar Logu (eksik/hata/tamamlandi) korunur
      const kept = loadLogs().filter(function(it) { return isEksikHataType(it.type); });
      writeLS(LOG_KEY, kept);
      renderLoglar();
      logEvent('log-temizle', 'Genel loglar temizlendi');
    });
  }

  // ayrı temizleme: Eksik ve Hatalar Logu'nu temizle (genel loglar + tamamlandı korunur)
  const eksikHatalarLogClearBtn = document.querySelector('#eksik-hatalar-log-clear');
  if (eksikHatalarLogClearBtn) {
    eksikHatalarLogClearBtn.addEventListener('click', function() {
      const kept = loadLogs().filter(function(it) { return !isEksikHataType(it.type); });
      writeLS(LOG_KEY, kept);
      renderLoglar();
    });
  }

  // ayrı temizleme: Tamamlandı kısmını temizle
  const tamamlandiClearBtn = document.querySelector('#tamamlandi-clear');
  if (tamamlandiClearBtn) {
    tamamlandiClearBtn.addEventListener('click', function() {
      writeLS(TAMAMLANDI_KEY, []);
      renderTamamlandi();
    });
  }

  // ---------- Eksikler ----------
  function loadList(key) { return readLS(key, []); }
  function renderSimpleList(key, listSel, emptySel, kind) {
    const list = document.querySelector(listSel);
    const empty = document.querySelector(emptySel);
    if (!list) return;
    const items = loadList(key);
    list.innerHTML = items.map((it, idx) =>
      '<li class="eksik-item">' +
        '<span class="eksik-text">' + escapeHtml(it.text) + '</span>' +
        '<span class="eksik-time">' + escapeHtml(fmtTime(it.time)) + '</span>' +
        '<button type="button" class="eksik-done" data-kind="' + kind + '" data-idx="' + idx + '" title="Tamamlandı işaretle" aria-label="Tamamlandı işaretle">✓ Tamamlandı</button>' +
        '<button type="button" class="eksik-del" data-kind="' + kind + '" data-idx="' + idx + '" title="Sil" aria-label="Sil">&times;</button>' +
      '</li>'
    ).join('');
    if (empty) empty.classList.toggle('has-items', items.length > 0);
  }
  function renderTamamlandi() {
    const list = document.querySelector('#tamamlandi-list');
    const empty = document.querySelector('#tamamlandi-empty');
    if (!list) return;
    const items = loadList(TAMAMLANDI_KEY);
    list.innerHTML = items.map(it =>
      '<li class="eksik-item tamamlandi-item">' +
        '<span class="eksik-text">' + escapeHtml(it.text) + '</span>' +
        '<span class="log-type">[' + escapeHtml(it.kind === 'hata' ? 'hata' : 'eksik') + ']</span>' +
        '<span class="eksik-time">' + escapeHtml(fmtTime(it.doneTime || it.time)) + '</span>' +
        
      '</li>'
    ).join('');
    if (empty) empty.classList.toggle('has-items', items.length > 0);
  }
  function renderEksikler() { renderSimpleList(EKSIK_KEY, '#eksik-list', '#eksik-empty', 'eksik'); }
  function renderHatalar() { renderSimpleList(HATALAR_KEY, '#hatalar-list', '#hatalar-empty', 'hata'); }

  function wireForm(formSel, inputSel, key, kind, renderFn, logLabel) {
    const form = document.querySelector(formSel);
    if (!form) return;
    form.addEventListener('submit', function(e) {
      e.preventDefault();                 // sayfa yenilenmez
      e.stopPropagation();
      const inputEl = document.querySelector(inputSel) || form.querySelector('textarea,input');
      if (!inputEl) return;
      const raw = inputEl.value || '';
      const text = raw.trim();            // boşlukları temizle
      if (!text) return;                  // boş gönderilmez
      try {
        const items = loadList(key);
        items.unshift({ text: text, time: nowIso() });
        writeLS(key, items);              // kayıt olur
      } catch (err) { try { console.error(err); } catch (_) {} }
      inputEl.value = '';                 // mesaj yazım yeri HEMEN silinir
      try { renderFn(); } catch (err) { try { console.error(err); } catch (_) {} } // liste yenilenir
      try { logEvent(kind, logLabel + ': ' + text); } catch (err) { try { console.error(err); } catch (_) {} } // log düşer
      try {
        var fb = document.querySelector(kind === 'hata' ? '#hatalar-feedback' : '#eksik-feedback');
        if (fb) {
          fb.textContent = 'Mesajınız alındı; en kısa sürede incelenip sorun çözülecek.';
          clearTimeout(fb._feedbackTimer); // önceki sayaçı sıfırla
          fb._feedbackTimer = setTimeout(function() { fb.textContent = ''; }, 3000); // 3 saniye sonra silinir
        }
      } catch (_) {} // kişiye bilgi mesajı
      inputEl.value = '';                 // tekrar temizle
      try { inputEl.focus(); } catch (_) {} // direkt tekrar yazılabilir
      // cooldown / rate-limit / timer / süre YOK
    });
  }
  wireForm('#eksik-form', '#eksik-input', EKSIK_KEY, 'eksik', renderEksikler, 'Eksik gönderildi');
  wireForm('#hatalar-form', '#hatalar-input', HATALAR_KEY, 'hata', renderHatalar, 'Hata gönderildi');

  // işaret: sorun düzeltildi -> Tamamlandı kısmına geçer
  function markTamamlandi(kind, idx) {
    if (isNaN(idx)) return;
    const key = kind === 'hata' ? HATALAR_KEY : EKSIK_KEY;
    const items = loadList(key);
    const removed = items[idx];
    if (!removed) return;
    items.splice(idx, 1);
    writeLS(key, items);
    const done = loadList(TAMAMLANDI_KEY);
    done.unshift({ text: removed.text, kind: kind === 'hata' ? 'hata' : 'eksik', time: removed.time, doneTime: nowIso() });
    writeLS(TAMAMLANDI_KEY, done);
    if (kind === 'hata') renderHatalar(); else renderEksikler();
    renderTamamlandi();
    
  }

  // eksik ve hata logarındaki tik: tamamlandı kısmına geçer + log düşer
    function markLogTamamlandi(kind, message, time) {
    const k = String(kind || '').indexOf('hata') === 0 ? 'hata' : 'eksik';
    const msg = message || '';
    // eksik ve hata logarından silinir.
    try {
      const logs = loadLogs();
      let removed = false;
      const kept = logs.filter(function(it) {
        if (!removed && isEksikHataType(it.type)) {
          const timeMatch = !time || it.time === time;
          const msgMatch = (it.message || '') === msg;
          const kindMatch = it.type === kind || it.type === k || it.type.indexOf(k) === 0;
          if (timeMatch && msgMatch && kindMatch) { removed = true; return false; }
        }
        return true;
      });
      writeLS(LOG_KEY, kept);
    } catch (err) { try { console.error(err); } catch (_) {} }
    // tamamlandı loguna geçer.
    try {
      const done = loadList(TAMAMLANDI_KEY);
      done.unshift({ text: msg, kind: k, time: time || nowIso(), doneTime: nowIso() });
      writeLS(TAMAMLANDI_KEY, done);
    } catch (err) { try { console.error(err); } catch (_) {} }
    try { renderTamamlandi(); } catch (err) { try { console.error(err); } catch (_) {} }
    try { renderLoglar(); } catch (err) { try { console.error(err); } catch (_) {} }
  }

  (function() {
    const ekLog = document.querySelector('#eksik-hatalar-log-list');
    if (ekLog) ekLog.addEventListener('click', function(e) {
      const btn = e.target && e.target.closest ? e.target.closest('.log-done') : null;
      if (!btn) return;
      e.preventDefault(); e.stopPropagation();
      markLogTamamlandi(btn.getAttribute('data-kind'), btn.getAttribute('data-msg') || btn.textContent || '', btn.getAttribute('data-time') || '');
    });
  })();

  // silme (event delegation on lists)
  ['#eksik-list', '#hatalar-list'].forEach(sel => {
    const list = document.querySelector(sel);
    if (!list) return;
    list.addEventListener('click', function(e) {
      const done = e.target.closest('.eksik-done');
      if (done) { markTamamlandi(done.getAttribute('data-kind'), parseInt(done.getAttribute('data-idx'), 10)); return; }
      const btn = e.target.closest('.eksik-del');
      if (!btn) return;
      const idx = parseInt(btn.getAttribute('data-idx'), 10);
      const kind = btn.getAttribute('data-kind');
      const key = kind === 'hata' ? HATALAR_KEY : EKSIK_KEY;
      const items = loadList(key);
      if (!isNaN(idx)) {
        const removed = items[idx];
        items.splice(idx, 1);
        writeLS(key, items);
        if (kind === 'hata') renderHatalar(); else renderEksikler();
        logEvent(kind + '-sil', (kind === 'hata' ? 'Hata silindi' : 'Eksik silindi') + (removed ? ': ' + removed.text : ''));
      }
    });
  });

    // ---------- Yönetici (sadece şifre + kısayol Ctrl+Shift+L) ----------
  // Statik site; şifre kullanıcının tarayıcısında localStorage'da tutulur, sunucuya gönderilmez.
  const ADMIN_PASS_KEY = 'adminPass';
  const SHORTCUT_LABEL = 'Ctrl + Shift + L';

  let adminSession = false;
  function getAdminPass() { try { return localStorage.getItem(ADMIN_PASS_KEY) || ''; } catch (e) { return ''; } }
  function setAdminPass(pw) { try { localStorage.setItem(ADMIN_PASS_KEY, pw); } catch (e) {} }
  function isAdminLoggedIn() { return adminSession === true; }
  function setAdminLoggedIn(v) { adminSession = !!v; }

  function showAdmin() {
    document.body.classList.add('is-admin');
    renderEksikler(); renderHatalar(); renderTamamlandi(); renderLoglar();
    const st = document.querySelector('#admin-status');
    if (st) st.textContent = 'Yönetici girişi aktif.';
  }
  function hideAdmin() {
    document.body.classList.remove('is-admin');
    const st = document.querySelector('#admin-status');
    if (st) st.textContent = '';
  }

  // Kısayol Ctrl+Shift+L (veya Cmd+Shift+L): şifre gir -> yönetici
  function adminLoginPrompt() {
    if (isAdminLoggedIn()) { showAdmin(); return; }
    const hadPass = !!getAdminPass();
    if (!hadPass) {
      const newPw = window.prompt('İlk kez yönetici şifresi belirleyin (sadece şifre):');
      if (!newPw) { logEvent('giris-basarisiz', 'Şifre girilmedi'); return; }
      setAdminPass(newPw);
      logEvent('yonetici-sifre', 'Yönetici şifresi ayarlandı');
      setAdminLoggedIn(true);
      logEvent('giris', 'Yönetici girişi');
      showAdmin();
      return;
    }
    const entered = window.prompt('Yönetici şifresi:');
    if (!entered) { logEvent('giris-basarisiz', 'Şifre girilmedi'); return; }
    if (entered === getAdminPass()) {
      setAdminLoggedIn(true);
      logEvent('giris', 'Yönetici girişi');
      showAdmin();
    } else {
      logEvent('giris-basarisiz', 'Hatalı yönetici şifresi');
      try { window.alert('Şifre hatalı.'); } catch (e) {}
    }
  }

  document.addEventListener('keydown', function(e) {
    const key = (e.key || '').toLowerCase();
    const isL = key === 'l' || e.code === 'KeyL';
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && isL) {
      e.preventDefault();
      adminLoginPrompt();
    }
  });

  // Çıkış kısayolu ile kapatma da desteklenir: Ctrl+Shift+L tekrar -> zaten admin; ayrı çıkış:
  // (opsiyonel) Ctrl+Shift+Q ile çıkış
  document.addEventListener('keydown', function(e) {
    const key = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (key === 'q' || e.code === 'KeyQ')) {
      e.preventDefault();
      if (isAdminLoggedIn()) { logEvent('cikis', 'Yönetici çıkışı'); setAdminLoggedIn(false); hideAdmin(); }
    }
  });

  // başlangıç
  hideAdmin(); // siteden çıkıp girince normal siteye girmiş gibi; oturum kalıcı değil
  logEvent('site-giris', 'Siteye giriş');
});

// reklam çarpıları (tüm bölmeler)
document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.ad-space .ad-close-btn').forEach(function(btn) {
    btn.addEventListener('click', function() { const slot = btn.closest('.ad-space'); if (slot) { slot.setAttribute('data-ad-closed', '1'); slot.style.display = 'none'; } });
  });
});

// dağıtılmış reklam çarpıları
document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.ad-space.ad-slot .ad-close-btn, .ad-space .ad-close-btn').forEach(function(btn) {
    btn.addEventListener('click', function() { const slot = btn.closest('.ad-space'); if (slot) { slot.setAttribute('data-ad-closed', '1'); slot.style.display = 'none'; } });
  });
});
