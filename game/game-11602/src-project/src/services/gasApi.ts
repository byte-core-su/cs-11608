import { MissionId, MissionRecord, MissionType, RecordsMap, StudentSession, TeacherConfig } from '../types/game';

/**
 * 預設 Google Apps Script Web App URL（留空時自動啟用本機展示／離線模式，亦可由右上角「⚙️ 教師設定」填入儲存）
 */
export const DEFAULT_GAS_WEB_APP_URL = '';

const GAS_URL_STORAGE_KEY = 'ccd_11502_gas_url';
const LOCAL_CONFIG_STORAGE_KEY = 'ccd_11502_demo_config';
const LAST_PROFILE_STORAGE_KEY = 'ccd_11502_last_profile';
const PENDING_QUEUE_STORAGE_KEY = 'ccd_11502_pending_queue';

export interface SavedStudentProfile {
  classId: string;
  seatNo: number;
  studentName: string;
}

export interface QueuedScoreSubmission {
  semester: '11502';
  classId: string;
  seatNo: number;
  studentName: string;
  missionId: MissionId;
  missionType: MissionType;
  score: number;
  stars: 1 | 2 | 3;
  durationSec: number;
  wrongTags: string[];
  queuedAt: string;
}

export function getStoredGasUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_GAS_WEB_APP_URL;
  return localStorage.getItem(GAS_URL_STORAGE_KEY)?.trim() || DEFAULT_GAS_WEB_APP_URL;
}

export function setStoredGasUrl(url: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GAS_URL_STORAGE_KEY, url.trim());
}

export interface UrlBootstrapResult {
  appliedGasUrl: string | null;
  prefillClassId: string | null;
}

let cachedBootstrapResult: UrlBootstrapResult | null = null;

/**
 * 讀取教師分發的網址參數 (?gas=...&class=...)，自動寫入本機設定並清理網址列
 */
export function applyUrlBootstrapParams(): UrlBootstrapResult {
  if (cachedBootstrapResult) return cachedBootstrapResult;
  if (typeof window === 'undefined') {
    cachedBootstrapResult = { appliedGasUrl: null, prefillClassId: null };
    return cachedBootstrapResult;
  }

  let appliedGasUrl: string | null = null;
  let prefillClassId: string | null = null;

  try {
    const url = new URL(window.location.href);
    const gasParam = url.searchParams.get('gas')?.trim() || '';
    const classParam = url.searchParams.get('class')?.trim() || '';

    let modified = false;
    if (gasParam && /^https?:\/\//i.test(gasParam)) {
      setStoredGasUrl(gasParam);
      appliedGasUrl = gasParam;
      url.searchParams.delete('gas');
      modified = true;
    }
    if (classParam) {
      prefillClassId = classParam.slice(0, 16);
      url.searchParams.delete('class');
      modified = true;
    }

    if (modified) {
      const cleanPath =
        url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : '') + url.hash;
      window.history.replaceState({}, '', cleanPath);
    }
  } catch {
    // ignore malformed URL
  }

  cachedBootstrapResult = { appliedGasUrl, prefillClassId };
  return cachedBootstrapResult;
}

/**
 * 產生教師一鍵分享給全班的免設定連線網址
 */
export function buildStudentShareUrl(gasUrl: string, classId?: string): string {
  if (typeof window === 'undefined') return '';
  const trimmedGas = gasUrl.trim();
  if (!trimmedGas) return '';
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('gas', trimmedGas);
  if (classId && classId.trim()) {
    url.searchParams.set('class', classId.trim());
  }
  return url.toString();
}

export function loadLastStudentProfile(): SavedStudentProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LAST_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.classId && parsed.studentName) {
      return {
        classId: String(parsed.classId),
        seatNo: Math.min(45, Math.max(1, Number(parsed.seatNo) || 1)),
        studentName: String(parsed.studentName),
      };
    }
  } catch {
    // ignore
  }
  return null;
}

export function saveLastStudentProfile(profile: SavedStudentProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LAST_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

export function getPendingQueue(): QueuedScoreSubmission[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PENDING_QUEUE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as QueuedScoreSubmission[]) : [];
  } catch {
    return [];
  }
}

function savePendingQueue(queue: QueuedScoreSubmission[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PENDING_QUEUE_STORAGE_KEY, JSON.stringify(queue));
  } catch {
    // ignore
  }
}

