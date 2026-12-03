export interface SessionDay {
  id: string;
  dayNumber: number;
  title: string;
  romanDate: string;
  chapterTitle: string;
  location: string;
  content?: string;
  paragraphs: string[];
}

export type SessionDayInput = Partial<SessionDay> & {
  title: string;
  content?: string;
  markdown?: string;
  paragraphs?: string[];
};

export function normalizeSessionMarkdown(raw: string): string {
  if (typeof raw !== 'string') return '';

  const rawLines = raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, '').replace(/^\t+/, (tabs) => '  '.repeat(tabs.length)));

  while (rawLines.length > 0 && rawLines[0].trim() === '') {
    rawLines.shift();
  }
  while (rawLines.length > 0 && rawLines[rawLines.length - 1].trim() === '') {
    rawLines.pop();
  }

  if (rawLines.length === 0) return '';

  let minIndent = Infinity;
  for (const line of rawLines) {
    if (line.trim() === '') continue;
    const match = /^ */.exec(line);
    const indent = match ? match[0].length : 0;
    if (indent < minIndent) {
      minIndent = indent;
    }
  }

  const dedent = Number.isFinite(minIndent) ? minIndent : 0;
  const dedentedLines = rawLines.map((line) =>
    line.trim() === '' ? '' : line.slice(dedent),
  );

  return dedentedLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function normalizeSessionDays(entries: SessionDayInput[]): SessionDay[] {
  return entries.map((entry, index) => {
    const dayNumber =
      typeof entry.dayNumber === 'number' && Number.isFinite(entry.dayNumber)
        ? entry.dayNumber
        : index + 1;
    const title = entry.title?.trim() || `Dia ${dayNumber}`;
    const id = entry.id?.trim() || `dia-${dayNumber}`;

    const rawMarkdown =
      typeof entry.content === 'string'
        ? entry.content
        : typeof entry.markdown === 'string'
          ? entry.markdown
          : '';
    const normalizedContent = normalizeSessionMarkdown(rawMarkdown);

    const explicitParagraphs = Array.isArray(entry.paragraphs)
      ? entry.paragraphs.filter(
          (p) => typeof p === 'string' && p.trim().length > 0,
        )
      : [];

    const paragraphs =
      explicitParagraphs.length > 0
        ? explicitParagraphs
        : normalizedContent
          ? normalizedContent
              .split(/\n{2,}/)
              .map((block) => block.trim())
              .filter(Boolean)
          : [];

    const day: SessionDay = {
      id,
      dayNumber,
      title,
      romanDate: entry.romanDate?.trim() || `Dia ${dayNumber}`,
      chapterTitle: entry.chapterTitle?.trim() || 'Registro da Sessão',
      location: entry.location?.trim() || 'Roma',
      paragraphs,
    };

    if (normalizedContent) {
      day.content = normalizedContent;
    }

    return day;
  });
}

/**
 * COMO ADICIONAR UM NOVO PERGAMINHO:
 * Basta copiar o bloco abaixo, colar no final da lista e colar seu texto
 * Markdown diretamente dentro das crases em `content: \`...\``.
 * O site ajusta recuos de listas aninhadas e remove espaços extras automaticamente.
 * (Obs.: caso o texto tenha crase literal ` ou ${, escape como \` ou \${.)
 */
