
const DEFAULT_GAME = {
  name: "EGOÍSTA",
  overall: 52,
  ego: 10,
  coins: 500,
  reputation: 0,
  wins: 0,
  level: 1,
  xp: 0,
  chapter: 0,
  weapon: "Finalização precisa",
  flow: "Adormecido",
  awakening: "Não desbloqueado",
  stats: {
    shot: 58,
    dribble: 54,
    pass: 46,
    speed: 51,
    defense: 32
  }
};

let game;

try {
  const saved = JSON.parse(
    localStorage.getItem("egoistRebornSave")
  );

  game = {
    ...DEFAULT_GAME,
    ...saved,
    stats: {
      ...DEFAULT_GAME.stats,
      ...(saved?.stats || {})
    }
  };
} catch {
  game = structuredClone(DEFAULT_GAME);
}

const $ = id => document.getElementById(id);

function saveGame() {
  localStorage.setItem(
    "egoistRebornSave",
    JSON.stringify(game)
  );

  updateInterface();
}

function navigate(page, button) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.add("hidden");
  });

  $(page).classList.remove("hidden");

  document.querySelectorAll(".navigation button").forEach(btn => {
    btn.classList.remove("active");
  });

  if (button) {
    button.classList.add("active");
  } else {
    document.querySelectorAll(".navigation button").forEach(btn => {
      if (btn.getAttribute("onclick")?.includes(`'${page}'`)) {
        btn.classList.add("active");
      }
    });
  }

  if (page === "story") renderStory();
  if (page === "training") renderTraining();
  if (page === "profile") renderProfile();
}

function updateInterface() {
  $("headerOVR").textContent = game.overall;
  $("headerCoins").textContent = game.coins;

  $("homeOVR").textContent = game.overall;
  $("homeEgo").textContent = game.ego;
  $("homeRep").textContent = game.reputation;
  $("homeWins").textContent = game.wins;

  $("levelLabel").textContent = "NÍVEL " + game.level;

  $("xpBar").style.width = game.xp + "%";
  $("xpLabel").textContent = game.xp + " / 100 XP";

  $("playerName").textContent = game.name;

  $("weapon").textContent = game.weapon;
  $("flow").textContent = game.flow;
  $("awakening").textContent = game.awakening;
}

function addXP(amount) {
  game.xp += amount;

  while (game.xp >= 100) {
    game.xp -= 100;
    game.level++;
    game.coins += 100;
    game.ego += 5;
  }
}

// HISTÓRIA

const chapters = [
  {
    speaker: "JINPACHI EGO",
    text: "Bem-vindo ao Blue Lock. Aqui, apenas o atacante mais egoísta sobreviverá. Kira está livre e você tem a bola. Qual será sua decisão?",
    choices: [
      {
        text: "Tentar marcar o gol sozinho.",
        ego: 15,
        reputation: 0,
        xp: 25,
        result: "Você assumiu a responsabilidade. Ego aumentou."
      },
      {
        text: "Passar a bola para Kira.",
        ego: 5,
        reputation: 10,
        xp: 20,
        result: "Você escolheu confiar no companheiro."
      },
      {
        text: "Procurar um espaço antes de decidir.",
        ego: 10,
        reputation: 5,
        xp: 30,
        result: "Você analisou o campo antes de agir."
      }
    ]
  },
  {
    speaker: "ANRI TEIERI",
    text: "Sua primeira decisão chamou atenção. Agora precisamos descobrir suas maiores qualidades. Como deseja treinar?",
    choices: [
      {
        text: "Treinar finalização.",
        ego: 10,
        reputation: 0,
        xp: 25,
        result: "Seu treinamento de finalização começou."
      },
      {
        text: "Treinar dribles.",
        ego: 5,
        reputation: 5,
        xp: 25,
        result: "Seu controle de bola evoluiu."
      },
      {
        text: "Treinar velocidade.",
        ego: 8,
        reputation: 2,
        xp: 25,
        result: "Você decidiu melhorar sua explosão."
      }
    ]
  },
  {
    speaker: "ISAGI YOICHI",
    text: "Então você é o novo jogador? Quero descobrir o que você consegue fazer. Não espere que eu facilite.",
    choices: [
      {
        text: "Aceitar Isagi como rival.",
        ego: 15,
        reputation: 5,
        xp: 30,
        result: "Uma rivalidade começou."
      },
      {
        text: "Observar como Isagi joga.",
        ego: 5,
        reputation: 10,
        xp: 30,
        result: "Você aprendeu observando seu adversário."
      },
      {
        text: "Desafiá-lo diretamente.",
        ego: 20,
        reputation: 0,
        xp: 35,
        result: "Você declarou sua ambição."
      }
    ]
  }
];

