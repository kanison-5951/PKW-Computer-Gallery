// สำรองข้อมูลจาก Supabase: ตาราง subjects, projects (JSON + CSV) และรูปปกใน bucket "covers"
// ใช้: SUPABASE_URL=... SUPABASE_ANON_KEY=... node scripts/backup-supabase.mjs <โฟลเดอร์ปลายทาง>
// ใช้แค่ anon key ได้ เพราะทั้งสองตารางและ bucket เปิดให้อ่านแบบสาธารณะอยู่แล้ว (ดู supabase/schema.sql)

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
const KEY = (process.env.SUPABASE_ANON_KEY || '').trim();
const OUT = path.resolve(process.argv[2] || 'backup-out');
const TABLES = ['subjects', 'projects'];
const BUCKET = 'covers';
const PAGE_SIZE = 1000;

if (!BASE || !KEY) {
  console.error('::error::ต้องตั้งค่า SUPABASE_URL และ SUPABASE_ANON_KEY');
  process.exit(1);
}

const headers = { apikey: KEY, Authorization: `Bearer ${KEY}` };

// ดึงทุกแถวของตาราง ทีละหน้า จนกว่าจะได้หน้าว่าง
async function fetchAll(table) {
  const rows = [];
  for (;;) {
    const url = `${BASE}/rest/v1/${table}?select=*&order=id.asc&limit=${PAGE_SIZE}&offset=${rows.length}`;
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`${table}: HTTP ${res.status} ${await res.text()}`);
    const page = await res.json();
    if (!Array.isArray(page)) throw new Error(`${table}: คำตอบไม่ใช่รายการข้อมูล`);
    if (page.length === 0) return rows;
    rows.push(...page);
  }
}

// CSV ที่ใช้ชื่อคอลัมน์ตรงกับตาราง เพื่อนำเข้ากลับผ่าน Supabase Table Editor ได้
function toCsv(rows) {
  if (rows.length === 0) return '';
  const cols = Object.keys(rows[0]);
  const cell = (v) => {
    if (v === null || v === undefined) return '';
    const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n') + '\r\n';
}

// ดาวน์โหลดเฉพาะรูปที่อยู่ใน bucket ของโปรเจกต์นี้ โดยคง path เดิมไว้ (กู้คืนแล้ว URL เดิมใช้ได้ทันที)
async function downloadCovers(projects) {
  const prefix = `${BASE}/storage/v1/object/public/${BUCKET}/`;
  const result = { downloaded: 0, failed: [] };
  for (const p of projects) {
    const url = typeof p.cover === 'string' ? p.cover.trim() : '';
    if (!url.startsWith(prefix)) continue;
    const rel = decodeURIComponent(url.slice(prefix.length).split('?')[0]);
    const target = path.resolve(OUT, BUCKET, rel);
    if (!target.startsWith(path.resolve(OUT, BUCKET) + path.sep)) {
      result.failed.push({ id: p.id, reason: 'path ไม่ถูกต้อง' });
      continue;
    }
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, Buffer.from(await res.arrayBuffer()));
      result.downloaded++;
    } catch (err) {
      result.failed.push({ id: p.id, path: rel, reason: err.message });
    }
  }
  return result;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const exportedAt = new Date().toISOString();
  const data = {};

  for (const table of TABLES) {
    data[table] = await fetchAll(table);
    await writeFile(path.join(OUT, `${table}.csv`), toCsv(data[table]), 'utf8');
    console.log(`${table}: ${data[table].length} แถว`);
  }

  await writeFile(path.join(OUT, 'data.json'), JSON.stringify({ exported_at: exportedAt, ...data }, null, 2), 'utf8');

  const covers = await downloadCovers(data.projects);
  console.log(`รูปปก: ดาวน์โหลด ${covers.downloaded} ไฟล์, ไม่สำเร็จ ${covers.failed.length} ไฟล์`);
  for (const f of covers.failed) console.log(`::warning::รูปปกของผลงาน id ${f.id} ดาวน์โหลดไม่สำเร็จ: ${f.reason}`);

  const status = {
    exported_at: exportedAt,
    subjects: data.subjects.length,
    projects: data.projects.length,
    covers_downloaded: covers.downloaded,
    covers_failed: covers.failed.length
  };
  await writeFile(path.join(OUT, 'status.json'), JSON.stringify(status, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(status));
}

main().catch((err) => {
  console.error(`::error::สำรองข้อมูลไม่สำเร็จ: ${err.message}`);
  process.exit(1);
});
