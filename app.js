{
  // Données fictives : à remplacer par une vraie source quand il y aura un backend.
  const soumissions = [
    { numero: "S-1048", client: "Clinique Bellerive", projet: "Réaménagement de l’accueil", montant: 18450, statut: "Envoyée" },
    { numero: "S-1047", client: "Café du Quai", projet: "Comptoir et rangement", montant: 7280, statut: "Brouillon" },
    { numero: "S-1046", client: "Résidence Tremblay", projet: "Rénovation de cuisine", montant: 32900, statut: "Acceptée" },
    { numero: "S-1045", client: "Garage Montclair", projet: "Éclairage de l’atelier", montant: 5640, statut: "Envoyée" },
    { numero: "S-1044", client: "École des Pins", projet: "Mobilier de bibliothèque", montant: 24115, statut: "Acceptée" },
    { numero: "S-1043", client: "Boutique Lisière", projet: "Vitrine et enseigne", montant: 9870, statut: "Refusée" },
  ];
  const filtres = ["Toutes", "Brouillon", "Envoyée", "Acceptée", "Refusée"];
  const $ = (id) => document.getElementById(id);
  const argent = new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });
  // Recherche insensible aux accents et à la casse.
  const normaliser = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

  let filtre = "Toutes";

  const el = (tag, texte, classe) => {
    const e = document.createElement(tag);
    if (texte) e.textContent = texte;
    if (classe) e.className = classe;
    return e;
  };

  const ligne = (s) => {
    const tr = el("tr");
    const client = el("td");
    client.append(el("span", s.client, "client"), el("small", s.projet));
    const statut = el("td");
    statut.append(el("span", s.statut, `badge ${s.statut}`));
    tr.append(el("td", s.numero), client, el("td", argent.format(s.montant), "num"), statut);
    return tr;
  };

  const afficher = () => {
    const q = normaliser($("recherche").value.trim());
    const visibles = soumissions.filter((s) =>
      (filtre === "Toutes" || s.statut === filtre) &&
      normaliser(`${s.numero} ${s.client} ${s.projet}`).includes(q));

    if (visibles.length) {
      $("lignes").replaceChildren(...visibles.map(ligne));
    } else {
      const vide = el("td", "Aucune soumission ne correspond. Changez le statut ou la recherche.");
      vide.colSpan = 4;
      const tr = el("tr");
      tr.append(vide);
      $("lignes").replaceChildren(tr);
    }
    $("compte").textContent = `${visibles.length} soumission${visibles.length > 1 ? "s" : ""}`;
    $("total").textContent = argent.format(visibles.reduce((t, s) => t + s.montant, 0));
    for (const b of $("filtres").children) b.setAttribute("aria-pressed", String(b.textContent === filtre));
  };

  $("filtres").append(...filtres.map((nom) => {
    const b = el("button", nom);
    b.type = "button";
    b.addEventListener("click", () => { filtre = nom; afficher(); });
    return b;
  }));
  $("recherche").addEventListener("input", afficher);
  afficher();
}