function enqueuePendingSubmission(item: QueuedScoreSubmission): void {
  const queue = getPendingQueue();
  const idx = queue.findIndex(
    (q) =>
      q.classId === item.classId &&
      q.seatNo === item.seatNo &&
      q.missionId === item.missionId
  );
  if (idx >= 0) {
    if (item.score >= queue[idx].score) {
      queue[idx] = item;
    }
  } else {
    queue.push(item);
  }
  savePendingQueue(queue);
}

/**
 * 嘗試補傳所有離線期間暫存的成績至 Google 試算表
 */
export async function flushPendingQueue(): Promise<{ flushed: number; remaining: number }> {
  const gasUrl = getStoredGasUrl();
  const queue = getPendingQueue();
  if (!gasUrl || queue.length === 0) {
    return { flushed: 0, remaining: queue.length };
  }

  const stillPending: QueuedScoreSubmission[] = [];
  let flushed = 0;

  for (const item of queue) {
    try {
      const res = await fetch(gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'submitScore',
          semester: item.semester,
          classId: item.classId,
          seatNo: item.seatNo,
          studentName: item.studentName,
          missionId: item.missionId,
          missionType: item.missionType,
          score: item.score,
          stars: item.stars,
          durationSec: item.durationSec,
          wrongTags: item.wrongTags,
        }),
      });
      const data = await res.json();
      if (data && data.ok) {
        flushed += 1;
      } else {
        stillPending.push(item);
      }
    } catch {
      stillPending.push(item);
    }
  }

  savePendingQueue(stillPending);
  return { flushed, remaining: stillPending.length };
}

export function getLocalDemoConfig(): TeacherConfig {
  if (typeof window === 'undefined') {
    return { maxMainUnlocked: 20, enableSideQuests: true };
  }
  try {
    const raw = localStorage.getItem(LOCAL_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        maxMainUnlocked: Math.min(20, Math.max(1, Number(parsed.maxMainUnlocked) || 20)),
        enableSideQuests: parsed.enableSideQuests !== false,
      };
    }
  } catch {
    // ignore
  }
  return { maxMainUnlocked: 20, enableSideQuests: true };
}

export function saveLocalDemoConfig(cfg: TeacherConfig): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LOCAL_CONFIG_STORAGE_KEY, JSON.stringify(cfg));
}

function getRecordsCacheKey(classId: string, seatNo: number): string {
  return `ccd_11502_records_${classId.trim()}_${seatNo}`;
}

export function loadLocalRecords(classId: string, seatNo: number): RecordsMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getRecordsCacheKey(classId, seatNo));
    return raw ? (JSON.parse(raw) as RecordsMap) : {};
  } catch {
    return {};
  }
}

export function saveLocalRecords(classId: string, seatNo: number, records: RecordsMap): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(getRecordsCacheKey(classId, seatNo), JSON.stringify(records));
}

export function mergeBestRecords(localRecs: RecordsMap, remoteRecs: RecordsMap): RecordsMap {
  const merged: RecordsMap = { ...localRecs };
  for (const [k, rVal] of Object.entries(remoteRecs) as [MissionId, MissionRecord][]) {
    if (!rVal) continue;
    const existing = merged[k];
    if (!existing || rVal.score >= existing.score) {
      merged[k] = rVal;
    }
  }
  return merged;
}

export interface InitResponse {
  ok: boolean;
  isCloudSynced: boolean;
  errorMsg?: string;
  flushedCount?: number;
  config: TeacherConfig;
  records: RecordsMap;
}

/**
 * 登入同步進度與讀取教師設定 (action: "init", semester: "11502")
 * 使用 Content-Type: text/plain;charset=utf-8 避免 Google Apps Script CORS OPTIONS 預檢阻擋
 */
