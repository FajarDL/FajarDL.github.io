export const repository = {
  id: 1488548715,
  name: 'TimAI-API',
  owner: { id: 64673909, login: 'FajarDL' } as const,
  private: false as const,
  archived: false,
  fork: false,
  stargazers_count: 3,
  topics: [] as string[],
  language: 'PHP',
  pushed_at: '2026-01-01T00:00:00Z',
}
export const calendarResponse = {
  data: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          weeks: Array.from({ length: 53 }, (_, week) => ({
            contributionDays: Array.from(
              { length: week === 52 ? 1 : 7 },
              (_, i) => ({
                date: new Date(Date.UTC(2025, 0, week * 7 + i + 1))
                  .toISOString()
                  .slice(0, 10),
                contributionCount: i,
              }),
            ),
          })),
        },
      },
    },
  },
}
