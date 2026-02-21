const BACKUP_FILE_NAME = 'inventory-backup.json';

export async function fetchUserEmail(token: string): Promise<string | null> {
  try {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const profile = await res.json();
    return profile.email || null;
  } catch {
    return null;
  }
}

export async function findExistingFile(token: string): Promise<string | null> {
  const query = encodeURIComponent(`name='${BACKUP_FILE_NAME}' and trashed=false`);
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw new Error(`Drive search failed: ${res.statusText}`);
  const data = await res.json();
  return data.files?.[0]?.id || null;
}

export async function uploadFile(
  token: string,
  data: Record<string, unknown>,
  existingId?: string | null
): Promise<void> {
  const jsonBlob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });

  if (existingId) {
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify({ name: BACKUP_FILE_NAME })], { type: 'application/json' }));
    form.append('file', jsonBlob);

    const res = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${existingId}?uploadType=multipart`,
      { method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, body: form }
    );
    if (!res.ok) throw new Error(`Drive update failed: ${res.statusText}`);
  } else {
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify({ name: BACKUP_FILE_NAME })], { type: 'application/json' }));
    form.append('file', jsonBlob);

    const res = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form }
    );
    if (!res.ok) throw new Error(`Drive upload failed: ${res.statusText}`);
  }
}

export async function downloadFile(token: string, fileId: string): Promise<Record<string, unknown>> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw new Error(`Drive download failed: ${res.statusText}`);
  return res.json();
}
