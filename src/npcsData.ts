export type RelationshipStance = 'Amigável' | 'Neutra' | 'Hostil';

export interface PartyRelationshipsInput {
  player1?: RelationshipStance | string;
  player2?: RelationshipStance | string;
  player3?: RelationshipStance | string;
}

export interface PartyRelationships {
  player1: RelationshipStance;
  player2: RelationshipStance;
  player3: RelationshipStance;
}

export interface NpcInput {
  id?: string;
  name: string;
  role?: string;
  image: string;
  relationships?: PartyRelationshipsInput;
  description: string | string[];
}

export interface NpcProfile {
  id: string;
  name: string;
  role: string;
  image: string;
  relationships: PartyRelationships;
  partyRelationship: RelationshipStance;
  description: string[];
}

/**
 * COMO ADICIONAR UM NOVO NPC:
 * Basta copiar um bloco abaixo e colar no final da lista `NPCS_LIST`.
 * - `relationships`: defina 'Amigável', 'Neutra' ou 'Hostil' para player1, player2 e player3.
 *   O relacionamento com a party é calculado automaticamente pela média dos três jogadores.
 * - `description`: lista de parágrafos exibida na janela de detalhes (com scroll automático).
 * A grade organiza automaticamente em até 5 retratos por linha.
 */
export const NPCS_LIST: NpcInput[] = [
  {
    id: 'caio-valerio',
    name: 'Caio Valério Máximo',
    role: 'Senador · Facção Conservadora',
    image: '/src/assets/images/npc_caio_valerio_1796082487973.jpg',
    relationships: {
      player1: 'Amigável',
      player2: 'Amigável',
      player3: 'Neutra',
    },
    description: [
      'Patrício veterano de linhagem antiga no Monte Palatino, Caio Valério ocupa cadeira na Cúria Hostília há quase três décadas. Embora evite confrontos abertos no plenário, controla uma discreta rede de escribas, clientes e mensageiros particulares dentro das muralhas de Roma.',
      'Foi ele quem confiou ao grupo os primeiros salvo-condutos para investigar o desaparecimento dos suprimentos da Nona Legião. Valério teme que o escândalo desencadeie uma nova guerra civil entre as casas ligadas ao comando do Reno.',
      'Em reuniões reservadas nas termas ou em sua biblioteca particular, mantém postura solene e calculista, oferecendo recursos financeiros e acesso aos arquivos senatoriais em troca de absoluto sigilo sobre o envolvimento de sua família.',
      'Caso descubram que seu sobrinho aparece nos manifestos apreendidos no Emporium, sua lealdade poderá ser testada entre a preservação da República e a honra de seu próprio sangue.',
    ],
  },
  {
    id: 'decimo-varo',
    name: 'Décimo Lúcio Varo',
    role: 'Centurião da Legio IX',
    image: '/src/assets/images/npc_decimo_varo_1796082489521.jpg',
    relationships: {
      player1: 'Amigável',
      player2: 'Amigável',
      player3: 'Amigável',
    },
    description: [
      'Forjado em vinte anos de serviço pelas fronteiras da Gália e da Germânia, Décimo Lúcio Varo carrega no rosto e na armadura as marcas de quem sempre marchou na vanguarda da primeira coorte. Fala pouco, mede aliados pelos atos em combate e despreza intrigas palacianas.',
      'Quando metade de sua guarnição desapareceu sob ordens falsificadas de cera negra, Varo resistiu com sete legionários leais dentro do Castrum Nono até a chegada dos aventureiros pela Via Flaminia.',
      'Reconhece o grupo como irmãos de armas e compartilha sem reservas mapas militares atualizados, senhas de acampamento e informações sobre o tráfico de armas que alimenta os rebeldes além do limes.',
      'Seu único objetivo declarado é recuperar a águia desaparecida da companhia e levar os traidores diante da lei marcial antes da chegada do inverno.',
    ],
  },
  {
    id: 'livia-aurelia',
    name: 'Lívia Aurélia',
    role: 'Procuradora Naval de Óstia',
    image: '/src/assets/images/npc_livia_aurelia_1796082489020.jpg',
    relationships: {
      player1: 'Amigável',
      player2: 'Neutra',
      player3: 'Hostil',
    },
    description: [
      'Responsável pelos registros portuários de grãos, ferro e tributos que abastecem a capital a partir do Mare Nostrum, Lívia Aurélia conhece cada navio mercante que atraca entre Óstia e o Emporium fluvial.',
      'Sua aliança com o grupo é estritamente transacional: liberou cavalos de posta e documentos navais apenas após garantir que qualquer carregamento confiscado passasse primeiro sob sua custódia oficial.',
      'Mantém espiões entre estivadores egípcios e capitães da Hispânia, preferindo resolver impasses com contratos selados ou pressões comerciais em vez de lâminas.',
      'Embora admire a ousadia de alguns membros da party, desconfia profundamente de quem questiona sua autoridade nas docas e não hesitará em fechar os portos caso seus interesses sejam ameaçados.',
    ],
  },
  {
    id: 'flavia-sulpicia',
    name: 'Flávia Sulpícia',
    role: 'Áugure do Templo de Marte',
    image: '/src/assets/images/npc_flavia_sulpicia_1796082489458.jpg',
    relationships: {
      player1: 'Neutra',
      player2: 'Neutra',
      player3: 'Amigável',
    },
    description: [
      'Guardiã dos presságios sagrados junto às colunatas do Campo de Marte, Flávia Sulpícia dedica os dias à leitura das chamas dos braseiros, do voo das aves e dos antigos livros sibilinos mantidos sob chave sacerdotal.',
      'Antes mesmo do mensageiro cair nos degraus do Senado, ela já havia alertado os tribunos sobre três águias envoltas em névoa vermelha. Suas palavras costumam soar enigmáticas, pois evita apontar culpados sem antes confirmar a vontade dos deuses.',
      'Entregou ao grupo uma tabuinha de cera com três nomes riscados e pode decifrar inscrições arcaicas encontradas no santuário submerso ao norte da fronteira.',
      'Permanece observadora distante dos conflitos políticos, guiada apenas pelos presságios que anunciam se Roma sobreviverá à conspiração atual.',
    ],
  },
  {
    id: 'marco-sejano',
    name: 'Marco Élio Sejano',
    role: 'Prefeito da Guarda Pretoriana',
    image: '/src/assets/images/npc_marco_sejano_1796082490906.jpg',
    relationships: {
      player1: 'Hostil',
      player2: 'Hostil',
      player3: 'Neutra',
    },
    description: [
      'Comandante implacável das coortes aquarteladas próximas ao Palatino, Marco Élio Sejano enxerga qualquer investigação independente dentro da cidade como afronta direta à autoridade da Guarda Pretoriana.',
      'Desde que o grupo ocultou o cilindro de bronze da Nona Legião na noite das Kalendas de Março, suas patrulhas passaram a vigiar as casas seguras próximas ao Teatro de Marcelo e interceptar mensageiros ligados ao senador Valério.',
      'Frio, metódico e cercado por informantes em todas as tavernas da Subura, Sejano busca provas de traição contra seus rivais no Senado para consolidar poder absoluto sobre a guarda da capital.',
      'Qualquer encontro aberto com ele exige cautela extrema: uma única contradição diante de seus oficiais pode resultar em prisão imediata por sedição.',
    ],
  },
  {
    id: 'publio-crasso',
    name: 'Públio Licínio Crasso',
    role: 'Tribuno da Fronteira do Reno',
    image: '/src/assets/images/npc_publio_crasso_1796082491380.jpg',
    relationships: {
      player1: 'Hostil',
      player2: 'Hostil',
      player3: 'Hostil',
    },
    description: [
      'Herdeiro ambicioso de uma casa equestre endividada, Públio Licínio Crasso abandonou seu posto oficial na Gália Cisalpina para conduzir desvios secretos de armas legionárias e relíquias antigas rumo ao norte.',
      'Os livros-razão apreendidos nos armazéns do Emporium ligam diretamente sua assinatura aos carregamentos trocados por ouro não cunhado e às ordens em cera negra que dividiram a guarnição do Castrum Nono.',
      'Arrogante e cercado por mercenários recrutados fora do Império, Crasso considera o grupo o único obstáculo restante entre seus planos no santuário antigo e um acordo clandestino com emissários orientais.',
      'Após a perda do cofre com os pergaminhos originais na névoa do bosque, jurou eliminar todos os integrantes da party antes que seus nomes cheguem ao plenário em Roma.',
    ],
  },
];

