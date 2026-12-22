{
  // Une entrée = un SKU chez un fournisseur, avec son prix unitaire.
  // La description appartient au SKU : elle est la même pour tous ses fournisseurs.
  const CLE = "diamond.sku.v1";
  const exemples = [
    { id: 1, sku: "VIS-0832", description: "Vis à bois n° 8, 32 mm", fournisseur: "Quincaillerie Boréale", prix: 0.085, exemple: true },
    { id: 2, sku: "VIS-0832", description: "Vis à bois n° 8, 32 mm", fournisseur: "Fixations Delorme", prix: 0.07, exemple: true },
    { id: 3, sku: "PAN-MEL-16", description: "Panneau de mélamine blanc, 16 mm", fournisseur: "Bois Rivard", prix: 54.9, exemple: true },
    { id: 4, sku: "PAN-MEL-16", description: "Panneau de mélamine blanc, 16 mm", fournisseur: "Quincaillerie Boréale", prix: 61.25, exemple: true },
    { id: 5, sku: "CHA-110", description: "Charnière à fermeture douce, 110°", fournisseur: "Fixations Delorme", prix: 4.35, exemple: true },
  ];

  const $ = (id) => document.getElementById(id);
  // Jusqu'à 4 décimales : certaines pièces coûtent moins d'un cent.
  const argent = new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD", minimumFractionDigits: 2, maximumFractionDigits: 4 });
  const cle = (s) => normaliser(s.trim());
  const nettoyer = (s) => s.trim().replace(/\s+/g, " ");

  const lirePrix = (texte) => {
    const t = texte.replace(/[\s$]/g, "").replace(",", ".");
    return /^(\d{1,9}(\.\d{1,4})?|\.\d{1,4})$/.test(t) ? Number(t) : NaN;
  };

  const charger = () => {
    try {
      const v = JSON.parse(localStorage.getItem(CLE));
      if (Array.isArray(v)) return v;
    } catch { /* stockage absent ou illisible : on repart des exemples */ }
    return exemples;
  };

  let entrees = charger();
  let enModification = null;
  let precedentes = null;

  const sauvegarder = () => {
    try {
      localStorage.setItem(CLE, JSON.stringify(entrees));
    } catch {
      $("stockage").textContent = "Ce navigateur bloque l’enregistrement : la liste sera perdue à la fermeture de la page.";
    }
  };

  const uniques = (champ) => {
    const vus = new Map();
    for (const e of entrees) if (!vus.has(cle(e[champ]))) vus.set(cle(e[champ]), e[champ]);
    return [...vus.values()].sort((a, b) => a.localeCompare(b, "fr"));
  };

  const option = (valeur, texte) => {
    const o = el("option", texte);
    o.value = valeur;
    return o;
  };

  const bouton = (texte, precision, action) => {
    const b = el("button", texte, "lien");
    b.type = "button";
    b.setAttribute("aria-label", `${texte} ${precision}`);
    b.addEventListener("click", action);
    return b;
  };

  const ligne = (e, estPlusBas) => {
    const tr = el("tr");
    const sku = el("td");
    sku.append(el("span", e.sku, "client"));
    if (e.description) sku.append(el("small", e.description));
    const fournisseur = el("td", e.fournisseur);
    if (e.exemple) fournisseur.append(el("small", "exemple"));
    const prix = el("td", argent.format(e.prix), "num");
    if (estPlusBas) {
      const s = el("small");
      s.append(el("span", "Plus bas", "bas"));
      prix.append(s);
    }
    const actions = el("td");
    const nom = `${e.sku}, ${e.fournisseur}`;
    actions.append(bouton("Modifier", nom, () => modifier(e)), " ", bouton("Supprimer", nom, () => supprimer(e)));
    tr.append(sku, fournisseur, prix, actions);
    return tr;
  };

  const afficher = () => {
    const choisi = $("filtre").value;
    const fournisseurs = uniques("fournisseur");
    $("filtre").replaceChildren(option("", "Tous les fournisseurs"), ...fournisseurs.map((f) => option(cle(f), f)));
    $("filtre").value = fournisseurs.some((f) => cle(f) === choisi) ? choisi : "";
    $("liste-fournisseurs").replaceChildren(...fournisseurs.map((f) => option(f)));
    $("liste-sku").replaceChildren(...uniques("sku").map((s) => option(s)));

    // Prix le plus bas par SKU, calculé sur toute la liste et non sur la vue filtrée.
    const prixParSku = new Map();
    for (const e of entrees) prixParSku.set(cle(e.sku), [...(prixParSku.get(cle(e.sku)) ?? []), e.prix]);
    const estPlusBas = (e) => {
      const prix = prixParSku.get(cle(e.sku));
      return e.prix === Math.min(...prix) && e.prix < Math.max(...prix);
    };

    const q = cle($("recherche").value);
    const f = $("filtre").value;
    const visibles = entrees
      .filter((e) => (!f || cle(e.fournisseur) === f) && normaliser(`${e.sku} ${e.description}`).includes(q))
      .sort((a, b) => a.sku.localeCompare(b.sku, "fr", { numeric: true, sensitivity: "base" }) || a.prix - b.prix);

    if (visibles.length) {
      $("lignes").replaceChildren(...visibles.map((e) => ligne(e, estPlusBas(e))));
    } else {
      const td = el("td", entrees.length
        ? "Aucun SKU ne correspond. Changez la recherche ou le fournisseur."
        : "Aucun SKU pour l’instant. Ajoutez le premier avec le formulaire.");
      td.colSpan = 4;
      const tr = el("tr");
      tr.append(td);
      $("lignes").replaceChildren(tr);
    }
    const n = new Set(visibles.map((e) => cle(e.sku))).size;
    $("compte").textContent = `${n} SKU, ${visibles.length} prix`;
    $("exemples").hidden = !entrees.some((e) => e.exemple);
  };

  const remplacer = (nouvelles) => {
    entrees = nouvelles;
    sauvegarder();
    afficher();
  };

  const signaler = (texte, champ) => {
    $("erreur").textContent = texte;
    for (const id of ["sku", "fournisseur", "prix"]) $(id).removeAttribute("aria-invalid");
    if (champ) {
      $(champ).setAttribute("aria-invalid", "true");
      $(champ).focus();
    }
  };

  const viderFormulaire = () => {
    enModification = null;
    $("formulaire").reset();
    signaler("");
    $("titre-form").textContent = "Ajouter un SKU";
    $("enregistrer").textContent = "Ajouter";
    $("annuler").hidden = true;
  };

  const modifier = (e) => {
    viderFormulaire();
    enModification = e.id;
    $("sku").value = e.sku;
    $("description").value = e.description;
    $("fournisseur").value = e.fournisseur;
    $("prix").value = String(e.prix).replace(".", ",");
    $("titre-form").textContent = "Modifier le SKU";
    $("enregistrer").textContent = "Enregistrer";
    $("annuler").hidden = false;
    $("formulaire").scrollIntoView({ block: "nearest" });
    $("prix").focus();
  };

  const retirer = (gardees, texte) => {
    precedentes = entrees;
    if (!gardees.some((e) => e.id === enModification)) viderFormulaire();
    remplacer(gardees);
    $("avis-texte").textContent = texte;
    $("avis").hidden = false;
  };
  const supprimer = (e) => retirer(entrees.filter((x) => x.id !== e.id), `${e.sku} (${e.fournisseur}) supprimé.`);

  $("formulaire").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const sku = nettoyer($("sku").value).toUpperCase();
    const fournisseur = nettoyer($("fournisseur").value);
    const prix = lirePrix($("prix").value);
    if (!sku) return signaler("Entrez un SKU.", "sku");
    if (!fournisseur) return signaler("Entrez un fournisseur.", "fournisseur");
    if (Number.isNaN(prix)) return signaler("Entrez un prix valide, par exemple 12,50 (4 décimales au maximum).", "prix");

    const autres = entrees.filter((e) => e.id !== enModification);
    const memeSku = autres.filter((e) => cle(e.sku) === cle(sku));
    if (memeSku.some((e) => cle(e.fournisseur) === cle(fournisseur))) {
      return signaler(`${sku} a déjà un prix chez ${fournisseur}. Modifiez la ligne existante.`, "fournisseur");
    }

    let description = nettoyer($("description").value);
    // Ajouter un fournisseur sans description reprend celle du SKU existant.
    if (!description && enModification === null) description = memeSku[0]?.description ?? "";

    const id = enModification ?? Math.max(0, ...entrees.map((e) => e.id)) + 1;
    $("avis").hidden = true;
    remplacer([
      ...autres.map((e) => (memeSku.includes(e) ? { ...e, description } : e)),
      { id, sku, description, fournisseur, prix },
    ]);
    const ajout = enModification === null;
    viderFormulaire();
    if (ajout) $("sku").focus();
  });

  $("annuler").addEventListener("click", viderFormulaire);
  $("retablir").addEventListener("click", () => {
    $("avis").hidden = true;
    remplacer(precedentes);
  });
  $("retirer-exemples").addEventListener("click", () => retirer(entrees.filter((e) => !e.exemple), "Exemples retirés."));
  $("recherche").addEventListener("input", afficher);
  $("filtre").addEventListener("change", afficher);
  // Garde deux onglets du navigateur synchronisés.
  addEventListener("storage", (e) => {
    if (e.key === CLE) { entrees = charger(); $("avis").hidden = true; afficher(); }
  });
  afficher();
}
