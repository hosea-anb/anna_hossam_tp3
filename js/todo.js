// TP3 · Partie B : la liste de tâches

const titre = document.querySelector("#bienvenue");
const deconnexion = document.querySelector("#deconnexion");
const formTache = document.querySelector("#form-tache");
const champTache = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const chargement = document.querySelector("#chargement");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");
const boutonsFiltre = document.querySelectorAll(".filtre");

// ----- Étape 6 : accueillir l'utilisateur -----
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

if (!username) {
  // Pas de nom dans l'URL : retour à la page de connexion
  window.location.href = "login.html";
} else {
  titre.textContent = `Bienvenue, ${username} !`;
}

let taches = [];
let filtreActif = "toutes";

// Affiche un message dans #message (rouge si erreur), éventuellement effacé après un délai
let minuteurMessage;
const afficherMessage = (texte, estErreur = false, duree = 0) => {
  clearTimeout(minuteurMessage);
  message.textContent = texte;
  message.classList.toggle("erreur", estErreur);
  if (duree > 0) {
    minuteurMessage = setTimeout(() => {
      message.textContent = "";
      message.classList.remove("erreur");
    }, duree);
  }
};

// ----- Étape 7 : charger les tâches avec fetch -----
async function chargerTaches() {
  try {
    const reponse = await fetch("data/taches.json");
    if (!reponse.ok) {
      throw new Error(`Erreur HTTP ${reponse.status}`);
    }
    taches = await reponse.json();
    afficherTaches();
  } catch (erreur) {
    afficherMessage("Impossible de charger les tâches.", true);
  } finally {
    chargement.hidden = true;
  }
}

// ----- Étapes 8, 11 et 12 : afficher les tâches (avec filtre et compteur) -----
function afficherTaches() {
  liste.innerHTML = "";

  // Étape 12 : on ne garde que les tâches correspondant au filtre actif
  const tachesAffichees = taches.filter(t => {
    if (filtreActif === "afaire") return !t.terminee;
    if (filtreActif === "terminees") return t.terminee;
    return true;
  });

  // Étape 8 : un <li> par tâche
  tachesAffichees.forEach(tache => {
    const li = document.createElement("li");

    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.checked = tache.terminee;
    // L'index dans le tableau complet (pas dans la liste filtrée)
    caseACocher.dataset.index = taches.indexOf(tache);

    const span = document.createElement("span");
    span.textContent = tache.texte;

    if (tache.terminee) {
      li.classList.add("terminee");
    }

    li.append(caseACocher, span);
    liste.append(li);
  });

  // Étape 11 : compter les tâches terminées avec reduce
  const nbTerminees = taches.reduce((total, t) => (t.terminee ? total + 1 : total), 0);
  compteur.textContent = `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;
}

// ----- Étape 9 : ajouter une tâche -----
formTache.addEventListener("submit", (e) => {
  e.preventDefault();
  const texte = champTache.value.trim();

  if (texte === "") {
    return; // champ vide : on ne fait rien
  }

  const existante = taches.find(t => t.texte.toUpperCase() === texte.toUpperCase());
  if (existante) {
    afficherMessage("Cette tâche existe déjà.", true);
    return;
  }

  taches.push({ texte: texte, terminee: false });
  champTache.value = "";
  afficherTaches();
  afficherMessage("Tâche ajoutée ✔", false, 2000);
});

// ----- Étape 10 : cocher une tâche (délégation d'événement) -----
liste.addEventListener("change", (e) => {
  if (e.target.type === "checkbox") {
    const index = Number(e.target.dataset.index);
    taches[index].terminee = e.target.checked;
    afficherTaches();
  }
});

// ----- Étape 12 : filtrer les tâches -----
boutonsFiltre.forEach(bouton => {
  bouton.addEventListener("click", () => {
    filtreActif = bouton.dataset.filtre;
    boutonsFiltre.forEach(b => b.classList.remove("actif"));
    bouton.classList.add("actif");
    afficherTaches();
  });
});

// ----- Bonus 1 : supprimer les tâches terminées -----
const boutonSupprimer = document.createElement("button");
boutonSupprimer.type = "button";
boutonSupprimer.textContent = "Supprimer les tâches terminées";
boutonSupprimer.addEventListener("click", () => {
  taches = taches.filter(t => !t.terminee); // on garde seulement les tâches à faire
  afficherTaches();
});
compteur.after(boutonSupprimer);

// ----- Bonus 2 : déconnexion avec message d'au revoir -----
deconnexion.addEventListener("click", (e) => {
  e.preventDefault();
  afficherMessage(`À bientôt, ${username} !`);
  setTimeout(() => {
    window.location.href = "login.html";
  }, 1000);
});

chargerTaches();
