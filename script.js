const NEIGHBOR_TYPES = ["Profesor", "Abuelo", "Tipo amable", "Surfero"];

const state = {
  playerCount: 2,
  names: [],
  roles: [],
  showRoles: false,
};

const playerCountSelect = document.querySelector("#player-count");
const cardsContainer = document.querySelector("#cards-container");
const rolesList = document.querySelector("#roles-list");
const toggleRolesBtn = document.querySelector("#toggle-roles-btn");
const shuffleBtn = document.querySelector("#shuffle-btn");

function shuffle(array) {
  const copy = [...array];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }

  return copy;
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
    });
  }

  const fillerRole = "Victima";
  for (let index = neighborCount; index < playerCount; index += 1) {
    roles.push({
      label: fillerRole,
      team: fillerRole,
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

  state.roles.forEach((role, index) => {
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
  rolesList.classList.toggle("roles-hidden", !state.showRoles);
  toggleRolesBtn.textContent = state.showRoles ? "Ocultar roles" : "Mostrar roles";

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

toggleRolesBtn.addEventListener("click", () => {
  state.showRoles = !state.showRoles;
  renderRolesPanel();
});

buildSelectOptions();
ensureNamesLength(state.playerCount);
state.roles = createRoles(state.playerCount);
renderCards();
renderRolesPanel();
