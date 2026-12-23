/* 07-armazenamento */
export const STORAGE_KEY_V3 = 'ficha_op_slots_v3';
const LEGACY_KEY_V2 = 'ficha_op_v2';

/* ---- Cópia de segurança em IndexedDB (usada se o localStorage falhar, estiver cheio ou for apagado) ---- */
// Uma conexão ordena as transações de escrita inclusive durante uma sequência de cliques.
let dbConnection;
export function idbOpen() {
  if (dbConnection) return dbConnection;
  dbConnection = new Promise((resolve, reject) => {
    const request = indexedDB.open('ficha_op_db', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('kv');
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Banco local ocupado'));
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbConnection = null;
      };
      db.onclose = () => {
        dbConnection = null;
      };
      resolve(db);
    };
  }).catch((error) => {
    dbConnection = null;
    throw error;
  });
  return dbConnection;
}
export async function idbLoad() {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const request = db.transaction('kv').objectStore('kv').get(STORAGE_KEY_V3);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export function createStore({ sanitizeSheet, createBaseSheet, uid, getCurrent, scheduleBackup, showIssue }) {
  let idbWarned = false;
  async function idbMirror(json, localSaved) {
    try {
      const db = await idbOpen();
      const tx = db.transaction('kv', 'readwrite');
      tx.onabort = () => {
        if (!localSaved) idbFail();
      };
      tx.objectStore('kv').put(json, STORAGE_KEY_V3);
    } catch (error) {
      if (!localSaved) idbFail();
    }
  }
  function idbFail() {
    if (idbWarned) return;
    idbWarned = true;
    showIssue(
      'Não foi possível salvar neste navegador (armazenamento cheio, bloqueado ou modo privado). Use Salvar & Backup para exportar a ficha.',
    );
  }
  return {
    checked: false,
    accountScope: null,
    loadedAt: -1,
    slots: [],
    activeId: '',
    deleted: new Set(), // fichas excluídas (evita ressuscitá-las ao mesclar com outra aba)
    // Aplica o mesmo formato de arquivo a localStorage e IndexedDB.
    restore(snapshot, { onlyIfNewer = false, allowEmpty = false } = {}) {
      if (!Array.isArray(snapshot?.slots)) return false;
      // Apenas a troca de conta pode iniciar uma coleção vazia. Preserve cópias locais e legadas.
      if (!snapshot.slots.length && (!allowEmpty || snapshot.activeId !== '')) return false;
      if (snapshot.slots.some((sheet) => !sheet || typeof sheet !== 'object' || Array.isArray(sheet)))
        return false;
      const timestamp = Number.isSafeInteger(snapshot.savedAt)
        ? snapshot.savedAt
        : snapshot.slots.reduce(
            (time, sheet) => (Number.isSafeInteger(sheet?.ts) ? Math.max(time, sheet.ts) : time),
            0,
          );
      if (onlyIfNewer && timestamp <= this.loadedAt) return false;
      if (Array.isArray(snapshot.deleted))
        for (const id of snapshot.deleted) if (typeof id === 'string') this.deleted.add(id);
      const slots = snapshot.slots.map(sanitizeSheet);
      const active = slots.find((sheet) => sheet.id === snapshot.activeId) || slots[0];
      this.slots = slots;
      this.activeId = active?.id || '';
      this.loadedAt = timestamp;
      return true;
    },
    init() {
      try {
        if (this.restore(JSON.parse(localStorage.getItem(STORAGE_KEY_V3)))) return;
      } catch (e) {
        try {
          const raw = localStorage.getItem(STORAGE_KEY_V3);
          if (raw) localStorage.setItem(STORAGE_KEY_V3 + '_corrupt_backup', raw);
        } catch (e2) {}
      }

      // Recupera fichas anteriores à criação do arquivo com múltiplos agentes.
      try {
        const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY_V2));
        if (legacy && typeof legacy === 'object' && !Array.isArray(legacy)) {
          const migrated = sanitizeSheet(legacy);
          this.slots = [migrated];
          this.activeId = migrated.id;
          return;
        }
      } catch (e) {}
    },
    getActive() {
      const active = this.slots.find((s) => s.id === this.activeId) || this.slots[0];
      this.activeId = active?.id || '';
      return active ?? null;
    },
    // Incorpora o que outra aba salvou: fichas novas e versões mais recentes de fichas que
    // esta aba não está editando. Assim, salvar aqui não apaga o trabalho feito lá.
    mergeStored({ refreshActive = false } = {}) {
      if (this.accountScope) return false;
      let stored;
      try {
        stored = JSON.parse(localStorage.getItem(STORAGE_KEY_V3));
      } catch (e) {
        return false;
      }
      if (!Array.isArray(stored?.slots)) return false;
      let changed = false;
      if (Array.isArray(stored.deleted))
        for (const id of stored.deleted) if (typeof id === 'string') this.deleted.add(id);
      for (let i = this.slots.length - 1; i >= 0; i--) {
        const id = this.slots[i].id;
        if (this.deleted.has(id) && (refreshActive || id !== this.activeId)) {
          this.slots.splice(i, 1);
          changed = true;
        }
      }
      const stamp = (sheet) => (Number.isSafeInteger(sheet?.ts) ? sheet.ts : 0);
      stored.slots.forEach((raw, pos) => {
        if (!raw || typeof raw !== 'object' || Array.isArray(raw) || typeof raw.id !== 'string') return;
        if (this.deleted.has(raw.id)) return;
        const at = this.slots.findIndex((sheet) => sheet.id === raw.id);
        try {
          if (at < 0) {
            this.slots.splice(Math.min(pos, this.slots.length), 0, sanitizeSheet(raw));
            changed = true;
          } else if ((refreshActive || raw.id !== this.activeId) && stamp(raw) > stamp(this.slots[at])) {
            this.slots[at] = sanitizeSheet(raw);
            changed = true;
          }
        } catch (e) {}
      });
      return changed;
    },
    persist({ mirror = true } = {}) {
      // Não grave nem sincronize antes de recuperar os dados e ter a primeira ficha.
      if (!this.checked || !this.slots.length) return;
      this.mergeStored();
      this.loadedAt = Math.max(Date.now(), this.loadedAt + 1);
      let json;
      try {
        json = JSON.stringify({
          savedAt: this.loadedAt,
          activeId: this.activeId,
          deleted: [...this.deleted].slice(-200),
          slots: this.slots,
        });
      } catch (e) {
        idbFail();
        return;
      }
      if (this.accountScope) {
        window.OP_ACCOUNT_DRAFT?.(this.accountScope, json);
        return;
      }
      let ok = true;
      try {
        localStorage.setItem(STORAGE_KEY_V3, json);
      } catch (e) {
        ok = false;
      }
      if (mirror) idbMirror(json, ok);
      else if (!ok) idbFail();
    },
    saveCurrent(sheet) {
      if (!this.checked || sheet !== getCurrent() || sheet.id !== this.activeId) return;
      const idx = this.slots.findIndex((s) => s.id === sheet.id);
      if (idx < 0) return;
      sheet.ts = Date.now();
      this.slots[idx] = sheet;
      this.persist();
      scheduleBackup(sheet);
    },
    switchTo(id) {
      const target = this.slots.find((s) => s.id === id);
      if (!target) return null;
      if (this.activeId !== target.id) {
        this.activeId = target.id;
        this.persist();
      }
      return target;
    },
    createSlot(withStarterRituals = false) {
      const next = createBaseSheet(withStarterRituals);
      this.slots.unshift(next);
      this.activeId = next.id;
      this.persist();
      scheduleBackup(next);
      return next;
    },
    importSlot(rawObj) {
      const imported = sanitizeSheet(rawObj);
      imported.id = uid();
      imported.ts = Date.now();
      this.slots.unshift(imported);
      this.activeId = imported.id;
      this.persist();
      return imported;
    },
    duplicateSlot(id) {
      const src = this.slots.find((s) => s.id === id);
      if (!src) return null;
      const copy = sanitizeSheet(JSON.parse(JSON.stringify(src)));
      copy.id = uid();
      const baseName =
        (copy.personagem || 'Agente').replace(/(?:\s*\(Cópia(?: \d+)?\))+$/, '').trim() || 'Agente';
      let copyName = baseName + ' (Cópia)';
      for (let n = 2; this.slots.some((sheet) => sheet.personagem === copyName); n++)
        copyName = `${baseName} (Cópia ${n})`;
      copy.personagem = copyName;
      copy.ts = Date.now();
      const idx = this.slots.findIndex((s) => s.id === id);
      this.slots.splice(idx + 1, 0, copy);
      this.persist();
      scheduleBackup(copy);
      return copy;
    },
    deleteSlot(id) {
      if (this.slots.length <= 1) return false;
      const idx = this.slots.findIndex((s) => s.id === id);
      if (idx < 0) return false;
      this.slots.splice(idx, 1);
      this.deleted.add(id);
      if (this.activeId === id) {
        this.activeId = this.slots[Math.max(0, idx - 1)].id;
      }
      this.persist();
      return true;
    },
  };
}
