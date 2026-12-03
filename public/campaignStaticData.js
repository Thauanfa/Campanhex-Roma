// src/sessionsData.ts
var SESSION_DAYS = [
  {
    id: "29/11/2026",
    dayNumber: 1,
    title: "Dia 29/11",
    romanDate: "Final de Maio",
    chapterTitle: "Espinha de Baal-Hammon",
    location: "Sul de Cartago \xB7 Espinha de Baal-Hammon",
    paragraphs: [
      "# \u{1F4DC} Resumo da Sess\xE3o: A Travessia da Espinha de Baal",
      "### \u26FA A Comitiva (NPCs Contratados)",
      "O mestre estabeleceu as mec\xE2nicas da comitiva no in\xEDcio da sess\xE3o:",
      '-  **O Guia (Amastan, "O Mordido"):** Concede vantagem em testes de Sobreviv\xEAncia e Natureza para navega\xE7\xE3o, impede que o grupo seja surpreendido e pode garantir sucesso autom\xE1tico em um perigo ambiental (em troca de ficar ferido ou exausto).',
      "-  **3 Ajudantes de Acampamento:**",
      "-   **Mago, o Cozinheiro** (50 anos, baixinho, careca e barrigudo).",
      "-   **Rufus, o Mudo** (30 anos, gigante gentil de quase 2m de altura, teve a l\xEDngua cortada).",
      "-   **Safi** (16 anos, nativa de olhos cor de mel, empolgada com aventuras).",
      '-   *B\xF4nus dos Ajudantes:* Enquanto a maioria estiver viva, anulam o *debuff* da regi\xE3o que dificulta o descanso, cuidam dos turnos de vigia noturna e servem como "mochilas vivas" em combate (entregam itens usando a\xE7\xE3o b\xF4nus/livre).',
      "-  **2 Soldados (Ex-legion\xE1rios):**",
      '-   **D\xE9cimus, "O Muralha"**.',
      '-   **Varro, "O Vesgo"** (ironicamente \xF3timo com arco e dardos).',
      '-   *B\xF4nus dos Soldados:* \xDAteis apenas em combate para atacar ou "tancar" ataques pelos jogadores.'
    ]
  }
];
function normalizeSessionDays(entries) {
  return entries.map((entry, index) => {
    const dayNumber = typeof entry.dayNumber === "number" && Number.isFinite(entry.dayNumber) ? entry.dayNumber : index + 1;
    const title = entry.title?.trim() || `Dia ${dayNumber}`;
    const id = entry.id?.trim() || `dia-${dayNumber}`;
    return {
      id,
      dayNumber,
      title,
      romanDate: entry.romanDate?.trim() || `Dia ${dayNumber}`,
      chapterTitle: entry.chapterTitle?.trim() || "Registro da Sess\xE3o",
      location: entry.location?.trim() || "Roma",
      paragraphs: Array.isArray(entry.paragraphs) ? entry.paragraphs.filter((p) => typeof p === "string" && p.trim().length > 0) : []
    };
  });
}

