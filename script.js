const NEIGHBOR_TYPES = [
  "Profesor",
  "Hombre amable",
  "Surfista",
  "Anciano",
  "Abuelita amable",
  "Carpintero con hacha",
  "Hambre sangrienta",
  "Bicho raro",
  "Chillador",
  "Sheriff de la infeccion",
];

const state = {
  playerCount: 2,
  names: [],
  roles: [],
  activeRoles: false,
  panelCode: "",
  panelUnlocked: false,
};

const playerCountSelect = document.querySelector("#player-count");
const cardsContainer = document.querySelector("#cards-container");
const rolesList = document.querySelector("#roles-list");
const shuffleBtn = document.querySelector("#shuffle-btn");
const activeRolesBtn = document.querySelector("#active-roles-btn");
const panelCodeInput = document.querySelector("#panel-code-input");
const unlockPanelBtn = document.querySelector("#unlock-panel-btn");
const panelMessage = document.querySelector("#panel-message");

const SUBROLES = {
  Vecino: ["Normal", "Cambiaformas"],
  Victima: ["Normal", "Medico"],
};

function getRandomInt(max) {
  if (max <= 0) {
    return 0;
  }

  if (window.crypto?.getRandomValues) {
    const randomValues = new Uint32Array(1);
    const maxUint32 = 4294967296;
    const limit = maxUint32 - (maxUint32 % max);

    let randomNumber;
    do {
      window.crypto.getRandomValues(randomValues);
      randomNumber = randomValues[0];
    } while (randomNumber >= limit);

    return randomNumber % max;
  }

  return Math.floor(Math.random() * max);
}

function shuffle(array) {
  const copy = [...array];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = getRandomInt(index + 1);
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }

  return copy;
}

function generatePanelCode() {
  return String(1000 + getRandomInt(9000));
}

function getNeighborCount(playerCount) {
  if (playerCount <= 5) {
    return 1;
  }

  if (playerCount >= 6 && playerCount <= 9) {
    return 2;
  }

  return 4;
}

function createRoles(playerCount) {
  const neighborCount = getNeighborCount(playerCount);
  const roles = [];
  const selectedNeighborTypes = shuffle(NEIGHBOR_TYPES).slice(0, neighborCount);

  for (let index = 0; index < neighborCount; index += 1) {
    const type = selectedNeighborTypes[index];
    roles.push({
      label: neighborCount === 1 ? `Vecino: ${type}` : `Vecino ${index + 1}: ${type}`,
      team: "Vecino",
      subrole: shuffle(SUBROLES.Vecino)[0],
    });
  }

  const fillerRole = "Victima";
  for (let index = neighborCount; index < playerCount; index += 1) {
    roles.push({
      label: fillerRole,
      team: fillerRole,
      subrole: shuffle(SUBROLES.Victima)[0],
    });
  }

  return shuffle(roles);
}

function ensureNamesLength(playerCount) {
  const nextNames = Array.from({ length: playerCount }, (_, index) => state.names[index] || "");
  state.names = nextNames;
}

function buildSelectOptions() {
  const options = Array.from({ length: 14 }, (_, index) => index + 2)
    .map((count) => `<option value="${count}">${count} jugadores</option>`)
    .join("");

  playerCountSelect.innerHTML = options;
  playerCountSelect.value = String(state.playerCount);
}

