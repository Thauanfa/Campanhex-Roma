export type SessionStatus = 'Concluída' | 'Em Curso';
export type NpcFaction = 'Senado' | 'Legião' | 'Culto';

export interface CampaignSession {
  id: string;
  romanNumeral: string;
  title: string;
  romanDate: string;
  playersCount: number;
  status: SessionStatus;
  location: string;
  summary: string;
  fullChronicle: string[];
  featuredNpcs: string[];
}

export interface CampaignNpc {
  id: string;
  name: string;
  title: string;
  faction: NpcFaction;
  origin: string;
  stance: 'Aliado' | 'Neutro' | 'Incerto';
  summary: string;
  dossier: string[];
}

export interface LoreCodex {
  id: string;
  romanNumeral: string;
  title: string;
  subtitle: string;
  leadParagraph: string;
  bodyParagraph: string;
  pullQuote: string;
  marginNoteTitle: string;
  marginNoteText: string;
}

export const CAMPAIGN_SESSIONS: CampaignSession[] = [
  {
    id: 'sessao-1',
    romanNumeral: 'I',
    title: 'As Kalendas de Sangue',
    romanDate: 'Kalendas Martias',
    playersCount: 4,
    status: 'Concluída',
    location: 'Fórum Romano · Cúria Hostília',
    summary:
      'Um mensageiro da IX Legião tomba nos degraus do Senado antes de entregar um cilindro selado em cera negra.',
    fullChronicle: [
      'Durante o alvorecer das Kalendas de Março, o grupo escoltou o senador Caio Valério até os pórticos da Cúria quando um estafeta coberto de lama rompeu a multidão e desabou sobre o mármore.',
      'Entre os pergaminhos recuperados havia um mapa parcial da fronteira do Reno e ordens falsificadas atribuídas ao legado da Gália Cisalpina.',
      'Os personagens decidiram ocultar o selo rompido da Guarda Pretoriana e seguir a pista até os armazéns portuários do Emporium antes do toque da quarta vigília.',
    ],
    featuredNpcs: ['Caio Valério Máximo', 'Décimo Lúcio Varo'],
  },
  {
    id: 'sessao-2',
    romanNumeral: 'II',
    title: 'O Pacto da Subura',
    romanDate: 'Idos de Abril',
    playersCount: 4,
    status: 'Concluída',
    location: 'Bairro da Subura · Termas de Agripa',
    summary:
      'Nos becos úmidos abaixo do Esquilino, mercadores de Óstia negociam armas de bronze com emissários desconhecidos.',
    fullChronicle: [
      'Guiados por informantes locais, os heróis infiltraram-se em um depósito subterrâneo sob antigas cisternas de água.',
      'A negociação foi interrompida por batedores armados, resultando na captura de um escriba grego que revelou o envolvimento de uma casa patrícia em decadência.',
      'O grupo recuperou três caixas de denários cunhados ilegalmente e garantiu a trégua temporária com a guilda portuária.',
    ],
    featuredNpcs: ['Lívia Aurélia', 'Décimo Lúcio Varo'],
  },
  {
    id: 'sessao-3',
    romanNumeral: 'III',
    title: 'Sombras sobre o Reno',
    romanDate: 'Nonas de Maio',
    playersCount: 5,
    status: 'Em Curso',
    location: 'Via Flaminia · Acampamento Avançado',
    summary:
      'A marcha para o norte revela torres de vigia abandonadas e sinais de rituais proibidos nas florestas além do limes.',
    fullChronicle: [
      'Com cartas de salvo-conduto assinadas às pressas, o grupo deixou Roma pela Via Flaminia rumo ao posto de fronteira comandado por Varo.',
      'Na segunda noite de viagem, os augúrios observados pela sacerdotisa apontaram tempestades anômalas e o silêncio completo dos corvos.',
      'A sessão atual retomará na entrada do forte incendiado, onde sobreviventes aguardam resgate.',
    ],
    featuredNpcs: ['Flávia Sulpícia', 'Décimo Lúcio Varo'],
  },
];

export const CAMPAIGN_NPCS: CampaignNpc[] = [
  {
    id: 'npc-valerio',
    name: 'Caio Valério Máximo',
    title: 'Senador · Facção Conservadora',
    faction: 'Senado',
    origin: 'Roma',
    stance: 'Aliado',
    summary:
      'Patrício veterano que financia a expedição em segredo para impedir que o escândalo das legiões chegue ao plenário.',
    dossier: [
      'Descendente de uma das famílias mais antigas do Monte Palatino, Valério temendo uma guerra civil protege os registros originais em sua biblioteca privada.',
      'Oferece acesso a arquivos senatoriais e salvo-condutos imperiais, mas exige discrição absoluta quanto ao nome de sua família.',
    ],
  },
  {
    id: 'npc-varo',
    name: 'Décimo Lúcio Varo',
    title: 'Centurião da Legio IX',
    faction: 'Legião',
    origin: 'Fronteira do Reno',
    stance: 'Aliado',
    summary:
      'Comandante pragmático de vinte campanhas que desconfia tanto de burocratas romanos quanto de presságios religiosos.',
    dossier: [
      'Sobreviveu a três emboscadas germânicas e mantém lealdade estrita aos soldados sob sua águia.',
      'Fornece apoio tático, mapas militares atualizados e abrigo nos fortes ao longo da Via Flaminia.',
    ],
  },
  {
    id: 'npc-sulpicia',
    name: 'Flávia Sulpícia',
    title: 'Áugure do Templo de Marte',
    faction: 'Culto',
    origin: 'Campo de Marte',
    stance: 'Incerto',
    summary:
      'Intérprete de presságios que afirma ter visto a queda de três águias antes mesmo da morte do mensageiro.',
    dossier: [
      'Sua influência cresce entre os tribunos mais jovens, embora senadores céticos questionem suas previsões sombrias.',
      'Pode decifrar inscrições arcaicas e selos cerimoniais encontrados fora das muralhas de Roma.',
    ],
  },
  {
    id: 'npc-aurelia',
    name: 'Lívia Aurélia',
    title: 'Procuradora Naval de Óstia',
    faction: 'Senado',
    origin: 'Porto de Óstia',
    stance: 'Neutro',
    summary:
      'Controla os manifestos de carga de grãos e metais vindos do Mediterrâneo; nada entra em Roma sem seu selo.',
    dossier: [
      'Mantém uma rede eficiente de capitães e escrivães nos portos de Alexandria, Cartago e Massília.',
      'Aceita trocar informações sobre rotas clandestinas por favores políticos ou proteção naval.',
    ],
  },
];

