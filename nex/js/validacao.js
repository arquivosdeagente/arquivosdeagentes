// Validação compartilhada pelo navegador e pela API. Não reconstrói a ficha
// por uma lista de campos, preservando configurações e extensões do editor.
(function (root) {
  "use strict";
  const object = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const text = (v) => typeof v === "string";
  const safeName = (v) => text(v) && /^[\p{L}\p{N} ._()º%+/'’-]{0,150}$/u.test(v) && !(v in Object.prototype);
  const image = (v) =>
    v === "" || (text(v) && /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/]+=*$/i.test(v));
  function check(v, depth = 0) {
    if (depth > 18) return false;
    if (typeof v === "number") return Number.isFinite(v);
    if (Array.isArray(v)) return v.length <= 3000 && v.every((x) => check(x, depth + 1));
    if (!object(v)) return true;
    return Object.entries(v).every(
      ([k, x]) =>
        !["__proto__", "constructor", "prototype", "chaveProprietario", "toString", "valueOf"].includes(k) &&
        k.length < 512 &&
        check(x, depth + 1),
    );
  }
  function valid(s) {
    if (!object(s) || !check(s) || !object(s.attr) || !safeName(s.classe) || !s.classe) return false;
    if (
      !["AGI", "FOR", "VIG", "PRE", "INT"].every(
        (k) => Number.isInteger(s.attr[k]) && Math.abs(s.attr[k]) <= 100,
      )
    )
      return false;
    if (!Number.isInteger(s.nex) || s.nex < 0 || s.nex > 99) return false;
    for (const k of ["personagem", "jogador", "notas", "desl"]) if (s[k] != null && !text(s[k])) return false;
    for (const k of ["theme", "bgStyle", "layoutMode", "origem", "patente", "premonitionSkill", "id"])
      if (s[k] != null && !safeName(s[k])) return false;
    if (s.trilha != null && (!text(s.trilha) || s.trilha in Object.prototype || /[<>]/.test(s.trilha)))
      return false;
    if (s.backupTrail != null) {
      const t = s.backupTrail;
      if (
        !object(t) ||
        !text(t.n) ||
        !safeName(t.classe) ||
        !Array.isArray(t.hab) ||
        !t.hab.every((a) => Array.isArray(a) && a.length === 2 && a.every(text))
      )
        return false;
    }
    if (
      s.trackAbilities != null &&
      (!object(s.trackAbilities) ||
        !Object.values(s.trackAbilities).every(
          (v) =>
            text(v) || (object(v) && (v.desc == null || text(v.desc)) && (v.name == null || text(v.name))),
        ))
    )
      return false;
    for (const k of ["avatar", "avatarSrc", "bgImg"]) if (s[k] != null && !image(s[k])) return false;
    for (const k of ["customColors", "customBars"])
      if (
        s[k] != null &&
        (!object(s[k]) ||
          !Object.values(s[k]).every((v) => v == null || v === "" || /^#[0-9a-f]{3,8}$/i.test(v)))
      )
        return false;
    for (const k of ["cur", "max", "bonusRes"])
      if (
        s[k] != null &&
        (!object(s[k]) || !Object.values(s[k]).every((v) => v == null || v === "" || typeof v === "number"))
      )
        return false;
    if (
      s.sk != null &&
      (!object(s.sk) ||
        !Object.values(s.sk).every(
          (v) => object(v) && (v.t == null || [0, 1, 2, 3].includes(v.t)) && (v.a == null || safeName(v.a)),
        ))
    )
      return false;
    for (const [k, v] of Object.entries(s))
      if (/Order$|Mix$|Merge$|^conditions$/.test(k) && v != null && (!Array.isArray(v) || !v.every(safeName)))
        return false;
    for (const k of ["rit", "arm", "hab", "inv", "anot"]) {
      if (!Array.isArray(s[k])) return false;
      for (const o of s[k]) {
        if (!object(o) || !text(o.n) || (o.desc != null && !text(o.desc))) return false;
        if (o.modsMunicao != null && (!Array.isArray(o.modsMunicao) || !o.modsMunicao.every(text)))
          return false;
        if (o.notaMod != null && !text(o.notaMod)) return false;
        if (o.maldicoes != null && (!Array.isArray(o.maldicoes) || !o.maldicoes.every(text))) return false;
        if (o.mods != null && (!Array.isArray(o.mods) || !o.mods.every(text))) return false;
        if (o.imgs != null && (!object(o.imgs) || !Object.values(o.imgs).every(image))) return false;
        for (const f of [
          "n",
          "tipo",
          "cat",
          "sk",
          "tam",
          "el",
          "dano",
          "crit",
          "nor",
          "dis",
          "ver",
          "bon",
          "alc",
          "exec",
          "alvo",
          "dur",
        ])
          if (o[f] != null && !text(o[f]) && !(f === "cat" && Number.isInteger(o[f]))) return false;
        if (k === "rit" && (![1, 2, 3, 4].includes(o.c) || !safeName(o.el))) return false;
        if (k === "arm" && !["Luta", "Pontaria", "Ocultismo"].includes(o.sk)) return false;
        if (o.tam && !safeName(o.tam)) return false;
        for (const f of ["pe", "pd", "pv", "qm", "qmax", "cap", "carga", "usesLeft", "usesMax", "esp"])
          if (o[f] != null && o[f] !== "" && !/^-?\d{1,8}([.,]\d+)?$/.test(String(o[f]))) return false;
      }
    }
    return true;
  }
  if (typeof module !== "undefined" && module.exports) module.exports = valid;
  else root.validarFicha = valid;
})(globalThis);
