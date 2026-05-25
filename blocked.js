document.getElementById('back-btn').addEventListener('click', () => history.back());

const ref = document.referrer;
if (ref) {
  try {
    document.getElementById('domain').textContent = new URL(ref).hostname;
  } catch {}
}