// src/npcsData.ts
var NPCS_LIST = [
  {
    id: "caio-valerio",
    name: "Caio Val\xE9rio M\xE1ximo",
    role: "Senador \xB7 Fac\xE7\xE3o Conservadora",
    image: "/src/assets/images/npc_caio_valerio_1796082487973.jpg",
    relationships: {
      player1: "Amig\xE1vel",
      player2: "Amig\xE1vel",
      player3: "Neutra"
    },
    description: [
      "Patr\xEDcio veterano de linhagem antiga no Monte Palatino, Caio Val\xE9rio ocupa cadeira na C\xFAria Host\xEDlia h\xE1 quase tr\xEAs d\xE9cadas. Embora evite confrontos abertos no plen\xE1rio, controla uma discreta rede de escribas, clientes e mensageiros particulares dentro das muralhas de Roma.",
      "Foi ele quem confiou ao grupo os primeiros salvo-condutos para investigar o desaparecimento dos suprimentos da Nona Legi\xE3o. Val\xE9rio teme que o esc\xE2ndalo desencadeie uma nova guerra civil entre as casas ligadas ao comando do Reno.",
      "Em reuni\xF5es reservadas nas termas ou em sua biblioteca particular, mant\xE9m postura solene e calculista, oferecendo recursos financeiros e acesso aos arquivos senatoriais em troca de absoluto sigilo sobre o envolvimento de sua fam\xEDlia.",
      "Caso descubram que seu sobrinho aparece nos manifestos apreendidos no Emporium, sua lealdade poder\xE1 ser testada entre a preserva\xE7\xE3o da Rep\xFAblica e a honra de seu pr\xF3prio sangue."
    ]
  },
  {
    id: "decimo-varo",
    name: "D\xE9cimo L\xFAcio Varo",
    role: "Centuri\xE3o da Legio IX",
    image: "/src/assets/images/npc_decimo_varo_1796082489521.jpg",
    relationships: {
      player1: "Amig\xE1vel",
      player2: "Amig\xE1vel",
      player3: "Amig\xE1vel"
    },
    description: [
      "Forjado em vinte anos de servi\xE7o pelas fronteiras da G\xE1lia e da Germ\xE2nia, D\xE9cimo L\xFAcio Varo carrega no rosto e na armadura as marcas de quem sempre marchou na vanguarda da primeira coorte. Fala pouco, mede aliados pelos atos em combate e despreza intrigas palacianas.",
      "Quando metade de sua guarni\xE7\xE3o desapareceu sob ordens falsificadas de cera negra, Varo resistiu com sete legion\xE1rios leais dentro do Castrum Nono at\xE9 a chegada dos aventureiros pela Via Flaminia.",
      "Reconhece o grupo como irm\xE3os de armas e compartilha sem reservas mapas militares atualizados, senhas de acampamento e informa\xE7\xF5es sobre o tr\xE1fico de armas que alimenta os rebeldes al\xE9m do limes.",
      "Seu \xFAnico objetivo declarado \xE9 recuperar a \xE1guia desaparecida da companhia e levar os traidores diante da lei marcial antes da chegada do inverno."
    ]
  },
  {
    id: "livia-aurelia",
    name: "L\xEDvia Aur\xE9lia",
    role: "Procuradora Naval de \xD3stia",
    image: "/src/assets/images/npc_livia_aurelia_1796082489020.jpg",
    relationships: {
      player1: "Amig\xE1vel",
      player2: "Neutra",
      player3: "Hostil"
    },
    description: [
      "Respons\xE1vel pelos registros portu\xE1rios de gr\xE3os, ferro e tributos que abastecem a capital a partir do Mare Nostrum, L\xEDvia Aur\xE9lia conhece cada navio mercante que atraca entre \xD3stia e o Emporium fluvial.",
      "Sua alian\xE7a com o grupo \xE9 estritamente transacional: liberou cavalos de posta e documentos navais apenas ap\xF3s garantir que qualquer carregamento confiscado passasse primeiro sob sua cust\xF3dia oficial.",
      "Mant\xE9m espi\xF5es entre estivadores eg\xEDpcios e capit\xE3es da Hisp\xE2nia, preferindo resolver impasses com contratos selados ou press\xF5es comerciais em vez de l\xE2minas.",
      "Embora admire a ousadia de alguns membros da party, desconfia profundamente de quem questiona sua autoridade nas docas e n\xE3o hesitar\xE1 em fechar os portos caso seus interesses sejam amea\xE7ados."
    ]
  },
  {
    id: "flavia-sulpicia",
    name: "Fl\xE1via Sulp\xEDcia",
    role: "\xC1ugure do Templo de Marte",
    image: "/src/assets/images/npc_flavia_sulpicia_1796082489458.jpg",
    relationships: {
      player1: "Neutra",
      player2: "Neutra",
      player3: "Amig\xE1vel"
    },
    description: [
      "Guardi\xE3 dos press\xE1gios sagrados junto \xE0s colunatas do Campo de Marte, Fl\xE1via Sulp\xEDcia dedica os dias \xE0 leitura das chamas dos braseiros, do voo das aves e dos antigos livros sibilinos mantidos sob chave sacerdotal.",
      "Antes mesmo do mensageiro cair nos degraus do Senado, ela j\xE1 havia alertado os tribunos sobre tr\xEAs \xE1guias envoltas em n\xE9voa vermelha. Suas palavras costumam soar enigm\xE1ticas, pois evita apontar culpados sem antes confirmar a vontade dos deuses.",
      "Entregou ao grupo uma tabuinha de cera com tr\xEAs nomes riscados e pode decifrar inscri\xE7\xF5es arcaicas encontradas no santu\xE1rio submerso ao norte da fronteira.",
      "Permanece observadora distante dos conflitos pol\xEDticos, guiada apenas pelos press\xE1gios que anunciam se Roma sobreviver\xE1 \xE0 conspira\xE7\xE3o atual."
    ]
  },
  {
    id: "marco-sejano",
    name: "Marco \xC9lio Sejano",
    role: "Prefeito da Guarda Pretoriana",
    image: "/src/assets/images/npc_marco_sejano_1796082490906.jpg",
    relationships: {
      player1: "Hostil",
      player2: "Hostil",
      player3: "Neutra"
    },
    description: [
      "Comandante implac\xE1vel das coortes aquarteladas pr\xF3ximas ao Palatino, Marco \xC9lio Sejano enxerga qualquer investiga\xE7\xE3o independente dentro da cidade como afronta direta \xE0 autoridade da Guarda Pretoriana.",
      "Desde que o grupo ocultou o cilindro de bronze da Nona Legi\xE3o na noite das Kalendas de Mar\xE7o, suas patrulhas passaram a vigiar as casas seguras pr\xF3ximas ao Teatro de Marcelo e interceptar mensageiros ligados ao senador Val\xE9rio.",
      "Frio, met\xF3dico e cercado por informantes em todas as tavernas da Subura, Sejano busca provas de trai\xE7\xE3o contra seus rivais no Senado para consolidar poder absoluto sobre a guarda da capital.",
      "Qualquer encontro aberto com ele exige cautela extrema: uma \xFAnica contradi\xE7\xE3o diante de seus oficiais pode resultar em pris\xE3o imediata por sedi\xE7\xE3o."
    ]
  },
  {
    id: "publio-crasso",
    name: "P\xFAblio Lic\xEDnio Crasso",
    role: "Tribuno da Fronteira do Reno",
    image: "/src/assets/images/npc_publio_crasso_1796082491380.jpg",
    relationships: {
      player1: "Hostil",
      player2: "Hostil",
      player3: "Hostil"
    },
    description: [
      "Herdeiro ambicioso de uma casa equestre endividada, P\xFAblio Lic\xEDnio Crasso abandonou seu posto oficial na G\xE1lia Cisalpina para conduzir desvios secretos de armas legion\xE1rias e rel\xEDquias antigas rumo ao norte.",
      "Os livros-raz\xE3o apreendidos nos armaz\xE9ns do Emporium ligam diretamente sua assinatura aos carregamentos trocados por ouro n\xE3o cunhado e \xE0s ordens em cera negra que dividiram a guarni\xE7\xE3o do Castrum Nono.",
      "Arrogante e cercado por mercen\xE1rios recrutados fora do Imp\xE9rio, Crasso considera o grupo o \xFAnico obst\xE1culo restante entre seus planos no santu\xE1rio antigo e um acordo clandestino com emiss\xE1rios orientais.",
      "Ap\xF3s a perda do cofre com os pergaminhos originais na n\xE9voa do bosque, jurou eliminar todos os integrantes da party antes que seus nomes cheguem ao plen\xE1rio em Roma."
    ]
  }
];
function normalizeStance(value) {
  const normalized = (value || "").trim().toLowerCase();
  if (normalized === "amig\xE1vel" || normalized === "amigavel" || normalized === "aliado") {
    return "Amig\xE1vel";
  }
  if (normalized === "hostil" || normalized === "inimigo") {
    return "Hostil";
  }
  return "Neutra";
}
function stanceToScore(stance) {
  if (stance === "Amig\xE1vel") return 1;
  if (stance === "Hostil") return -1;
  return 0;
}
function computePartyRelationship(relationships) {
  const sum = stanceToScore(relationships.player1) + stanceToScore(relationships.player2) + stanceToScore(relationships.player3);
  const average = sum / 3;
  if (average >= 0.5) return "Amig\xE1vel";
  if (average <= -0.5) return "Hostil";
  return "Neutra";
}
function slugifyNpcId(name, index) {
  const slug = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || `npc-${index + 1}`;
}
function normalizeNpcEntries(entries) {
  return entries.map((entry, index) => {
    const name = entry.name?.trim() || `Personagem ${index + 1}`;
    const id = entry.id?.trim() || slugifyNpcId(name, index);
    const relationships = {
      player1: normalizeStance(entry.relationships?.player1),
      player2: normalizeStance(entry.relationships?.player2),
      player3: normalizeStance(entry.relationships?.player3)
    };
    const descriptionList = Array.isArray(entry.description) ? entry.description : typeof entry.description === "string" ? entry.description.split(/\n+/) : [];
    const description = descriptionList.map((p) => p.trim()).filter((p) => p.length > 0);
    return {
      id,
      name,
      role: entry.role?.trim() || "",
      image: entry.image?.trim() || "",
      relationships,
      partyRelationship: computePartyRelationship(relationships),
      description
    };
  });
}

// src/playerNotesData.ts
var PLAYER_NOTE_CHARACTERS = [
  {
    id: "ulrich-baltazar",
    name: "Ulrich Baltazar",
    subtitle: "Caderno de Campanha"
  },
  {
    id: "aurelia-pazzi",
    name: "Aurelia Pazzi",
    subtitle: "Caderno de Campanha"
  }
];

// src/campaignStaticData.ts
function resolveStaticAssetUrl(rawPath) {
  const trimmed = typeof rawPath === "string" ? rawPath.trim() : "";
  if (!trimmed) return "";
  if (/^(https?:|data:|blob:|\.?\.\/)/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `.${trimmed}`;
  }
  return `./${trimmed}`;
}
export {
  NPCS_LIST,
  PLAYER_NOTE_CHARACTERS,
  SESSION_DAYS,
  normalizeNpcEntries,
  normalizeSessionDays,
  resolveStaticAssetUrl
};