export const SESSION_DAYS: SessionDay[] = normalizeSessionDays([
  {
    id: '29/11/2026',
    dayNumber: 1,
    title: 'Dia 29/11',
    romanDate: 'Final de Maio',
    chapterTitle: 'Espinha de Baal-Hammon',
    location: 'Sul de Cartago · Espinha de Baal-Hammon',
    content: `
# 📜 Resumo da Sessão: A Travessia da Espinha de Baal

### ⛺ A Comitiva (NPCs Contratados)
O mestre estabeleceu as mecânicas da comitiva no início da sessão:
*   **O Guia (Amastan, "O Mordido"):** Concede vantagem em testes de Sobrevivência e Natureza para navegação, impede que o grupo seja surpreendido e pode garantir sucesso automático em um perigo ambiental (em troca de ficar ferido ou exausto).
*   **3 Ajudantes de Acampamento:**
    *   **Mago, o Cozinheiro** (50 anos, baixinho, careca e barrigudo).
    *   **Rufus, o Mudo** (30 anos, gigante gentil de quase 2m de altura, teve a língua cortada).
    *   **Safi** (16 anos, nativa de olhos cor de mel, empolgada com aventuras).
    *   *Bônus dos Ajudantes:* Enquanto a maioria estiver viva, anulam o *debuff* da região que dificulta o descanso, cuidam dos turnos de vigia noturna e servem como "mochilas vivas" em combate (entregam itens usando ação bônus/livre).
*   **2 Soldados (Ex-legionários):**
    *   **Décimus, "O Muralha"**.
    *   **Varro, "O Vesgo"** (ironicamente ótimo com arco e dardos).
    *   *Bônus dos Soldados:* Úteis apenas em combate para atacar ou "tancar" ataques pelos jogadores.

---

## ☀️ Dia 1: O Início da Subida

### 1. A Nascente "Cristalina" e o Calor Extremo
*   Ao iniciarem a subida pelas rochas sedimentares sob tempestades de raios distantes, o Guia alerta sobre os monstros locais: Manticoras, Cães Infernais e uma chance raríssima de *Wyverns* (ele diz inicialmente nunca ter visto um).
*   **O Primeiro Perigo:** O grupo encontra uma bela nascente de água cristalina e brilhante. Os NPCs correm para encher os cantis, mas **Baltazar tira um 20 Natural (26 total) em Sobrevivência**.
*   Com muita "farmação de aura", Baltazar impede os servos, recolhe a água num cálice de prata (que escurece imediatamente devido à reação química com o enxofre) e a derrama no chão. A água corroi a rocha formando a figura de uma caveira negra — estava contaminada por sais pesados de enxofre e energia necromântica (teria reduzido o HP máximo de quem bebesse). Baltazar solta a frase de efeito: *"Desta água não bebereis!"*.
*   **O Calor Escalante:** Logo depois, o grupo enfrenta uma onda de calor extremo. No teste de resistência de Constituição, **tanto Aurélia quanto Baltazar tiram 20 Natural seguidos** (chance de 1 em 400). Eles resistem ao calor como se fosse uma brisa fresca, inspirando toda a comitiva a seguir sem exaustão.

### 2. A Primeira Bifurcação e o Leito do Rio de Escória
*   O grupo chega a uma divisão no caminho:
    *   **Esquerda:** Estrada Militar Antiga (escadarias púnicas sem parapeito, caminho mais rápido, mas alto risco de queda para os camelos e NPCs).
    *   **Direita:** Leito do Rio de Escória (uma fenda escura com restos de fundição de bronze da época das Guerras Púnicas; oferece sombra e proteção contra voadores, mas cheia de bolsões de gás sulfúrico e iodo fervente).
*   Baltazar usa o ritual **Augúrio** para fazer várias perguntas e descobre que os NPCs têm muito mais chance de morrer na escadaria da esquerda. Eles escolhem a **direita**.
*   **A Travessia:** Baltazar instrui todos a amarrarem panos úmidos no rosto. O chão é coberto por uma crosta cinzenta falsa sobre magma e gases (eles veem uma cabra pisar em falso e ser queimada viva por um gêiser).
*   Aurélia assume a liderança (usando *Proteção contra Energia: Fogo* e *Proteção contra Veneno* em si mesma), enquanto Baltazar a auxilia do alto do camelo identificando a coloração química do solo (enxofre amarelado, iodo arroxeado). Com testes altíssimos de Percepção e Natureza (usando *Inspiração Heroica*), eles guiam a fila indiana perfeitamente, sem que nenhum camelo ou NPC pise em falso.

### 3. O Relâmpago Titânico
*   Saindo do leito do rio, o grupo sente gosto de ozônio/metal na boca e seus pelos e cabelos ficam arrepiados: energia estática altíssima.
*   Baltazar percebe o perigo iminente e grita para todos se juntarem a ele. Em uma reação rápida, ele conjura **Parede de Força (Wall of Force)** formando uma cúpula/parabólica sobre toda a comitiva e os camelos.
*   Segundos depois, um **Relâmpago Titânico** (roxo e vermelho) cai das nuvens direto sobre eles, mas é inteiramente dissipado pela barreira mágica, poupando o grupo e os NPCs de um dano massivo (8d10 de dano elétrico) que teria matado vários ajudantes.

---

## 🌙 Noite 1: O Acampamento, Revelações e Emboscada

### 1. O Acampamento Seguro e Lore do Culto
*   Chegando ao primeiro ponto de descanso às 17h30, Baltazar desenha um quadrado no chão, faz um descanso curto para trocar magias e conjura **Santuário Privado de Mordenkainen**, bloqueando som, visão, adivinhação e teletransporte de fora para dentro (inclusive para impedir que a vampira os atormente em sonhos).
*   Aurélia toca sua harpa enquanto Baltazar usa ilusões para criar uma aurora boreal, mantendo a moral alta (Baltazar planeja secretamente usar a imagem de Aurélia como uma figura messiânica/santa para manipular as massas no futuro).
*   **Conversa com o Guia:** Amastan mostra uma cicatriz horrível no ombro. Ele confessa que mentiu antes: a mordida foi de uma **Leucrota Matriarca**, que arrancou sua armadura anos atrás.
*   Ele também menciona que pessoas estranhas vestindo mantos negros passaram pelo acampamento dias atrás usando um símbolo no pescoço: um **Triskelion** (roda de três raios dentro de um círculo).
*   **Crítico de História:** Aurélia analisa o desenho do símbolo na areia e **tira um 20 Natural em História**. Ela reconhece o símbolo de imediato e desbloqueia informações vitais sobre um dos líderes do culto:
    *   Trata-se de **Appius Cethegus Paetus**, um pesquisador oficial das artes arcanas do Império Romano, sem qualquer ética, ligado ao exército e que trabalha junto ao Senador das luvas vermelhas.
    *   Aurélia lembra de tê-lo ouvido conversar com seu pai em um jantar sobre experimentos de hibridização para criar um **"Meio-Wyvern" (Werewyvern)** chamado **Beri**.
    *   Ao ouvir o nome "Appius", o Guia revela que conheceu esse menino há 15 anos: após as forças imperiais ferirem mortalmente um Wyvern que atacou o forte, encontraram uma criança sem memória numa caverna se alimentando da carne do monstro morto. Deram a ele o nome de Appius, e logo depois autoridades o levaram embora.

### 2. A Emboscada das Leucrotas
*   Durante a noite, como o som de fora ainda entrava na barreira, uma voz ecoa do cânion pedindo socorro em latim: *"Ajudem-me, pelos deuses! Quebrei minhas pernas! Sou um cidadão romano rico, eu pago em ouro!"*.
*   **Mago, o Cozinheiro**, movido pela ganância (ou ingenuidade), sai correndo da barreira sozinho na escuridão para "ajudar".
*   **Rufus, o Mudo**, acorda Aurélia desesperado fazendo gestos e sons guturais. Aurélia falha no teste de Intuição, acredita que há mesmo alguém morrendo lá fora, conjura *Luz* no escudo, monta em seu cavalo e galopa para o cânion, mandando avisar Baltazar.
*   Baltazar acorda, tira um **20 Natural em Intuição** e percebe na hora pela entonação robótica e repetitiva que a voz é uma armadilha de um monstro imitador. Ele ordena que ninguém mais saia do santuário, conjura *Invisibilidade* em si mesmo e corre a pé atrás de Aurélia.
*   **O Combate:**
    *   Aurélia encontra o cozinheiro no chão sendo estraçalhado por duas **Leucrotas**. Ela usa o teleporte da montaria para passar por uma delas.
    *   No primeiro turno, Aurélia derruba uma Leucrota e acerta um **Crítico com Destruição Divina (Divine Smite)**, causando 43 de dano de uma só vez.
    *   Das sombras (com um teste absurdo de furtividade e iniciativa), surge a **Leucrota Matriarca** (branca com listras de zebra, presas gigantes e saliva ácida). Ela ataca Aurélia três vezes, acertando mordida ácida e cascos. A armadura de Adamante de Aurélia a salva de um crítico, mas ela fica muito ferida.
    *   Baltazar chega ao combate e usa *Lança Psíquica de Raulothim* (4º nível) na Matriarca, que falha no teste de Inteligência e fica **Incapacitada** babando.
    *   No turno seguinte, Aurélia usa *Canalizar Divindade* para criar uma barreira de flocos de luz (46 pontos de vida temporários/absorção na aura) e conjura *Velocidade (Haste)* em si mesma.
    *   Baltazar usa *Porta Dimensional* (com efeito visual de cortinas de teatro) para teleportar para o topo do penhasco de 3 metros, ficando dentro da aura de Aurélia.
    *   A Matriarca se recupera e usa seu **Grito Cacofônico** (mistura de risada maníaca com os gritos de suas vítimas passadas), mas ambos passam no teste de Sabedoria e a barreira de Aurélia absorve todo o dano psíquico.
    *   **O Clímax do Combate:** Sob a luz da Lua Cheia, Baltazar conjura sua magia exclusiva de 5º nível (recuperada antes): **Fulgor de Trívia (Apogeu da Lua Cheia)**. Três colunas de luz azulada descem do céu causando **70 de dano radiante** em área, cegando, derrubando e atordoando as Leucrotas normais (que morrem carbonizadas na hora) e deixando a Matriarca à beira da morte.
    *   *O Preço do Sacrifício:* Por ser uma magia de sacrifício, o próprio Baltazar queima com a luz lunar, sofrendo 47 de dano. Ele teria caído a 0 HP, mas Aurélia usa sua reação e o restante de sua barreira de luz para absorver 20 de dano, salvando a vida do mago.
    *   Baltazar ainda empurra a Matriarca contra a parede, e Aurélia a finaliza com golpes de machado e *Smite*.

### 3. A Aparição na Lua e a Bronca
*   Assim que a Matriarca morre, a luz da lua cheia é bloqueada por uma silhueta imensa no topo do penhasco: o **Werewyvern (Meio-Wyvern)** — uma criatura dracônica humanoide avermelhada, com veias brancas, asas e um ferrão na cauda. Ele solta um rugido aterrorizante que ecoa pelo cânion e levanta voo, desaparecendo na noite.
*   Baltazar, furioso e queimado, agarra o cozinheiro Mago pelo pescoço, esfrega a cara dele na costela carbonizada da Leucrota e o ameaça de morte (e necromancia) caso desobedeça ordens novamente. Aurélia usa *Pérola do Poder* e *Curar Ferimentos* para curar a si mesma e a Baltazar, mas se recusa a gastar magia curando o cozinheiro imprudente.
*   De volta ao acampamento, eles dão uma bronca geral nos NPCs (e riem da situação de terem deixado um vigia mudo para dar o alarme). Aurélia abre suas asas angelicais e toca harpa para acalmar a todos antes de dormirem.

---

## ☀️ Dia 2: O Bolsão de Vácuo e as Minas de Baal

### 1. Preparativos e Loot
*   Pela manhã, com a ajuda do soldado **Varro, o Vesgo**, Aurélia passa 15 minutos esfolando a Leucrota Matriarca e obtém a **Pele de Leucrota Matriarca** (item artístico valioso para venda).
*   Baltazar aplica em si mesmo o **Unguento do Escorpião Dourado** (da velha), garantindo vantagem em testes de Constituição contra calor extremo por 3 dias. (Eles decidem guardar a *Ânfora de Vinho Gelado* para depois).
*   Eles elogiam os soldados e Rufus por terem mantido a posição na noite anterior e avisam o Guia sobre a presença do *Werewyvern* na região.

### 2. O Bolsão de Vácuo Térmico
*   Caminhando para uma área mais vulcânica, o grupo cai repentinamente em uma depressão no terreno: um **Bolsão de Vácuo Térmico**, onde gases pesados expulsam o oxigênio. Chamas se apagam, é impossível falar (sem magias com componente verbal lá dentro) e todos começam a sufocar.
*   **O Resgate Épico:**
    *   Aurélia e Baltazar ativam suas habilidades de Aasimar (asas de luz e caudas de raposa giratórias ao estilo "Tails") e voam para fora do bolsão.
    *   Fora do vácuo, Baltazar conjura *Velocidade (Haste)* em Aurélia, que também usa *Aprimorar Habilidade (Força do Touro)* em si mesma.
    *   O Guia e um soldado conseguem escalar sozinhos. A montaria de Aurélia teleporta tirando a jovem Safi de lá.
    *   Baltazar tenta descer voando para puxar Rufus e outro soldado, mas tira uma **Falha Crítica (1 Natural)** em Atletismo, não aguenta o peso do gigante, perde a transformação de Aasimar e cai de volta no buraco sem ar.
    *   Aurélia, super-buffada, desce chutando as paredes do cânion, agarra Baltazar pelo colarinho, pega um soldado e um camelo cheio de água debaixo do braço e salta para fora.
    *   Para salvar Rufus e os últimos 4 camelos antes que morressem asfixiados, Baltazar e os outros jogam uma corda do topo para puxar Rufus, enquanto Aurélia desce novamente. Usando *Inspiração Heroica* e a habilidade *Sortudo (Lucky)*, Aurélia tira um **20 Natural (totalizando 33 em Atletismo!)**. Movendo-se na velocidade do som e deixando imagens residuais, ela impulsiona Rufus pela corda e salta carregando dois camelos por viagem nos braços, salvando 100% da comitiva e das montarias sem nenhuma baixa.

### 3. Mentoria para Safi e a Segunda Bifurcação
*   Após o resgate, o Guia pergunta se eles são Aasimares (Baltazar mente dizendo que apenas girou o rabo muito rápido para voar).
*   A jovem **Safi**, maravilhada com o poder deles, anota tudo em seu caderninho e pede conselhos para se tornar uma aventureira. Após discutirem sobre várias classes e divindades (Mercúrio, Marte, Atena/Minerva), Safi decide que quer ajudar e salvar pessoas, escolhendo seguir o caminho de **Clériga de Minerva (Atena)**, sob a promessa de orientação de Aurélia.
*   **A Segunda Bifurcação:**
    *   **Esquerda:** Vale dos Gêiseres de Cinza (terreno plano e aberto, mas cheio de chaminés vulcânicas instáveis que explodem vapor mágico).
    *   **Direita:** As Minas de Baal (rede de túneis subterrâneos escavados por cartagineses há séculos para extrair cobre e gemas elementais; corta caminho por dentro da montanha e protege do céu, mas é um forno escuro com risco de desabamento).
*   Usando *Augúrio*, Baltazar vê que há risco e recompensa ("bem e mal") nas minas. Movidos pela chance de encontrar tesouros, a dupla escolhe ir pelas **Minas de Baal**.

### 4. O Labirinto Subterrâneo (Fim da Sessão)
*   Conjurando *Luz*, eles adentram o forno labiríntico de madeira petrificada rangendo.
*   Baltazar (gastando *Inspiração Heroica* após rolar mal na vantagem) e o Guia conseguem navegar pelos túneis perfeitamente em duas etapas, evitando túneis que desmoronam logo ao lado.
*   **Loots Encontrados:** Enquanto caminham, Aurélia presta atenção no ambiente (tirando 12 e depois 23 em Percepção). Ela ignora restos de minério de cobre no início, mas mais à frente encontra:
    *   **13 Peças de Ouro (PO)**.
    *   **Poção de Pugilismo** (concede +1d6 de dano de energia em ataques desarmados).
    *   **Espada Curta +1 (Short Sword +1)**.
*   **Gancho para a Próxima Sessão (Cliffhanger):** Mais adiante nos túneis, ambos tiram notas altas em Percepção (20 e 21) e ouvem vozes femininas conversando e reclamando no escuro. As criaturas dizem que estão sendo forçadas a procurar pelo grupo dos jogadores porque *"eles levaram a nossa líder"* e ameaçaram matá-la caso elas não encontrem os aventureiros e deem um fim neles. A sessão termina com o grupo prestes a decidir como abordar essas criaturas nos túneis!
`,
  },
]);