function renderStory() {
  const chapter = chapters[game.chapter];

  $("storyChoices").innerHTML = "";

  if (!chapter) {
    $("storyChapter").textContent = "PRIMEIRO ARCO CONCLUÍDO";
    $("storySpeaker").textContent = "JINPACHI EGO";
    $("storyText").textContent =
      "Você concluiu a primeira parte da sua jornada. Sua próxima missão será provar seu valor contra novos adversários.";

    $("storyChoices").innerHTML =
      '<button onclick="restartStory()">REVER HISTÓRIA</button>';

    return;
  }

  $("storyChapter").textContent =
    "CAPÍTULO " + (game.chapter + 1);

  $("storySpeaker").textContent = chapter.speaker;
  $("storyText").textContent = chapter.text;

  chapter.choices.forEach((choice, index) => {
    const button = document.createElement("button");

    button.className = "choice";
    button.textContent = choice.text;

    button.onclick = () => chooseStory(index);

    $("storyChoices").appendChild(button);
  });
}

function chooseStory(index) {
  const chapter = chapters[game.chapter];
  const choice = chapter.choices[index];

  game.ego += choice.ego;
  game.reputation += choice.reputation;

  addXP(choice.xp);

  $("storyFeedback").textContent = choice.result;

  game.chapter++;

  saveGame();
  renderStory();
}

function restartStory() {
  game.chapter = 0;
  $("storyFeedback").textContent = "";
  saveGame();
  renderStory();
}

// PARTIDAS

let match = null;

function newMatch() {
  match = {
    energy: 100,
    turn: 1,
    goals: 0,
    finished: false
  };

  $("score").textContent = "0 - 0";
  $("turn").textContent = "1";
  $("energy").textContent = "100";

  $("matchLog").textContent =
    "A partida começou. Você está com a bola!";

  navigate("match");
}

function play(action) {
  if (!match || match.finished) {
    newMatch();
    return;
  }

  if (match.energy <= 0) {
    finishMatch();
    return;
  }

  let message = "";
  const random = Math.random();

  match.turn++;

  if (action === "dribble") {
    match.energy -= 15;

    const chance = game.stats.dribble / 100;

    if (random < chance) {
      message = "DRIBLE COMPLETO! Você superou o marcador.";
    } else {
      message = "O defensor conseguiu bloquear seu drible.";
    }
  }

  if (action === "pass") {
    match.energy -= 8;

    if (random < game.stats.pass / 100) {
      message = "PASSE PRECISO! Seu companheiro recebeu a bola.";
    } else {
      message = "O passe foi interceptado.";
    }
  }

  if (action === "shoot") {
    match.energy -= 24;

    const chance = game.stats.shot / 100;

    if (random < chance) {
      match.goals++;

      game.coins += 25;
      game.ego += 8;
      game.wins += 0;

      addXP(20);

      message = "GOOOOOOL! Você marcou! +25 moedas.";
    } else {
      message = "O goleiro defendeu seu chute!";
    }
  }

  if (action === "flow") {
    match.energy -= 20;

    if (game.ego >= 25) {
      game.flow = "Zona de Foco";
      game.ego += 3;

      message = "FLOW ATIVADO! Sua concentração aumentou.";
    } else {
      message = "Seu ego ainda não é suficiente para ativar o Flow.";
    }
  }

  match.energy = Math.max(0, match.energy);

  $("score").textContent = match.goals + " - 0";
  $("turn").textContent = match.turn;
  $("energy").textContent = match.energy;

  $("matchLog").textContent = message;

  if (match.energy === 0) {
    finishMatch();
  }

  saveGame();
}

function finishMatch() {
  if (!match || match.finished) return;

  match.finished = true;

  if (match.goals > 0) {
    game.wins++;
    game.reputation += 10;

    $("matchLog").textContent +=
      " Partida concluída! Vitória registrada.";
  } else {
    $("matchLog").textContent +=
      " Partida concluída. Continue treinando!";
  }

  saveGame();
}

