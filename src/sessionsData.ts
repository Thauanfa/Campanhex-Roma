export interface SessionDay {
  id: string;
  dayNumber: number;
  title: string;
  romanDate: string;
  chapterTitle: string;
  location: string;
  paragraphs: string[];
}

export type SessionDayInput = Partial<SessionDay> & {
  title: string;
  paragraphs: string[];
};

/**
 * COMO ADICIONAR UM NOVO PERGAMINHO:
 * Basta copiar um bloco abaixo e colar no final da lista `SESSION_DAYS`.
 * A grade organiza automaticamente em linhas de 5 pergaminhos e exibe um
 * scroll minimalista quando houver mais blocos do que cabe na tela.
 */
export const SESSION_DAYS: SessionDay[] = [
  {
    id: 'dia-1',
    dayNumber: 1,
    title: 'Dia 1',
    romanDate: 'Kalendas Martias',
    chapterTitle: 'O Mensageiro da IX Legião',
    location: 'Fórum Romano · Cúria Hostília',
    paragraphs: [
      'Ao amanhecer das Kalendas de Março, o grupo escoltou o senador Caio Valério até os pórticos da Cúria Hostília. Antes que a sessão plenária começasse, um estafeta coberto de lama rompeu o cordão de lictores e tombou nos degraus de mármore.',
      'Entre suas vestes havia um cilindro de bronze com o selo rompido da Nona Legião e mapas parciais da fronteira norte. Os personagens ocultaram o documento da Guarda Pretoriana e combinaram uma reunião discreta antes da quarta vigília.',
      'Ao cair da noite, as pistas apontavam para um armazém clandestino no porto fluvial do Emporium, onde mercadores de Óstia trocavam suprimentos militares por ouro não cunhado.',
      'Durante a inspeção final do cais, batedores desconhecidos tentaram incendiar as docas para apagar os registros de carga. O grupo conseguiu salvar metade dos manifestos e capturar um guia local disposto a falar em troca de salvo-conduto.',
    ],
  },
  {
    id: 'dia-2',
    dayNumber: 2,
    title: 'Dia 2',
    romanDate: 'IV Nonas Martias',
    chapterTitle: 'Os Armazéns do Emporium',
    location: 'Margens do Tibre · Emporium',
    paragraphs: [
      'Com o guia capturado na noite anterior, os aventureiros infiltraram-se nos depósitos de ânforas próximos ao Aventino. Caixas etiquetadas como azeite da Hispânia escondiam gládios e escudos recém-forjados.',
      'Uma breve escaramuça contra mercenários contratados revelou que um escriba grego mantinha os livros-razão de toda a operação em uma sala trancada sob as vigas de carvalho.',
      'Os registros recuperados ligavam o carregamento diretamente a três tribunos ausentes de seus postos na Gália Cisalpina.',
    ],
  },
  {
    id: 'dia-3',
    dayNumber: 3,
    title: 'Dia 3',
    romanDate: 'Pridie Nonas Martias',
    chapterTitle: 'Audiência nas Termas',
    location: 'Campo de Marte · Termas de Agripa',
    paragraphs: [
      'Sob o vapor constante do caldário, onde armas são proibidas e sussurros se perdem no eco da água, o grupo apresentou parte das provas ao senador Caio Valério e à procuradora Lívia Aurélia.',
      'Valério reconheceu o estilo caligráfico das ordens falsificadas e alertou que levar o caso diretamente ao Senado desencadearia uma retaliação imediata das famílias aliadas ao comando do Reno.',
      'Lívia Aurélia concordou em liberar salvo-condutos navais e cavalos de muda pela Via Flaminia, exigindo em troca que qualquer carregamento ligado aos portos de Óstia fosse entregue sob sua custódia direta.',
      'Ao deixar as termas, uma sacerdotisa do Templo de Marte abordou o grupo na colunata externa, entregando uma tabuinha de cera com três nomes riscados e o aviso de que os corvos não sobrevoavam mais o vale do norte.',
      'A discussão estendeu-se até o toque da última vigília na casa segura próxima ao Teatro de Marcelo, onde cada membro definiu suprimentos, escolta e senhas de contato antes da partida para fora das muralhas.',
    ],
  },
  {
    id: 'dia-4',
    dayNumber: 4,
    title: 'Dia 4',
    romanDate: 'Idos Martias',
    chapterTitle: 'Partida pela Via Flaminia',
    location: 'Porta Fontinalis · Via Flaminia',
    paragraphs: [
      'Antes que os portões da cidade abrissem para as caravanas de grãos, os personagens cruzaram o arco norte montados em cavalos de posta imperial.',
      'Na segunda estação de muda, encontraram sinais de passagem apressada de uma patrulha pretoriana que seguia exatamente o mesmo trajeto com doze horas de vantagem.',
      'Uma emboscada preparada entre as rochas de basalto foi desarmada graças à vigília atenta da batedora do grupo.',
    ],
  },
  {
    id: 'dia-5',
    dayNumber: 5,
    title: 'Dia 5',
    romanDate: 'X Kalendas Aprilis',
    chapterTitle: 'A Ponte Quebrada',
    location: 'Vale do Nera · Narnia',
    paragraphs: [
      'As chuvas da primavera transformaram o rio Nera em uma torrente barrenta, e os pilares antigos da ponte haviam sido parcialmente sabotados.',
      'Os jogadores negociaram a travessia em balsas improvisadas com barqueiros locais enquanto mantinham distância de espiões disfarçados entre peregrinos.',
      'Do outro lado da margem, um marco miliário trazia uma inscrição recente feita a ponta de adaga indicando o ponto de encontro do centurião Varo.',
    ],
  },
  {
    id: 'dia-6',
    dayNumber: 6,
    title: 'Dia 6',
    romanDate: 'Kalendas Aprilis',
    chapterTitle: 'O Forte Silencioso',
    location: 'Fronteira Cisalpina · Castrum Nono',
    paragraphs: [
      'Ao alcançar a paliçada de madeira do posto avançado, o grupo encontrou portões abertos, tochas apagadas e nenhum sentinela nas torres de canto.',
      'No principia central, o centurião Décimo Lúcio Varo resistia ferido com sete legionários leais, defendendo a caixa-forte onde ficava a águia da companhia.',
      'Os heróis ajudaram a selar o portão sul e descobriram que metade da guarnição havia marchado para a floresta seguindo ordens seladas em cera negra.',
    ],
  },
  {
    id: 'dia-7',
    dayNumber: 7,
    title: 'Dia 7',
    romanDate: 'Nonas Aprilis',
    chapterTitle: 'Rastros na Névoa',
    location: 'Bosque de Teutônia · Além do Limes',
    paragraphs: [
      'Guiados por dois exploradores sobreviventes, os personagens deixaram as estradas calçadas e adentraram as trilhas úmidas além da fronteira oficial.',
      'Restos de fogueiras frias e escudos abandonados marcaram o caminho de uma coluna dividida em duas direções distintas.',
      'Ao anoitecer, o grupo resgatou um porta-estandarte preso em uma ravina que revelou o local de um antigo santuário de pedra.',
    ],
  },
  {
    id: 'dia-8',
    dayNumber: 8,
    title: 'Dia 8',
    romanDate: 'Idos Aprilis',
    chapterTitle: 'O Altar Submerso',
    location: 'Ruínas do Santuário Antigo',
    paragraphs: [
      'Sob colunas quebradas cobertas de musgo, os desertores realizavam uma troca secreta de relíquias com emissários vindos das províncias orientais.',
      'Em vez de ataque frontal, o grupo utilizou a névoa espessa para isolar os comandantes rebeldes e recuperar o cofre com os pergaminhos originais.',
      'Um deslizamento parcial inundou a câmara inferior, forçando uma retirada rápida antes da chegada da maré noturna.',
    ],
  },
  {
    id: 'dia-9',
    dayNumber: 9,
    title: 'Dia 9',
    romanDate: 'Kalendas Maias',
    chapterTitle: 'Retorno ao Acampamento',
    location: 'Castrum Nono · Via Flaminia',
    paragraphs: [
      'Com o cofre recuperado e os oficiais rebeldes sob escolta, a pequena coluna retornou ao forte antes do amanhecer.',
      'O centurião Varo reorganizou a guarnição restante e redigiu um relatório selado em dobro para ser entregue pessoalmente em Roma.',
      'Naquela noite, Flávia Sulpícia leu os presságios das brasas e advertiu que o verdadeiro mandante já aguardava notícias dentro do Palatino.',
    ],
  },
  {
    id: 'dia-10',
    dayNumber: 10,
    title: 'Dia 10',
    romanDate: 'Nonas Maias',
    chapterTitle: 'As Portas de Roma',
    location: 'Monte Palatino · Véspera do Plenário',
    paragraphs: [
      'De volta à capital sob chuva fina, o grupo entrou discretamente pelos aquedutos próximos à Porta Capena para evitar os olhares da guarda na avenida principal.',
      'As provas reunidas ao longo das últimas semanas agora compõem um dossiê completo capaz de abalar duas grandes casas senatoriais.',
      'A próxima sessão decidirá quem terá direito à palavra quando as portas da Cúria se abrirem ao nascer do sol.',
    ],
  },
];

export function normalizeSessionDays(entries: SessionDayInput[]): SessionDay[] {
  return entries.map((entry, index) => {
    const dayNumber =
      typeof entry.dayNumber === 'number' && Number.isFinite(entry.dayNumber)
        ? entry.dayNumber
        : index + 1;
    const title = entry.title?.trim() || `Dia ${dayNumber}`;
    const id = entry.id?.trim() || `dia-${dayNumber}`;
    return {
      id,
      dayNumber,
      title,
      romanDate: entry.romanDate?.trim() || `Dia ${dayNumber}`,
      chapterTitle: entry.chapterTitle?.trim() || 'Registro da Sessão',
      location: entry.location?.trim() || 'Roma',
      paragraphs: Array.isArray(entry.paragraphs)
        ? entry.paragraphs.filter((p) => typeof p === 'string' && p.trim().length > 0)
        : [],
    };
  });
}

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
  return day.paragraphs.filter((p) => p.trim().length > 0);
}
