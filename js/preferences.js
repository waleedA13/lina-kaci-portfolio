/* Reader choices that last between visits: lights and quick read. */
Portfolio.preferences = (() => {
  const page = document.documentElement;
  const store = {
    get: key => { try { return localStorage.getItem(key); } catch { return null; } },
    set: (key, value) => { try { localStorage.setItem(key, value); } catch { /* private mode: the choice lasts one visit */ } }
  };
  function mount({ lightsButton, quickButtons }) {
    const setNight = night => { page.dataset.theme = night ? 'night' : 'day'; lightsButton.textContent = night ? 'Lights on' : 'Lights off'; };
    const setQuick = quick => {
      page.classList.toggle('is-quick', quick);
      quickButtons.forEach(b => { b.textContent = quick ? 'Bring back the cats' : 'Quick read'; });
      dispatchEvent(new Event('scroll'));
    };
    setNight((store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day')) === 'night');
    setQuick(store.get('quick') === 'yes');
    lightsButton.addEventListener('click', () => { const night = page.dataset.theme !== 'night'; setNight(night); store.set('theme', night ? 'night' : 'day'); });
    quickButtons.forEach(b => b.addEventListener('click', () => {
      const quick = !page.classList.contains('is-quick'); setQuick(quick); store.set('quick', quick ? 'yes' : 'no');
      scrollTo({ top: 0, behavior: 'instant' });
    }));
  }
  return { mount };
})();