export const LORE_CODICES: LoreCodex[] = [
  {
    id: 'imperio',
    romanNumeral: 'I',
    title: 'O Império em Tensão',
    subtitle: 'Ano DCCLIII Ab Urbe Condita · Entre o Mármore e a Fronteira',
    leadParagraph:
      'Sob a fachada impecável dos pórticos de travertino e dos arcos triunfais, Roma respira sobre um equilíbrio frágil. Enquanto o Senado debate tributos e jogos no Fórum, governadores provinciais disputam a lealdade das legiões estacionadas além dos Alpes.',
    bodyParagraph:
      'Para os aventureiros da campanha, cada esquina da cidade oferece uma encruzilhada política: uma palavra mal colocada nas Termas de Agripa pode fechar as portas de uma casa patrícia, enquanto um favor prestado nos armazéns de Óstia garante passagem livre por todo o Mare Nostrum.',
    pullQuote:
      '“O mármore sustenta a glória de Roma diante do mundo, mas são as cartas seladas na sombra que decidem quem permanece de pé ao amanhecer.”',
    marginNoteTitle: 'Nota do Cronista',
    marginNoteText:
      'O calendário oficial da mesa segue as Kalendas, Nonas e Idos de cada mês romano, marcando prazos reais para conspirações e viagens.',
  },
  {
    id: 'legioes',
    romanNumeral: 'II',
    title: 'As Legiões e o Limes',
    subtitle: 'Estradas Calçadas, Fortes de Madeira e Águias Perdidas',
    leadParagraph:
      'Ao longo de milhares de milhas romanas, as legiões erguem fortalezas retangulares idênticas, ligadas por estradas de basalto que desafiam pântanos e montanhas. A disciplina de ferro garante a paz interna, mas nem mesmo o aço imperial alcança o coração das florestas antigas.',
    bodyParagraph:
      'Os recentes desaparecimentos de patrulhas ao longo do Reno levantaram suspeitas de deserção organizada ou de alianças inesperadas entre tribos rivais. Sem reforços da capital, centuriões locais recorrem a emissários discretos para investigar o que a burocracia prefere ignorar.',
    pullQuote:
      '“Onde a estrada de pedra termina, começa o território em que o estandarte vale apenas pela coragem de quem o carrega.”',
    marginNoteTitle: 'Logística de Campanha',
    marginNoteText:
      'Uma legião completa marcha cerca de vinte milhas por dia; grupos montados de mensageiros dobram essa distância usando as estações da Via Flaminia.',
  },
  {
    id: 'panteao',
    romanNumeral: 'III',
    title: 'Panteão, Presságios e Mistérios',
    subtitle: 'Entre os Sacrifícios Públicos e os Cultos Subterrâneos',
    leadParagraph:
      'Em Roma, a religião não é apenas devoção privada, mas um contrato público com os deuses que protegem a cidade. Nenhum comandante cruza um rio nem convoca o Senado sem antes consultar o voo das aves e os livros sibilinos.',
    bodyParagraph:
      'Nos últimos meses, porém, templos periféricos passaram a registrar cultos sincretistas vindos do Oriente e ritos esquecidos nas catacumbas antigas. Para os personagens, distinguir superstição popular de ameaças sobrenaturais reais tornou-se vital para sobreviver.',
    pullQuote:
      '“Os deuses nunca falam em voz alta; respondem através do silêncio repentino antes da tempestade.”',
    marginNoteTitle: 'Regra de Augúrio',
    marginNoteText:
      'Consultar um templo reconhecido antes de grandes viagens concede pistas narrativas e presságios sobre os perigos do próximo capítulo.',
  },
];

export function filterSessionsByStatus(
  sessions: CampaignSession[],
  status: 'Todas' | SessionStatus,
): CampaignSession[] {
  if (status === 'Todas') {
    return sessions;
  }
  return sessions.filter((session) => session.status === status);
}

export function filterNpcsByFaction(
  npcs: CampaignNpc[],
  faction: 'Todos' | NpcFaction,
): CampaignNpc[] {
  if (faction === 'Todos') {
    return npcs;
  }
  return npcs.filter((npc) => npc.faction === faction);
}

export function getLoreById(codices: LoreCodex[], id: string): LoreCodex {
  return codices.find((entry) => entry.id === id) ?? codices[0];
}
