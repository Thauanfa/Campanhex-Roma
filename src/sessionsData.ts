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
    id: '29/11/2026',
    dayNumber: 1,
    title: 'Dia 29/11',
    romanDate: 'Final de Maio',
    chapterTitle: 'Espinha de Baal-Hammon',
    location: 'Sul de Cartago · Espinha de Baal-Hammon',
    paragraphs: [
      '# 📜 Resumo da Sessão: A Travessia da Espinha de Baal',
      '### ⛺ A Comitiva (NPCs Contratados)',
      'O mestre estabeleceu as mecânicas da comitiva no início da sessão:',
      '-  **O Guia (Amastan, "O Mordido"):** Concede vantagem em testes de Sobrevivência e Natureza para navegação, impede que o grupo seja surpreendido e pode garantir sucesso automático em um perigo ambiental (em troca de ficar ferido ou exausto).',
      '-  **3 Ajudantes de Acampamento:**',
        '-   **Mago, o Cozinheiro** (50 anos, baixinho, careca e barrigudo).',
        '-   **Rufus, o Mudo** (30 anos, gigante gentil de quase 2m de altura, teve a língua cortada).',
        '-   **Safi** (16 anos, nativa de olhos cor de mel, empolgada com aventuras).',
        '-   *Bônus dos Ajudantes:* Enquanto a maioria estiver viva, anulam o *debuff* da região que dificulta o descanso, cuidam dos turnos de vigia noturna e servem como "mochilas vivas" em combate (entregam itens usando ação bônus/livre).',
      '-  **2 Soldados (Ex-legionários):**',
        '-   **Décimus, "O Muralha"**.',
        '-   **Varro, "O Vesgo"** (ironicamente ótimo com arco e dardos).',
        '-   *Bônus dos Soldados:* Úteis apenas em combate para atacar ou "tancar" ataques pelos jogadores.',
    ],
  }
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
