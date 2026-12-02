async function showTeacherPreview() {
  try {
    const response = await fetch('/api/me', {cache: 'no-store'});
    if (!response.ok) return;
    const {user} = await response.json();
    if (user?.role !== 'teacher') return;
    document.querySelectorAll('[data-teacher-link]').forEach(link => { link.hidden = false; });
    document.querySelectorAll('[data-public-offer]').forEach(link => { link.hidden = true; });
  } catch {
    // Public lesson navigation remains available if the session check fails.
  }
}
showTeacherPreview();

async function showPurchasedLessons() {
  try {
    const response = await fetch('/api/lesson-payments/access', {cache: 'no-store'});
    if (!response.ok) return;
    const paths = new Set((await response.json()).paths);
    document.querySelectorAll('a[data-teacher-link]').forEach(link => {
      if (!paths.has(new URL(link.href).pathname)) return;
      link.hidden = false;
      link.parentElement.querySelectorAll('[data-public-offer]').forEach(offer => { offer.hidden = true; });
    });
  } catch {}
}
showPurchasedLessons();