export async function initStudentSession(session: Omit<StudentSession, 'isOfflineDemo'>): Promise<InitResponse> {
  const localRecords = loadLocalRecords(session.classId, session.seatNo);
  const localCfg = getLocalDemoConfig();
  const gasUrl = getStoredGasUrl();

  saveLastStudentProfile({
    classId: session.classId.trim(),
    seatNo: Number(session.seatNo),
    studentName: session.studentName.trim(),
  });

  if (!gasUrl) {
    return {
      ok: true,
      isCloudSynced: false,
      config: localCfg,
      records: localRecords,
    };
  }

  try {
    // 優先補傳離線期間的待傳紀錄
    const { flushed } = await flushPendingQueue();

    const payload = {
      action: 'init',
      semester: '11502',
      classId: session.classId.trim(),
      seatNo: Number(session.seatNo),
      studentName: session.studentName.trim(),
      passcode: session.passcode.trim(),
    };

    const res = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!data.ok) {
      return {
        ok: false,
        isCloudSynced: false,
        errorMsg: data.message || data.error || '班級通行碼或伺服器驗證失敗',
        config: localCfg,
        records: localRecords,
      };
    }

    const remoteConfig: TeacherConfig = {
      maxMainUnlocked: Math.min(20, Math.max(1, Number(data.config?.maxMainUnlocked ?? 20))),
      enableSideQuests: data.config?.enableSideQuests !== false,
    };
    const merged = mergeBestRecords(localRecords, (data.records || {}) as RecordsMap);
    saveLocalRecords(session.classId, session.seatNo, merged);

    return {
      ok: true,
      isCloudSynced: true,
      flushedCount: flushed,
      config: remoteConfig,
      records: merged,
    };
  } catch (err) {
    console.warn('[GAS Init Fallback to Local Demo Mode]', err);
    return {
      ok: true,
      isCloudSynced: false,
      errorMsg: '無法連線至雲端試算表，已自動切換為本機快取模式（成績已保存在此瀏覽器）',
      config: localCfg,
      records: localRecords,
    };
  }
}

export interface SubmitScoreParams {
  session: StudentSession;
  missionId: MissionId;
  missionType: MissionType;
  score: number;
  stars: 1 | 2 | 3;
  durationSec: number;
  wrongTags: string[];
}

export interface SubmitScoreResult {
  syncedToCloud: boolean;
  updatedRecords: RecordsMap;
  message: string;
}

/**
 * 單關結算上傳成績 (action: "submitScore", semester: "11502")
 */
export async function submitMissionScore(params: SubmitScoreParams): Promise<SubmitScoreResult> {
  const { session, missionId, missionType, score, stars, durationSec, wrongTags } = params;
  const current = loadLocalRecords(session.classId, session.seatNo);
  const prev = current[missionId];

  const nowIso = new Date().toISOString();
  // 復仇重練拿到滿分或更高分且無失誤時，會同步清除該關的弱點標籤！
  const bestRecord: MissionRecord =
    prev && prev.score > score
      ? prev
      : {
          score,
          stars,
          completedAt: nowIso,
          durationSec,
          wrongTags: score >= 100 && wrongTags.length === 0 ? [] : wrongTags,
        };

  const updatedRecords: RecordsMap = {
    ...current,
    [missionId]: bestRecord,
  };
  saveLocalRecords(session.classId, session.seatNo, updatedRecords);

  const gasUrl = getStoredGasUrl();
  // 登入當下斷線的學生仍要排入補傳佇列，只有主動選「本機展示」才完全不上傳
  if (!gasUrl || session.demoOnly) {
    return {
      syncedToCloud: false,
      updatedRecords,
      message: '已儲存於本機偵探檔案（離線手札模式）',
    };
  }

  const queueItem: QueuedScoreSubmission = {
    semester: '11502',
    classId: session.classId.trim(),
    seatNo: Number(session.seatNo),
    studentName: session.studentName.trim(),
    missionId,
    missionType,
    score,
    stars,
    durationSec,
    wrongTags,
    queuedAt: nowIso,
  };

  try {
    const res = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'submitScore',
        ...queueItem,
      }),
    });
    const data = await res.json();
    if (data && data.ok) {
      return {
        syncedToCloud: true,
        updatedRecords,
        message: '已同步上傳至 Google 試算表成績總表！',
      };
    }
    enqueuePendingSubmission(queueItem);
    return {
      syncedToCloud: false,
      updatedRecords,
      message: data?.message || '雲端回應異常，已加入離線待補傳佇列',
    };
  } catch (err) {
    console.warn('[GAS Submit Fallback]', err);
    enqueuePendingSubmission(queueItem);
    return {
      syncedToCloud: false,
      updatedRecords,
      message: '網路離線，成績已暫存本機並將於恢復連線時自動補傳',
    };
  }
}
