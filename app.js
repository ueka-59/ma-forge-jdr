let locked = { accroche: false, objectif: false, lieu: false, ennemi: false, twist: false };
let characters = JSON.parse(localStorage.getItem('forge_data')) || [];

const biblioPersos = ["guerrier", "mage", "voleur", "rodeur"];
const biblioObjets = ["arc", "baton", "bouclier", "casque", "dague", "epee", "plastron"];

const data = {
    fantasy: {
        accroche: ["Un messager ensanglanté arrive", "Une vieille carte trouvée", "Un cri dans la forêt", "Une prime mystérieuse"],
        objectif: ["Tuer le dragon", "Sauver le village", "Voler une idole", "Escorter un marchand"],
        lieu: ["Forêt Maudite", "Donjon Noir", "Pic de Glace", "Cité des Sables"],
        ennemi: ["Nécromancien", "Culte secret", "Guerrier déchu", "Gobelins"],
        twist: ["Le commanditaire trahit", "C'est un piège", "L'objet est maudit", "Le temps est compté"]
    }
};

function openTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(t => t.style.display = 'none');
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).style.display = 'block';
    document.getElementById('btn-' + tabId.replace('tab-', '')).classList.add('active');
}

function toggleFullScreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen();
    else if (document.exitFullscreen) document.exitFullscreen();
}

function rollAll() {
    const theme = document.getElementById('themeSelector').value;
    ['accroche', 'objectif', 'lieu', 'ennemi', 'twist'].forEach(axe => {
        if (!locked[axe]) {
            const list = data[theme][axe];
            document.getElementById(axe).innerText = list[Math.floor(Math.random() * list.length)];
        }
    });
}

function toggleLock(axe) {
    locked[axe] = !locked[axe];
    document.getElementById('card-' + axe).classList.toggle('locked');
    document.querySelector(`#card-${axe} .lock-btn`).innerText = locked[axe] ? "🔒" : "🔓";
}

function addCharacter() {
    characters.push({ id: Date.now(), name: "Nouveau Héros", pv: 10, notes: "", items: [], img: biblioPersos[0] });
    save();
}

function save() {
    localStorage.setItem('forge_data', JSON.stringify(characters));
    render();
}

function render() {
    const list = document.getElementById('char-list');
    if(!list) return;
    list.innerHTML = "";

    characters.forEach((c, index) => {
        const itemsHtml = (c.items || []).map((it, i) => `
            <div style="position:relative; display:inline-block;">
                <img src="inventaire/${it}.png" style="width:45px;height:45px;background:#111;border:1px solid #222;object-fit:contain;" onerror="this.src='inventaire/${it}.jpg'">
                <span onclick="removeItem(${index},${i})" style="position:absolute;top:-5px;right:-5px;background:#d32f2f;color:white;border-radius:50%;width:20px;height:20px;font-size:12px;text-align:center;line-height:20px;cursor:pointer;font-weight:bold;">×</span>
            </div>
        `).join("");

        const div = document.createElement('div');
        div.className = 'char-card';
        div.innerHTML = `
            <img src="pions/${c.img}.png" class="main-pion" onclick="changeAvatar(${index})" onerror="this.src='pions/${c.img}.jpg'">
            <div style="flex-grow:1; width:100%;">
                <input type="text" value="${c.name}" onchange="characters[${index}].name=this.value;save()" style="background:none; border:none; color:white; font-size:20px; font-weight:bold; border-bottom:1px solid #222; width:100%; margin-bottom:10px; outline:none;">
                <div class="pv-controls">
                    <button onclick="characters[${index}].pv--;save()">-</button>
                    <span style="color:#d32f2f; font-weight:bold; font-size:22px; min-width:60px; text-align:center;">${c.pv} PV</span>
                    <button onclick="characters[${index}].pv++;save()">+</button>
                </div>
                <div class="inv-box">
                    <div style="display:flex; justify-content:space-between; font-size:11px; color:#d32f2f; font-weight:bold; margin-bottom:5px;">INVENTAIRE <button onclick="addItem(${index})" style="background:#d32f2f; color:white; border:none; border-radius:3px; padding:3px 8px; cursor:pointer;">+ AJOUTER</button></div>
                    <div class="inv-list">${itemsHtml}</div>
                    <textarea class="notes-area" onchange="characters[${index}].notes=this.value;save()" placeholder="Notes du héros (capacités, passé...)...">${c.notes || ""}</textarea>
                </div>
                <button onclick="deleteChar(${index})" style="background:none; border:none; color:#444; font-size:11px; margin-top:15px; width:100%; text-align:center; cursor:pointer; text-decoration:underline;">🗑 Supprimer le personnage</button>
            </div>
        `;
        list.appendChild(div);
    });
}

function addItem(index) {
    const menu = biblioObjets.map((n, i) => `${i}: ${n}`).join("\n");
    const choix = prompt("Quel objet ?\n" + menu);
    if (choix !== null && biblioObjets[choix]) { characters[index].items.push(biblioObjets[choix]); save(); }
}

function removeItem(charIdx, itemIdx) { characters[charIdx].items.splice(itemIdx, 1); save(); }
function deleteChar(index) { if(confirm("Supprimer ce héros ?")) { characters.splice(index, 1); save(); } }
function changeAvatar(index) {
    const menu = biblioPersos.map((n, i) => `${i}: ${n}`).join("\n");
    const choix = prompt("Changer l'image :\n" + menu);
    if (choix !== null && biblioPersos[choix]) { characters[index].img = biblioPersos[choix]; save(); }
}

window.onload = render;