export const apiKeys = {
  me: '/api/auth/me',
  questionSets: '/api/host/question-sets',
  questionSet: (id: number) => `/api/host/question-sets/${id}`,
}