function renderCards() {
  cardsContainer.innerHTML = "";
  activeRolesBtn.textContent = state.activeRoles ? "Roles activos" : "Roles inactivos";
  activeRolesBtn.classList.toggle("is-active", state.activeRoles);

  state.roles.forEach((role, index) => {
    const subroleMarkup = state.activeRoles
      ? `<p class="subrole-copy">Rol extra: <span>${role.subrole}</span></p>`
      : "";
    const panelCodeMarkup = role.team === "Vecino"
      ? `<p class="panel-code-copy">Codigo del panel: <span>${state.panelCode}</span></p>`
      : "";

    const card = document.createElement("article");
    card.className = "player-card";
    card.innerHTML = `
      <div class="player-card-inner">
        <div class="card-face card-front">
          <div>
            <p class="card-title">Carta ${index + 1}</p>
            <p class="card-copy">Escribe el nombre del jugador y luego voltea la carta para ver el rol.</p>
          </div>
          <div>
            <input
              class="name-input"
              type="text"
              maxlength="24"
              placeholder="Nombre del jugador"
              aria-label="Nombre del jugador ${index + 1}"
              data-index="${index}"
            >
          </div>
          <div class="card-front-actions">
            <span class="hint">Rol oculto</span>
            <button type="button" data-action="flip">Voltear</button>
          </div>
        </div>
        <div class="card-face card-back">
          <div>
            <span class="role-pill">${role.team}</span>
            <p class="role-name">${role.label}</p>
            ${subroleMarkup}
            ${panelCodeMarkup}
          </div>
          <p class="card-copy">
            ${state.names[index] ? `${state.names[index]}, este es tu rol.` : "Este es el rol asignado a esta carta."}
          </p>
          <div class="card-back-actions">
            <span class="hint" style="color: rgba(255, 248, 243, 0.85);">Mantén el secreto</span>
            <button type="button" data-action="flip">Ocultar</button>
          </div>
        </div>
      </div>
    `;

    const flipButtons = card.querySelectorAll('[data-action="flip"]');
    const input = card.querySelector(".name-input");
    input.value = state.names[index] || "";

    flipButtons.forEach((button) => {
      button.addEventListener("click", () => {
        card.classList.toggle("is-flipped");
      });
    });

    input.addEventListener("input", (event) => {
      const { value, dataset } = event.target;
      const targetIndex = Number(dataset.index);
      state.names[targetIndex] = value;
      renderRolesPanel();
    });

    cardsContainer.appendChild(card);
  });
}

function renderRolesPanel() {
  rolesList.classList.toggle("roles-hidden", !state.panelUnlocked);
  unlockPanelBtn.textContent = state.panelUnlocked ? "Cerrar panel" : "Entrar al panel";
  unlockPanelBtn.classList.toggle("is-active", state.panelUnlocked);

  if (state.panelUnlocked) {
    panelMessage.textContent = "Panel desbloqueado. Aqui solo se muestran los roles principales.";
  } else {
    panelMessage.textContent = "Introduce el codigo secreto para abrir el panel de roles.";
  }

  rolesList.innerHTML = state.roles
    .map((role, index) => {
      const playerName = state.names[index]?.trim() || `Jugador ${index + 1}`;

      return `
        <article class="role-item">
          <p class="role-item-name">${playerName}</p>
          <p class="role-item-role">${role.label}</p>
        </article>
      `;
    })
    .join("");
}

function rerollRoles() {
  ensureNamesLength(state.playerCount);
  state.roles = createRoles(state.playerCount);
  state.panelCode = generatePanelCode();
  state.panelUnlocked = false;
  panelCodeInput.value = "";
  renderCards();
  renderRolesPanel();
}

playerCountSelect.addEventListener("change", (event) => {
  state.playerCount = Number(event.target.value);
  ensureNamesLength(state.playerCount);
  rerollRoles();
});

shuffleBtn.addEventListener("click", () => {
  rerollRoles();
});

activeRolesBtn.addEventListener("click", () => {
  state.activeRoles = !state.activeRoles;
  renderCards();
  renderRolesPanel();
});

unlockPanelBtn.addEventListener("click", () => {
  if (state.panelUnlocked) {
    state.panelUnlocked = false;
    panelCodeInput.value = "";
    renderRolesPanel();
    return;
  }

  if (panelCodeInput.value === state.panelCode) {
    state.panelUnlocked = true;
    renderRolesPanel();
    return;
  }

  panelMessage.textContent = "Codigo incorrecto. Solo los vecinos pueden abrir este panel.";
  panelCodeInput.value = "";
  panelCodeInput.focus();
});

panelCodeInput.addEventListener("input", (event) => {
  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 4);
});

panelCodeInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    unlockPanelBtn.click();
  }
});

buildSelectOptions();
ensureNamesLength(state.playerCount);
rerollRoles();
