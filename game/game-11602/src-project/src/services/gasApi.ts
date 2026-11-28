import { MissionId, MissionRecord, MissionType, RecordsMap, StudentSession, TeacherConfig } from '../types/game';

/**
 * 預設 Google Apps Script Web App URL（留空時自動啟用本機展示／離線模式，亦可由右上角「⚙️ 教師設定」填入儲存）
 */
export const DEFAULT_GAS_WEB_APP_URL = '';

const GAS_URL_STORAGE_KEY = 'ccd_11502_gas_url';
const LOCAL_CONFIG_STORAGE_KEY = 'ccd_11502_demo_config';

export function getStoredGasUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_GAS_WEB_APP_URL;
  return localStorage.getItem(GAS_URL_STORAGE_KEY)?.trim() || DEFAULT_GAS_WEB_APP_URL;
}

export function setStoredGasUrl(url: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GAS_URL_STORAGE_KEY, url.trim());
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

  if (!gasUrl) {
    return {
      ok: true,
      isCloudSynced: false,
      config: localCfg,
      records: localRecords,
    };
  }

  try {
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
  const bestRecord: MissionRecord =
    prev && prev.score > score
      ? prev
      : {
          score,
          stars,
          completedAt: nowIso,
          durationSec,
          wrongTags,
        };

  const updatedRecords: RecordsMap = {
    ...current,
    [missionId]: bestRecord,
  };
  saveLocalRecords(session.classId, session.seatNo, updatedRecords);

  const gasUrl = getStoredGasUrl();
  if (!gasUrl || session.isOfflineDemo) {
    return {
      syncedToCloud: false,
      updatedRecords,
      message: '已儲存於本機偵探檔案（離線展示模式）',
    };
  }

  try {
    const payload = {
      action: 'submitScore',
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
    };

    const res = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data && data.ok) {
      return {
        syncedToCloud: true,
        updatedRecords,
        message: '已同步上傳至 Google 試算表成績總表！',
      };
    }
    return {
      syncedToCloud: false,
      updatedRecords,
      message: data?.message || '雲端回應異常，成績已安全保留於本機快取',
    };
  } catch (err) {
    console.warn('[GAS Submit Fallback]', err);
    return {
      syncedToCloud: false,
      updatedRecords,
      message: '網路離線，成績已安全保留於本機快取',
    };
  }
}