export function getSessionDayById(
  days: SessionDay[],
  id: string,
): SessionDay | undefined {
  return days.find((day) => day.id === id);
}

export function getAdjacentSessionDay(
  days: SessionDay[],
  currentId: string,
  direction: 'prev' | 'next',
): { day: SessionDay | undefined; index: number; hasPrev: boolean; hasNext: boolean } {
  const currentIndex = days.findIndex((day) => day.id === currentId);
  if (currentIndex === -1) {
    return { day: undefined, index: -1, hasPrev: false, hasNext: false };
  }
  const nextIndex = direction === 'prev' ? currentIndex - 1 : currentIndex + 1;
  const targetDay =
    nextIndex >= 0 && nextIndex < days.length ? days[nextIndex] : undefined;
  const resolvedIndex = targetDay ? nextIndex : currentIndex;
  return {
    day: targetDay,
    index: resolvedIndex,
    hasPrev: resolvedIndex > 0,
    hasNext: resolvedIndex < days.length - 1,
  };
}

export function formatSessionParagraphs(day: SessionDay): string[] {
  if (day.paragraphs.length > 0) {
    return day.paragraphs.filter((p) => p.trim().length > 0);
  }
  if (day.content) {
    return normalizeSessionMarkdown(day.content)
      .split(/\n{2,}/)
      .filter((p) => p.trim().length > 0);
  }
  return [];
}