export function normalizeStance(value?: string): RelationshipStance {
  const normalized = (value || '').trim().toLowerCase();
  if (normalized === 'amigável' || normalized === 'amigavel' || normalized === 'aliado') {
    return 'Amigável';
  }
  if (normalized === 'hostil' || normalized === 'inimigo') {
    return 'Hostil';
  }
  return 'Neutra';
}

export function stanceToScore(stance: RelationshipStance): number {
  if (stance === 'Amigável') return 1;
  if (stance === 'Hostil') return -1;
  return 0;
}

export function computePartyRelationship(
  relationships: PartyRelationships,
): RelationshipStance {
  const sum =
    stanceToScore(relationships.player1) +
    stanceToScore(relationships.player2) +
    stanceToScore(relationships.player3);
  const average = sum / 3;
  if (average >= 0.5) return 'Amigável';
  if (average <= -0.5) return 'Hostil';
  return 'Neutra';
}

function slugifyNpcId(name: string, index: number): string {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || `npc-${index + 1}`;
}

export function normalizeNpcEntries(entries: NpcInput[]): NpcProfile[] {
  return entries.map((entry, index) => {
    const name = entry.name?.trim() || `Personagem ${index + 1}`;
    const id = entry.id?.trim() || slugifyNpcId(name, index);
    const relationships: PartyRelationships = {
      player1: normalizeStance(entry.relationships?.player1),
      player2: normalizeStance(entry.relationships?.player2),
      player3: normalizeStance(entry.relationships?.player3),
    };
    const descriptionList = Array.isArray(entry.description)
      ? entry.description
      : typeof entry.description === 'string'
        ? entry.description.split(/\n+/)
        : [];
    const description = descriptionList
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    return {
      id,
      name,
      role: entry.role?.trim() || '',
      image: entry.image?.trim() || '',
      relationships,
      partyRelationship: computePartyRelationship(relationships),
      description,
    };
  });
}

export function getNpcById(npcs: NpcProfile[], id: string): NpcProfile | undefined {
  return npcs.find((npc) => npc.id === id);
}

export function getAdjacentNpc(
  npcs: NpcProfile[],
  currentId: string,
  direction: -1 | 1,
): NpcProfile | undefined {
  const index = npcs.findIndex((npc) => npc.id === currentId);
  if (index === -1) return undefined;
  return npcs[index + direction];
}
