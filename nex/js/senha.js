// Regra compartilhada pelo cadastro e pela redefinição. O login aceita senhas anteriores.
globalThis.senhaNova = (() => {
  const ajuda = "Use pelo menos 8 caracteres, com uma letra e um número.";
  const padrao = /(?=.*\p{L})(?=.*[0-9]).{8,128}/u;

  function validar(campo) {
    const valor = campo.value;
    let aviso = "";
    if (Array.from(valor).length < 8) aviso = "Use pelo menos 8 caracteres.";
    else if (valor.length > 128) aviso = "Use no máximo 128 caracteres.";
    else if (!/\p{L}/u.test(valor)) aviso = "Inclua pelo menos uma letra na senha.";
    else if (!/[0-9]/.test(valor)) aviso = "Inclua pelo menos um número na senha.";
    campo.setCustomValidity(aviso);
    return !aviso;
  }

  function configurar(campo) {
    campo.minLength = 8;
    campo.maxLength = 128;
    campo.pattern = padrao.source;
    campo.title = ajuda;
    campo.addEventListener("input", () => campo.setCustomValidity(""));
    campo.addEventListener("invalid", () => validar(campo));
  }
  return Object.freeze({ ajuda, configurar, validar });
})();
