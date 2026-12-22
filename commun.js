// Petites fonctions partagées par les pages.

// Comparaison insensible aux accents et à la casse.
const normaliser = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const el = (tag, texte, classe) => {
  const e = document.createElement(tag);
  if (texte) e.textContent = texte;
  if (classe) e.className = classe;
  return e;
};