// TREINAMENTO

const attributeNames = {
  shot: "CHUTE",
  dribble: "DRIBLE",
  pass: "PASSE",
  speed: "VELOCIDADE",
  defense: "DEFESA"
};

function renderTraining() {
  $("attributeList").innerHTML = "";

  Object.entries(game.stats).forEach(([key, value]) => {
    const div = document.createElement("div");

    div.className = "stat";
    div.style.marginBottom = "10px";

    div.innerHTML = `
      <small>${attributeNames[key]}</small>
      <b>${value}</b>
      <button onclick="train('${key}')">TREINAR +3 · 30 MOEDAS</button>
    `;

    $("attributeList").appendChild(div);
  });
}

function train(attribute) {
  if (game.coins < 30) {
    $("trainingLog").textContent =
      "Você não possui moedas suficientes.";

    return;
  }

  game.coins -= 30;

  game.stats[attribute] += 3;
  game.overall += 1;

  addXP(10);

  $("trainingLog").textContent =
    attributeNames[attribute] + " aumentado em 3 pontos!";

  saveGame();
  renderTraining();
}

// ROLETA

const rewards = [
  {
    name: "Instinto Predador",
    type: "weapon"
  },
  {
    name: "Visão Espacial",
    type: "weapon"
  },
  {
    name: "Drible Fantasma",
    type: "weapon"
  },
  {
    name: "Zona de Foco",
    type: "flow"
  },
  {
    name: "Fome de Gol",
    type: "awakening"
  },
  {
    name: "Velocidade Explosiva",
    type: "weapon"
  }
];

function spin() {
  if (game.coins < 50) {
    $("gachaResult").textContent =
      "Moedas insuficientes para girar.";

    return;
  }

  game.coins -= 50;

  const reward =
    rewards[Math.floor(Math.random() * rewards.length)];

  if (reward.type === "weapon") {
    game.weapon = reward.name;
  }

  if (reward.type === "flow") {
    game.flow = reward.name;
  }

  if (reward.type === "awakening") {
    game.awakening = reward.name;
  }

  $("gachaResult").textContent =
    "NOVA HABILIDADE: " + reward.name;

  saveGame();
}

// CELULAR

const conversations = {
  Ego: [
    "Seu desempenho está sendo analisado.",
    "Você precisa desenvolver uma arma própria.",
    "Não desperdice suas oportunidades."
  ],

  Anri: [
    "Continue evoluindo!",
    "Estamos acompanhando seu desenvolvimento.",
    "Seu próximo desafio está chegando."
  ],

  Isagi: [
    "Quero enfrentar você novamente.",
    "Ainda tenho muito para evoluir.",
    "Não vou perder para você!"
  ],

  Bachira: [
    "Hehe! Seu futebol parece interessante.",
    "Vamos jogar juntos algum dia!",
    "Quero ver suas habilidades!"
  ]
};

function sendMessage(character) {
  const messages = conversations[character];

  const message =
    messages[Math.floor(Math.random() * messages.length)];

  const bubble = document.createElement("p");

  bubble.className = "bubble me";
  bubble.textContent = character + ": " + message;

  $("messages").appendChild(bubble);

  bubble.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}

// PERFIL

function renderProfile() {
  $("pShot").textContent = game.stats.shot;
  $("pDribble").textContent = game.stats.dribble;
  $("pPass").textContent = game.stats.pass;
  $("pSpeed").textContent = game.stats.speed;
  $("pDefense").textContent = game.stats.defense;
}

function changeName() {
  const name = prompt(
    "Digite o nome do seu atacante:",
    game.name
  );

  if (!name || !name.trim()) return;

  game.name = name.trim().slice(0, 20);

  saveGame();
  renderProfile();
}

function resetGame() {
  const confirmReset = confirm(
    "Tem certeza que deseja apagar seu progresso?"
  );

  if (!confirmReset) return;

  localStorage.removeItem("egoistRebornSave");

  game = structuredClone(DEFAULT_GAME);
  match = null;

  saveGame();
  navigate("home");
}

// INICIALIZAÇÃO

updateInterface();
renderTraining();
renderProfile();
renderStory();
    
