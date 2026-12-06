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
  // Yazılan bilgilerde geçen terimlerin Türkçe açıklamaları. Örn: "Ayna terapisi : ..."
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
    ['Ayna terapisi', 'Özel hazırlık gerekmez; bir ayna ve güvenli bir alan yeterli.',
      ['1. Ampute veya kısıtlı tarafın daha sağlam tarafını aynanın önüne koy.','2. Aynaya bak ve sağlam tarafı hareket ettirirken aynaya bak.','3. Aynaya bakıldığını hissettir; ağrılı tarafı kademeli hareket ettir.','4. Günlük tekrarla; önce hareketi hayal et, sonra gerçekleştir.'],
      'Genellikle günde 15-30 dk, 4-6 hafta düzenli; kronik ağrıda uzatılabilir.'],
    ['Kademeli motor imgeleme', 'Özel hazırlık gerekmez; sakin bir ortam ve rehber (fizyoterapist) önerilir.',
      ['1. Önce ağrılı tarafı sadece hareket ettirmeyi hayal et.','2. Sonra hareketi gerçekten yapmadan düşün.','3. Ardından kademeli olarak gerçekten hareket ettir.','4. Düzenli tekrarla; her aşamada korkuyu azalt.'],
      'Haftalarca düzenli; bir programda 4-8 hafta.'],
    ['Farkındalık', 'Sakin bir yer; gözleri kapatmak; özel araç gerekmez.',
      ['1. Nefes alıp verirken dikkat et.','2. Beden hislerini yargısız fark et.','3. Düşünceleri gelip geçici olarak kabul et.','4. Dikkati dağılınca nefese geri dön.'],
      'Günde 10-20 dk, kronik sürekli.'],
    ['Meditasyon', 'Sessiz yer; bir meditasyon rehberi/uygulama opsiyonel.',
      ['1. Konforlu otur/yat.','2. Nefese veya bir odak kelimeye dikkat et.','3. Aklın dağıldığında yargısız geri dön.','4. Süreyi kademeli artır.'],
      'Günde 10-30 dk, en az 4-8 hafta.'],
    ['Isı uygulaması', 'Sıcak su torbası, ısı pedi veya sıcak banyo; su sıcaklığını test et. Hazırlık: ısıt ve sar.',
      ['1. Bölgeye ısıyı uygula.','2. 15-20 dk beklet.','3. Kaldır, hareket et/ger.','4. Gerekirse tekrarla.'],
      'Ağrılı süre boyunca günde 2-3 kez; günde 30-60 dk.'],
    ['Buz uygulaması', 'Buz küpü/buzluk + temiz havlu veya buz paketi; doğrudan cilde uygulama yapma. Hazırlık: buzu havluya sar.',
      ['1. Havluya sarılı buzu bölgeye koy.','2. 15-20 dk bırak (daha uzun tutma!).','3. Kaldır, bir mola ver.','4. Akut sorunda tekrarla.'],
      'Akut dönemde 15-20 dk, birkaç saat arayla; ilk 48-72 saat.'],
    ['Kompres', 'Islak/sıcak veya soğuk bez + kase; sıkıştırma hafif. Hazırlık: bezi ıslat/ısıt veya buz sar.',
      ['1. Bezi hazırla (sıcak/soğuk).','2. Bölgeye koy.','3. Birkaç dk bırak.','4. Gerekirse tekrarla.'],
      'Birkaç dakika; günde birkaç kez.'],
    ['Germe', 'Kasınızı ısıtın; ağrısız kadar ger; sert hareket yapma. Özel araç gerekmez.',
      ['1. Kası hafifçe ısıt.','2. Kademeli ger.','3. Pozisyonu 15-30 sn tut.','4. Nazikçe çöz; tekrarla.'],
      'Günde 2-3 kez; haftalarca.'],
    ['Düzenli egzersiz', 'Uygun ayakkabı; kademeli başla; ağrı sınırına dikkat. Özel hazırlık gerekmez.',
      ['1. Hafif ısınma.','2. Kademeli hareket.','3. Önerilen süre tut.','4. Soğuma/germe.'],
      'Haftada 3-5 kez, 30-60 dk; uzun vadeli.'],
    ['Egzersiz', 'Kondisyona göre; kademeli; profesyonel rehberlik. Hazırlık gerekmez.',
      ['1. Isın.','2. Hareketi yap.','3. Formu koru.','4. Soğuma.'],
      'Programına göre; düzenli.'],
    ['Stres yönetimi', 'Sakin alan; teknik seç; düzenli zaman ayır. Hazırlık gerekmez.',
      ['1. Tetikleyiciyi belirle.','2. Nefes/meditasyon/yürüyüş uygula.','3. Rutin oluştur.','4. Gerekirse destek al.'],
      'Günde 10-20 dk; uzun süre.'],
    ['Ergonomik duruş', 'Ayaklar yere; dizler 90°; ekran göz hizası; bel desteği. Kurulum yap.',
      ['1. Çalışma alanını ayarla.','2. Duruşu kontrol et.','3. Her saatte kalkıp hareket et.','4. Düzenli germe.'],
      'Sürekli; her saat mola.'],
    ['Fizyoterapi', 'Fizyoterapistle değerlendirme; kişiselleştirilmiş program. Hazırlık: seansa gel.',
      ['1. Değerlendirme.','2. Program uygulama.','3. Ev egzersizi.','4. İlerleme kontrolü.'],
      'Program göre; haftalık seans + ev.'],
    ['Fizik tedavi', 'Rehabilitasyon değerlendirmesi. Hazırlık gerekmez.',
      ['1. Değerlendirme.','2. Tedavi.','3. Ev egzersizi.','4. İzlem.'],
      'Program göre.'],
    ['Akupunktur', 'Lisanslı uzman; temiz ortam; gevşek kıyafet. Hazırlık: sadece ol.',
      ['1. Görüşme.','2. İğneler yerleştirilir.','3. 20-30 dk kalın.','4. Program tekrarı.'],
      'Haftada 1, 4-10 seans.'],
    ['Masaj', 'Güvenilir uzman; gevşek kıyafet; hidrasyon. Hazırlık: bilgi ver.',
      ['1. Pozisyon.','2. Masaj uygulanır.','3. Dinlenme.','4. Su tüket.'],
      'Haftada 1-4; program.'],
    ['Osteopati', 'Lisanslı osteopat; gevşek kıyafet. Hazırlık gerekmez.',
      ['1. Değerlendirme.','2. Manuel teknik.','3. Ev önerisi.','4. İzlem.'],
      'Program göre.'],
    ['Pilates', 'Mat/ekipman; kademeli; rehberlik. Hazırlık gerekmez.',
      ['1. Isınma.','2. Kontrollü hareket.','3. Nefes koordinasyonu.','4. Soğuma.'],
      'Haftada 2-3; 30-60 dk.'],
    ['Yoga', 'Konforlu kıyafet; kademeli; sert hareket yok. Hazırlık gerekmez.',
      ['1. Nefes.','2. Germe/asana.','3. Kontrol.','4. Savasana.'],
      'Haftada 2-5; 20-60 dk.'],
    ['Köpük rulo', 'Köpük rulo + kıyafet; kendin veya rehber. Hazırlık gerekmez.',
      ['1. Kası ısıt.','2. Rulo üzerinde yuvarla.','3. Gergin noktada bekle.','4. Nazikçe devam.'],
      'Günde 5-10 dk; antrenman sonrası.'],
    ['Kuru iğne', 'Lisanslı uzman; temiz. Hazırlık gerekmez.',
      ['1. Tetik nokta bul.','2. İğne yerleştir.','3. Bekle/düz.','4. Tekrarla.'],
      'Program göre; haftalık.'],

    // ---- Besin destekleri / doğal ilaçlar (hazırlık + kullanım + süre) ----
    ['Omega-3', 'Balık yağı/karın, çevreye duyarlı kaynak; günlük alın. Vegan: alg. Hazırlık: kapsül al veya balık pişir.',
      ['1. Kaynağı seç (balık/alg/kapsül).','2. Yemekle al.','3. Günde belirtilen doz.','4. Düzenli.'],
      'Günde 1-2 g/doz; haftalarca/aylarca.'],
    ['Omega-3 yağ asidi', 'Balık yağı, balık, çevreye duyarlı kapsül; günlük. Hazırlık: kapsül/yemek.',
      ['1. Kaynağı seç.','2. Yemekle.','3. Doz.','4. Düzenli.'],
      'Günde 1-2 g; uzun süre.'],
    ['Magnezyum', 'Magnezyum glisinat/sitrat; su içme; yemekle. Hazırlık gerekmez.',
      ['1. Form seç.','2. Yemekle al.','3. Su tüket.','4. Günde bir.'],
      'Doza göre; gece; uzun süre.'],
    ['Kalsiyum', 'Süt/kalsiyum tableti; D vitamini ile. Hazırlık gerekmez.',
      ['1. Kaynağı seç.','2. Bölünüp al.','3. Su.','4. Düzenli.'],
      'Doza göre; bölünerek.'],
    ['Vitamin D', 'D3 + K2; güneş; yemekle. Hazırlık gerekmez.',
      ['1. Güneş/doz.','2. Yemekle.','3. Düzenli.','4. Kan kontrolü.'],
      'Doza göre; uzun süre.'],
    ['D vitamini', 'D3; güneş; yemekle. Hazırlık gerekmez.',
      ['1. Kaynağı seç.','2. Yemekle.','3. Düzenli.','4. Kontrol.'],
      'Doza göre.'],
    ['Kurkuma', 'Kurkuma tozu + siyah/biber + yağ; veya kapsül. Su içme.',
      ['1. Tozu seç.','2. Biber + yağ ekle.','3. İçecek/yemek.','4. Su.'],
      'Doza göre; düzenli.'],
    ['Zencefil', 'Taze/toz zencefil; sıcak içecek; su; bal. Hazırlık: rendele/kaynat.',
      ['1. Zencefili rendele.','2. Sıcak su + bal.','3. İç.','4. Gerekirse tekrar.'],
      'Günde 1-2; gerektiği kadar.'],
    ['Boswellia', 'Kapsül; yemekle. Hazırlık gerekmez.',
      ['1. Kapsül seç.','2. Yemekle.','3. Düzenli.','4. İzlem.'],
      'Doza göre; haftalarca.'],
    ['Glukozamin', 'Sülfat; kondroitin ile; yemekle. Hazırlık gerekmez.',
      ['1. Form seç.','2. Yemekle.','3. Düzenli.','4. Süre.'],
      'Doza göre; aylarca.'],
    ['Kondroitin', 'Glukozamin ile; yemekle. Hazırlık gerekmez.',
      ['1. Form seç.','2. Yemekle.','3. Düzenli.','4. Süre.'],
      'Doza göre; aylarca.'],
    ['Alfa lipoik', 'Kapsül; yemekle; su. Hazırlık gerekmez.',
      ['1. Kapsül seç.','2. Yemekle.','3. Düzenli.','4. İzlem.'],
      'Doza göre; düzenli.'],
    ['Riboflavin', 'B2 vitamini; yemekle; günlük. Hazırlık gerekmez.',
      ['1. Kaynağı seç.','2. Yemekle.','3. Günde bir.','4. Düzenli.'],
      'Doza göre.'],
    ['C vitamini', 'Vitamin C; yemekle; günlük. Hazırlık gerekmez.',
      ['1. Kaynağı seç.','2. Yemekle.','3. Günde.','4. Düzenli.'],
      'Doza göre.'],
    ['Melatonin', 'Düşük doz; uykudan önce; karanlık. Hazırlık gerekmez.',
      ['1. Doz seç.','2. Uykudan 30-60 dk önce.','3. Karanlık.','4. Düzenli.'],
      'Kısa süre; uyku.'],
    ['Karanfil', 'Karanfil yağı/diş; yerel. Hazırlık: damla.',
      ['1. Karanfili damla.','2. Bölgeye/dişe.','3. Kısa süre.','4. Su.'],
      'Birkaç dakika; gerektiği kadar.'],
    ['Tuzlu su', 'Tuz + su; çalkalama/yıkama. Hazırlık: suya tuz karıştır.',
      ['1. Suya tuz karıştır.','2. Çalkala/yıka.','3. Dur.','4. Tekrarla.'],
      'Günde birkaç; gerektiği kadar.'],
    ['Oksijen terapisi', 'Saf oksijen; sağlayıcı. Hazırlık gerekmez.',
      ['1. Maske/örtü.','2. Oksijen ver.','3. İzlem.','4. Dur.'],
      'Atağa göre kısa.'],
    ['PRP', 'Kendi kanından; doktor; enjeksiyon. Hazırlık: kan alınır.',
      ['1. Kan alınır.','2. Santrifüj.','3. Enjeksiyon.','4. İzlem.'],
      'Program; birkaç seans.'],
    ['Trombositten zengin plazma', 'Kendi kanından; doktor; enjeksiyon. Hazırlık: kan.',
      ['1. Kan.','2. Santrifüj.','3. Enjeksiyon.','4. İzlem.'],
      'Program.'],
    ['Lidokain', 'Krem/plaster; yerel; cilt temiz. Hazırlık gerekmez.',
      ['1. Bölgeyi temizle.','2. Uygula.','3. Bekle.','4. Kaldır.'],
      'Doza göre.'],
    ['Lidokain krem', 'Krem; yerel. Hazırlık gerekmez.',
      ['1. Temizle.','2. Sür.','3. Bekle.','4. Kaldır.'],
      'Doza göre.'],
    ['Kapsaisin', 'Kapsaisin krem; yerel; ilk yanma. Hazırlık gerekmez.',
      ['1. Temizle.','2. Sür.','3. İlk yanma bekle.','4. El yıka.'],
      'Doza göre; düzenli.'],
    ['Atel', 'Doktor uygular; dinlenme. Hazırlık gerekmez.',
      ['1. Uygula.','2. Temizle.','3. Dinlen.','4. Kontrol.'],
      'İyileşmeye kadar.'],
    ['Ortez', 'Uygun ortez; doktor. Hazırlık gerekmez.',
      ['1. Seç.','2. Tak.','3. Kademeli kullan.','4. Kontrol.'],
      'Program.'],
    ['Gece plağı', 'Diş hekimi; ölçü; gece. Hazırlık: ölçü.',
      ['1. Ölçü.','2. Plağı al.','3. Gece tak.','4. Temizle.'],
      'Gece; sürekli.'],
    ['Botulinum toksin', 'Doktor; enjeksiyon. Hazırlık gerekmez.',
      ['1. Değerlendirme.','2. Enjeksiyon.','3. Etki bekle.','4. İzlem.'],
      'Aylarca; tekrar.'],
    ['Botoks', 'Doktor; enjeksiyon. Hazırlık gerekmez.',
      ['1. Değerlendirme.','2. Enjeksiyon.','3. Etki.','4. Tekrar.'],
      'Aylarca.'],
    ['Tuzlu su ile çalkalama', 'Tuz + su. Hazırlık karıştır.',
      ['1. Karıştır.','2. Çalkala.','3. Dur.','4. Tekrar.'],
      'Günde birkaç.'],

    // ---- Gündelik natural items ----
    ['Buz', 'Buz + havlu. Hazırlık sar.',
      ['1. Sar.','2. Uygula.','3. 15-20 dk.','4. Tekrarla.'],
      'Akut 48-72 saat.'],
    ['Buzlu kompres', 'Buz + havlu. Hazırlık sar.',
      ['1. Sar.','2. Uygula.','3. 15-20.','4. Tekrar.'],
      'Akut.'],
    ['Soğuk kompres', 'Buz + havlu. Hazırlık sar.',
      ['1. Sar.','2. Uygula.','3. 15-20.','4. Tekrar.'],
      'Akut.'],
    ['Sıcak kompres', 'Sıcak bez/su. Hazırlık.',
      ['1. Hazırla.','2. Uygula.','3. 15-20.','4. Tekrar.'],
      'Birkaç kez.'],
    ['Dinlenme', 'Sessiz; dur; uyku. Hazırlık gerekmez.',
      ['1. Dur.','2. Konfor.','3. Dinlen.','4. Kademeli.'],
      'Gerektiği kadar.'],
    ['Sıvı', 'Su/içecek. Hazırlık gerekmez.',
      ['1. Su tüket.','2. Düzenli.','3. Elektrolit.','4. İzlem.'],
      'Günde yeterli.'],
    ['Su', 'Temiz su. Hazırlık gerekmez.',
      ['1. Su tüket.','2. Düzenli.','3. İzlem.','4. Uyku.'],
      'Günde.'],
    ['Uyku hijyeni', 'Karanlık; serin; rutin. Hazırlık.',
      ['1. Rutin.','2. Karanlık.','3. Serin.','4. Ekran kes.'],
      'Her gece.'],
  ].map(([term, prep, steps, duration, visual]) => ({ term, key: normalizeText(term), prep, steps, duration, visual }));



  const AG_EXTRA_REMEDY = [{"term":"Hastalıktan kaçınma","key":"kacinma","prep":"Tetikleyiciyi belirle; ev/iş ortamında bul; eldiven, maske, havalandırma, nem kontrolü, temizlik; alerjen/kimya/koku/tuzak uzak tut.","steps":["1. Tetikleyiciyi (alerjen/kimya/koku/ısı/soğuk/besin/ilaç) tespit et.","2. Bilinen kaynağı kaldır.","3. Koruyucu kullan (eldiven, maske, HEPA, nem kesici, havalandırma).","4. Günlük temizlik; kesinlikle kaçın; kötüleşmede hekime danış."],"duration":"Sürekli; her gün; kötüleşmede doktora danış."},{"term":"kart","key":"kart","prep":"Alerji/anafilaksi kartını hazırla; ad, alerjen, reaksiyon, ilaç (adrenalin enjektörü), acil numara, hekim; yanında taşı.","steps":["1. Ad + alerjen + geçmiş reaksiyon yaz.","2. Kullandığın/önerilen ilacı (adrenalin enjektörü dahil) ekle.","3. Acil numara + hekim bilgisi koy.","4. Cüzdan/telefonda sakla; hekime/erişenlere göster."],"duration":"Her zaman yanında; sürekli."},{"term":"kas güçlendirme","key":"kas guclendirme","prep":"Kondisyona göre; kademeli; form; ısınma; soğuma; günde en çok bir kas grubu; direnç (ağırlık/elastik/çanta).","steps":["1. 5-10 dk ısınma.","2. Kas grubunu seç; 8-12 tekrar, 2-3 set.","3. Kontrollü tempo; nefes kesme; formu koru.","4. Soğuma + germe; 48 saat dinlenme; kötüleşmede bırak."],"duration":"Haftada 2-3 gün; 4-12 hafta."},{"term":"kas zayıflık","key":"kas zayiflik","prep":"Kademeli direnç + protein + D vitamini + dinlenme; ağrılı tarafı nazikçe.","steps":["1. Küçük hareketle başla.","2. Hafif direnç (8-10 tekrar, 2 set).","3. Protein + su.","4. Dinlenme; kötüleşmede dur."],"duration":"Haftada 2-3; aylarca."},{"term":"diyet","key":"diyet","prep":"Besin takibi; tetikleyici kaçın; dengeli öğün; alerjen/gluten/laktoz/diğer kısıtlamaları not al.","steps":["1. Ne yediğini/sattığını not al.","2. Tetikleyici/besini çıkar.","3. Dengeli öğün (protein+lif+su).","4. Etkiyi izle; kötüleşmede hekime danış."],"duration":"Sürekli; değerlendirme."},{"term":"stres","key":"stres","prep":"Stres yönetimi: sakin alan, nefes, meditasyon, uyku, molalar.","steps":["1. Tetikleyiciyi belirle.","2. Nefes egzersizi (4-4-6).","3. Kısa mola/yürüyüş/meditasyon.","4. Rutin + uyku."],"duration":"Günde 10-20 dk; sürekli."},{"term":"uyku","key":"uyku","prep":"Uyku hijyeni: karanlık, serin, sabit saat, ekran kes, rutin.","steps":["1. Sabit uyku/uyanma.","2. Karanlık + serin.","3. Ekranı kes; kafein azalt.","4. Rahatlatıcı rutin."],"duration":"Her gece 7-9 saat."},{"term":"sıvı","key":"sivi","prep":"Su/içecek; dehidrasyonu önle; elektrolit dengesi.","steps":["1. Su tüket.","2. Kusma/işhalde elektrolit.","3. Alkol/kafein azalt.","4. İşe/yolculuğa su al."],"duration":"Günde yeterli; ihtiyaca göre."},{"term":"dinlenme","key":"dinlenme","prep":"Aktiviteyi azalt; sakin; dinlen; kötüleşmede dur.","steps":["1. Aktiviteyi durdur.","2. Rahat pozisyon.","3. Isı/soğuk uygula.","4. Kademeli dön."],"duration":"İyileşene kadar; kademeli."},{"term":"buz","key":"buz","prep":"Buzu havluya sar; doğrudan cilde değil; 15-20 dk; kaldır; akut dönem.","steps":["1. Buzu havluya sar.","2. 15-20 dk uygula.","3. Kaldır; mola.","4. Tekrarla; akut 48-72 saat."],"duration":"15-20 dk; birkaç saat arayla."},{"term":"ısı","key":"isi","prep":"Sıcak su torbası/sıcak banyo; 15-20 dk; kaldır; hareket ettir; sıcaklığı test et.","steps":["1. Sıcaklığı test et.","2. 15-20 dk uygula.","3. Kaldır; hareket/germe.","4. Gerekirse tekrarla."],"duration":"Birkaç kez; ağrılı süre."},{"term":"germe","key":"germe","prep":"Kası ısıt; ağrısız kadar ger; 15-30 sn tut; nazikçe çöz; sert hareket yok.","steps":["1. Kası hafifçe ısıt.","2. Kademeli ger.","3. 15-30 sn tut.","4. Çöz; tekrarla; kötüleşmede dur."],"duration":"Günde 2-3; haftalarca."},{"term":"hareket","key":"hareket","prep":"Kademeli; form; ısınma; soğuma; ağrı sınırına dikkat; dinlenme.","steps":["1. Isın.","2. Kontrollü hareket.","3. Formu koru; ağrıyı izle.","4. Soğuma + germe."],"duration":"Program göre; düzenli."},{"term":"egzersiz","key":"egzersiz","prep":"Kondisyona göre; kademeli; form; ısınma; soğuma; dinlenme.","steps":["1. Isınma.","2. Önerilen hareket; set/tekrar.","3. Form; ağrıyı izle.","4. Soğuma + germe."],"duration":"Program göre."},{"term":"yoga","key":"yoga","prep":"Konforlu kıyafet; nefes; nazik; ağrısız kadar; kademeli.","steps":["1. Nefes.","2. Nazik poz; tut.","3. Kontrol; ağrı yok.","4. Gevşeme."],"duration":"Haftada 2-5; 20-60 dk."},{"term":"masaj","key":"masaj","prep":"Güvenilir uzman; bilgi ver; hidrasyon; gevşek kıyafet.","steps":["1. Bilgi ver.","2. Pozisyon.","3. Masaj.","4. Su tüket; dinlen."],"duration":"Haftada 1-4; program."},{"term":"fizik tedavi","key":"fizik tedavi","prep":"Rehabilitasyon değerlendirmesi; kişiselleştirilmiş; ev egzersizi.","steps":["1. Değerlendirme.","2. Tedavi.","3. Ev egzersizi.","4. İzlem."],"duration":"Program."},{"term":"fizyoterapi","key":"fizyoterapi","prep":"Fizyoterapistle değerlendirme; kişiselleştirilmiş; ev egzersizi.","steps":["1. Değerlendirme.","2. Seans.","3. Ev egzersizi.","4. İlerleme."],"duration":"Haftalık + ev."},{"term":"akupunktur","key":"akupunktur","prep":"Lisanslı; temiz; gevşek kıyafet; bilgi ver.","steps":["1. Görüşme.","2. İğneler.","3. 20-30 dk.","4. Program."],"duration":"Haftada 1; 4-10 seans."},{"term":"pacing","key":"pacing","prep":"Aktivite pacingi: az/çok sürdürmek yerine belirli süre + mola; enerji bütçesi.","steps":["1. Enerji bütçesi belirle.","2. Aktivite + mola.","3. Kötüleşmeyi ölç.","4. Kademeli."],"duration":"Sürekli; düzenli."},{"term":"cbt","key":"cbt","prep":"Bilişsel davranışçı terapi (CBT): düşünce/davranış; uzman.","steps":["1. Tetikleyici/düşünce.","2. Yeniden çerçeve.","3. Davranış planı.","4. Pratik; izlem."],"duration":"Program."},{"term":"kart, kaçınma","key":"kart, kacinma","prep":"Kaçınma + kart; tetikleyici kaçın; kart.","steps":["1. Tetikleyici kaçın.","2. Kart hazırla.","3. Koruyucu.","4. Hekime göster."],"duration":"Sürekli."}];
  NATURAL_REMEDY.push.apply(NATURAL_REMEDY, AG_EXTRA_REMEDY);

  // Bir doğal çözüm öğesi için hazırlık + kullanım aşamaları + süre
  function cleanStep(s){ return String(s).replace(/^\s*\d+[.)]\s*/, '').trim(); }
  function naturalRemedyBlock(item, context) {
    const n = normalizeText(item);
    let found = null;
    NATURAL_REMEDY.slice().sort((a,b)=>b.key.length-a.key.length).forEach(g => {
      if (found) return;
      const safeKey = String(g.key).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp('(^|[^a-z0-9])' + safeKey).test(n)) found = g;
    });
    // Metin zaten miktar/süre ve adımları içeriyorsa yapay "hazırlık" metni ekleme; tekrarı önle.
    if (!found) {
      const rawItem = String(item).trim();
      if (rawItem.length >= 28 || /(günde|haftada|gece|sabah|akşam|\d+\s*(dk|dakika|sn|saat|gün|hafta|ay))/i.test(rawItem)) return '';
    }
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
    if (/alerji|alerj|anafilaksi|ürtiker|urtiker|egzama|dermatit|saman|polen|toz akar|küf|kuf|kedi|köpek|kopus|böcek|bocek|lateks|nikel|kobalt|gıda|gida|süt|sut|yumurta|fıstık|fistik|fındık|findik|buğday|bugday|gluten|soya|susam|sülfit|sulfit|süt a|süt|penisilin|aspirin|ilaç|ilac|kobalt|krom|deterjan|krem|parfüm|parfum|kozmetik|koku|duman|kimya|nikel|metal/i.test(ctxTitle)) {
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

  // Kısa "Kaçınma"/"kart" gibi etiketleri açıklamalı doğal çözüm başlığına çevir.
  function naturalSolutionLabel(item, context) {
    const raw = cleanStep(item);
    const n = normalizeText(raw).replace(/[.,;]+/g, ' ').replace(/\s+/g, ' ').trim();
    const ctx = context ? String(context).trim() : '';
    const allergyCtx = /alerji|alerj|anafilaksi|ürtiker|urtiker|egzama|dermatit|saman|polen|toz akar|küf|kuf|kedi|köpek|kopus|böcek|bocek|lateks|nikel|kobalt|gıda|gida|süt|sut|yumurta|fıstık|fistik|fındık|findik|buğday|bugday|gluten|soya|susam|sülfit|sulfit|penisilin|aspirin|ilaç|ilac|krom|deterjan|krem|parfüm|parfum|kozmetik|koku|duman|kimya|metal/i.test(ctx + ' ' + raw);
    const isShort = n.length <= 32;
    // Zaten açıklamalı yazılmış çözümleri bozma; sadece kısa etiketleri genişlet.
    if (isShort && (n === 'kacinma' || n === 'kaçınma' || /(^|\s)(kacinma|kaçınma|kacin|kaçın)(\s|$)/.test(n) || /kaçınma|kacinma/.test(n))) {
      return (raw && n !== 'kacinma' && n !== 'kaçınma' ? raw + ': ' : 'Hastalıktan kaçınma: ') +
        (allergyCtx ? 'tetikleyiciyi/alerjeni belirle; teması önle; kaynağı kaldır; eldiven, maske, havalandırma, nem kontrolü, temizlik gibi korunma uygula; ' : 'tetikleyiciyi belirle; kaynağı kaldır; teması önle; koruyucu kullan; ') +
        'kötüleşmede, nefes darlığı/anafilaksi riskinde acil değerlendirme al; hekim önerilerine uy.';
    }
    if (isShort && /(^|\s)kart(\s|$)/.test(n)) {
      return (n === 'kart' ? 'Alerji/anafilaksi kartını hazırla' : raw + ': alerji/anafilaksi kartını hazırla') +
        '; adın, alerjenin, geçmiş reaksiyonun, kullandığın/önerilen ilaçları (adrenalin enjektörü dahil), acil numara ve hekim bilgisini yaz; cüzdanda/telefonda yanında taşı; hekime, ekibe veya erişenlere göster.';
    }
    return raw;
  }

  // Çözüm metnini listeye dönüştür (baştaki "Doğal:"/"İlaçlı:" etiketini kaldır)
  function renderSolutionList(raw, label) {
    let text = String(raw || '').trim();
    // baştaki etiketi kaldır
    text = text.replace(/^(Doğal|İlaçlı)\s*:\s*/i, '').trim();
    if (!text || text === 'Yok') return `<em>${label} çözüm kaydı yok.</em>`;
    const items = splitList(text);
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
          <!-- Her detaylı kısmın en altında reklam yeri; AdSense onayı sonrası buraya reklam eklenecek, şimdilik gizli. data-ad-filled="1" veya show-ad ile gösterilir; çarpı ile kapatılır. -->
          <div class="disease-ad ad-space ad-slot detail-ad-space" id="disease-ad" data-ad-slot="detail" data-ad-filled="0" role="region" aria-label="Reklam Alanı">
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
      `<strong>Doğal:</strong> ${renderSolutionList(diseaseDetail.naturalSol, 'Doğal')}`;

    // İlaçlı çözüm - her seçenek açıklanır
    detailSection.querySelector('.detail-medical').innerHTML =
      `<strong>İlaçlı:</strong> ${renderSolutionList(diseaseDetail.medicalSol, 'İlaçlı')}`;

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
    // eksik ve hata logarından silinir...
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
    // ...tamamlandı loguna geçer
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
