// TP3 · Partie A : la page de connexion

// ----- Étape 1 : préparer le script -----
const formulaire = document.querySelector("#formulaire");
const champUsername = document.querySelector("#username");
const champPassword = document.querySelector("#password");
const erreurPassword = document.querySelector("#erreur-password");
const bouton = document.querySelector("#bouton");
const message = document.querySelector("#message");

const MOT_DE_PASSE = "javascript2026";

// Fonction fléchée : true si le mot de passe contient au moins 8 caractères
const longueurValide = password => password.length >= 8;

// ----- Étape 2 : valider le mot de passe en direct -----
champPassword.addEventListener("input", () => {
  if (longueurValide(champPassword.value)) {
    erreurPassword.textContent = "";
  } else {
    erreurPassword.textContent = "Le mot de passe doit contenir au moins 8 caractères.";
  }
});

// ----- Étape 3 : vérifier la saisie avec throw -----
function verifierSaisie(username, password) {
  if (username.trim() === "" || password === "") {
    throw new Error("Veuillez remplir tous les champs.");
  }
  if (!longueurValide(password)) {
    throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
  }
}

// ----- Étape 4 : simuler le serveur avec une Promise -----
function verifierConnexion(username, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (password === MOT_DE_PASSE) {
        resolve(username);
      } else {
        reject(new Error("Nom d'utilisateur ou mot de passe incorrect."));
      }
    }, 1500);
  });
}

// ----- Étape 5 : se connecter avec async / await -----
formulaire.addEventListener("submit", async (e) => {
  e.preventDefault(); // empêche le rechargement de la page
  message.textContent = "";

  const username = champUsername.value.trim();
  const password = champPassword.value;

  try {
    verifierSaisie(username, password);
    bouton.disabled = true;
    bouton.textContent = "Connexion…";

    await verifierConnexion(username, password);

    // Succès : on transmet le nom dans l'URL (encodé pour les espaces, accents…)
    window.location.href = `todo.html?username=${encodeURIComponent(username)}`;
  } catch (erreur) {
    message.textContent = erreur.message;
  } finally {
    bouton.disabled = false;
    bouton.textContent = "Se connecter";
  }
});
