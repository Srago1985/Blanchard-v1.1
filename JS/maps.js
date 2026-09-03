const mapApiKey = window.APP_CONFIG && window.APP_CONFIG.yandexMapsApiKey;
const mapContainer = document.querySelector('#map');
const placemarkIconUrl = new URL('../IMG/placemark.png', import.meta.url).href;

const showMapFallback = () => {
  if (!mapContainer) {
    return;
  }

  mapContainer.classList.add('contacts__map-fallback');
  mapContainer.innerHTML = `
    <p class="contacts__map-fallback-text">Карта временно недоступна.</p>
    <a class="contacts__map-fallback-link" href="https://yandex.ru/maps/?text=Леонтьевский%20переулок%2C%205%2F1%2C%20Москва" target="_blank" rel="noopener noreferrer">Открыть адрес на карте</a>
  `;
};

if (mapContainer) {
  if (!mapApiKey || mapApiKey === 'YOUR_KEY_HERE') {
    console.warn('Yandex Maps API key is not configured.');
    showMapFallback();
  } else {
    const script = document.createElement('script');
    script.src = `https://api-maps.yandex.ru/2.1/?apikey=${encodeURIComponent(mapApiKey)}&lang=ru_RU`;
    script.async = true;
    script.onload = () => {
      if (!window.ymaps) {
        showMapFallback();
        return;
      }

      window.ymaps.ready(() => {
        const map = new window.ymaps.Map('map', {
          center: [55.758397, 37.601617],
          zoom: 14
        });
        const placemark = new window.ymaps.Placemark([55.758397, 37.601617], {}, {
          iconLayout: 'default#image',
          iconImageHref: placemarkIconUrl,
          iconImageSize: [20, 20],
          iconImageOffset: []
        });

        map.geoObjects.add(placemark);
        map.behaviors.disable(['scrollZoom']);
      });
    };
    script.onerror = () => {
      console.warn('Failed to load Yandex Maps API.');
      showMapFallback();
    };
    document.head.appendChild(script);
  }
}
