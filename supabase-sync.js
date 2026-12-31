window.FamilyCloud = (() => {
  const SUPABASE_URL = 'https://bhbtjgcycpvbgudnauji.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_42oDOJg1onldbCkgBE6vxg_LV432I4I';
  const TABLE = 'family_members';
  const SETTINGS_TABLE = 'app_settings';
  const BUCKET = 'family-photos';

  const headers = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };

  function isConfigured() {
    return SUPABASE_URL.startsWith('https://') && !SUPABASE_ANON_KEY.includes('PASTE_YOUR_');
  }

  async function fetchMembers() {
    if (!isConfigured()) return null;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?select=id,data,photo_url`, { headers });
    if (!res.ok) throw new Error(`Supabase read failed (${res.status})`);
    const rows = await res.json();
    return rows.map((r) => ({
      ...r.data,
      id: r.id,
      photo: r.photo_url || r.data?.photo || '',
    }));
  }

  async function upsertMembers(members) {
    if (!isConfigured()) return;
    const payload = members.map((m) => {
      const photoUrl = m.photo && m.photo.startsWith('http') ? m.photo : '';
      const cleanData = { ...m, photo: photoUrl };
      return {
        id: m.id,
        data: cleanData,
        photo_url: photoUrl,
        updated_at: new Date().toISOString(),
      };
    });

    const res = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}?on_conflict=id`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Supabase write failed (${res.status})`);
  }

  async function fetchSettings() {
    if (!isConfigured()) return null;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${SETTINGS_TABLE}?id=eq.default&select=id,title,subtitle`, { headers });
    if (!res.ok) throw new Error(`Supabase settings read failed (${res.status})`);
    const rows = await res.json();
    return rows[0] || null;
  }

  async function upsertSettings(settings) {
    if (!isConfigured()) return null;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${SETTINGS_TABLE}?on_conflict=id`, {
      method: 'POST',
      headers: {
        ...headers,
        Prefer: 'resolution=merge-duplicates,return=representation',
      },
      body: JSON.stringify([{
        id: 'default',
        title: settings.title,
        subtitle: settings.subtitle,
        updated_at: new Date().toISOString(),
      }]),
    });
    if (!res.ok) throw new Error(`Supabase settings write failed (${res.status})`);
    return res.json();
  }

  async function uploadPhotoDataUrl(memberId, dataUrl) {
    if (!isConfigured() || !dataUrl || !dataUrl.startsWith('data:')) return dataUrl;
    const blob = await (await fetch(dataUrl)).blob();
    const path = `${memberId}-${Date.now()}.jpg`;

    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        'Content-Type': blob.type || 'image/jpeg',
        'x-upsert': 'true',
      },
      body: blob,
    });
    if (!res.ok) throw new Error(`Photo upload failed (${res.status})`);
    return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
  }

  return {
    isConfigured,
    fetchMembers,
    upsertMembers,
    fetchSettings,
    upsertSettings,
    uploadPhotoDataUrl,
  };
})();
