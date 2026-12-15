// Checklist : aucune donnée enregistrée (les cases se remettent à zéro au rechargement)
(() => {
    const items = [...document.querySelectorAll('.cl-item')];
    const choix = [...document.querySelectorAll('.cl-choice input[type="radio"]')];
    const compteur = document.getElementById('cl-progress');
    const barre = document.getElementById('cl-bar');
    const jauge = barre.querySelector('i');

    // Valeur choisie pour un groupe de boutons (patient, sejour), ou '' si rien
    const radios = [...document.querySelectorAll('input[type="radio"]')];
    const valeur = nom => (radios.find(r => r.name === nom && r.checked) || {}).value || '';

    // Une ligne Oui/Non est faite dès qu'un choix est donné ; une case simple quand elle est cochée
    const fait = item => item.classList.contains('cl-yn')
        ? !!item.querySelector('input:checked')
        : item.querySelector('input').checked;

    function visible(item) {
        for (const nom of ['patient', 'sejour', 'docs']) {
            const requis = item.dataset[nom];
            if (requis && requis !== valeur(nom)) return false;
        }
        return true;
    }

    function maj() {
        let total = 0;
        let faits = 0;
        items.forEach(item => {
            const ok = visible(item);
            item.hidden = !ok;
            if (ok) {
                total++;
                if (fait(item)) faits++;
            }
        });
        document.querySelectorAll('.cl-group').forEach(g => {
            g.hidden = !g.querySelector('.cl-item:not([hidden])');
        });
        const hint = document.querySelector('.cl-hint');
        const noms = [...new Set(choix.map(r => r.name))];
        if (hint) hint.hidden = noms.every(n => valeur(n));
        const fini = total > 0 && faits === total;
        compteur.textContent = fini ? 'Tout est fait ✓' : faits + ' / ' + total;
        compteur.classList.toggle('is-done', fini);
        barre.classList.toggle('is-done', fini);
        jauge.style.width = total ? (100 * faits / total) + '%' : '0';
    }

    document.addEventListener('change', maj);

    document.getElementById('cl-reset').addEventListener('click', () => {
        items.forEach(item => { item.querySelectorAll('input').forEach(i => { i.checked = false; }); });
        choix.forEach(r => { r.checked = r.hasAttribute('checked'); });
        maj();
        document.getElementById('cl-app').ownerDocument.defaultView.scrollTo(0, 0);
    });

    maj();

    // Fenêtre détachée (Document Picture-in-Picture : Chrome et Edge), toujours au premier plan
    const app = document.getElementById('cl-app');
    const bouton = document.getElementById('cl-detach');
    const placeholder = document.getElementById('cl-detached');
    let fenetre = null;

    if (window.documentPictureInPicture && bouton) {
        bouton.hidden = false;

        const rapatrier = () => {
            if (!fenetre) return;
            const f = fenetre;
            fenetre = null;
            placeholder.hidden = true;
            bouton.textContent = 'Détacher';
            placeholder.before(app);
            try { f.close(); } catch (e) { /* déjà fermée */ }
            maj();
        };

        bouton.addEventListener('click', async () => {
            if (fenetre) { rapatrier(); return; }
            try {
                fenetre = await window.documentPictureInPicture.requestWindow({ width: 360, height: 560 });
            } catch (e) { fenetre = null; return; }
            const doc = fenetre.document;
            // Mêmes styles et même taille de texte que la page
            [...document.querySelectorAll('link[rel="stylesheet"]')].forEach(l => {
                const lien = doc.createElement('link');
                lien.rel = 'stylesheet';
                lien.href = l.href;
                doc.head.appendChild(lien);
            });
            // Fenêtre détachée : texte un peu plus petit que la page pour gagner de la place
            const base = parseFloat(document.documentElement.style.fontSize) || 100;
            doc.documentElement.style.fontSize = (base * 0.85) + '%';
            doc.title = document.title;
            const conteneur = doc.createElement('main');
            conteneur.className = 'cl-main cl-pip';
            doc.body.appendChild(conteneur);
            conteneur.appendChild(app);
            doc.addEventListener('change', maj);
            placeholder.hidden = false;
            bouton.textContent = 'Rapatrier';
            fenetre.addEventListener('pagehide', rapatrier);
        });

        document.getElementById('cl-attach').addEventListener('click', rapatrier);
    }
})();
