import { apiRequest } from './http'
import { apiKeys } from './keys'
import type {
  QuestionIn,
  QuestionOut,
  QuestionSetDetailOut,
  QuestionSetIn,
  QuestionSetOut,
  QuestionSetPage,
  QuestionSetUpdateIn,
} from './types'

/** Tamaño máximo de página que acepta el API. */
export const QUESTION_SETS_PAGE_SIZE = 100

const questionsPath = (setId: number) =>
  `${apiKeys.questionSet(setId)}/questions`

export const questionSetsApi = {
  list: (q = '', page = 1) => {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(QUESTION_SETS_PAGE_SIZE),
    })
    if (q) params.set('q', q)
    return apiRequest<QuestionSetPage>(`${apiKeys.questionSets}?${params}`)
  },

  get: (setId: number) =>
    apiRequest<QuestionSetDetailOut>(apiKeys.questionSet(setId)),

  create: (payload: QuestionSetIn) =>
    apiRequest<QuestionSetOut>(apiKeys.questionSets, {
      method: 'POST',
      body: payload,
    }),

  update: (setId: number, payload: QuestionSetUpdateIn) =>
    apiRequest<QuestionSetOut>(apiKeys.questionSet(setId), {
      method: 'PATCH',
      body: payload,
    }),

  remove: (setId: number) =>
    apiRequest<void>(apiKeys.questionSet(setId), { method: 'DELETE' }),

  publish: (setId: number) =>
    apiRequest<QuestionSetOut>(`${apiKeys.questionSet(setId)}/publish`, {
      method: 'POST',
    }),

  unpublish: (setId: number) =>
    apiRequest<QuestionSetOut>(`${apiKeys.questionSet(setId)}/unpublish`, {
      method: 'POST',
    }),

  addQuestion: (setId: number, payload: QuestionIn) =>
    apiRequest<QuestionOut>(questionsPath(setId), {
      method: 'POST',
      body: payload,
    }),

  updateQuestion: (setId: number, questionId: number, payload: QuestionIn) =>
    apiRequest<QuestionOut>(`${questionsPath(setId)}/${questionId}`, {
      method: 'PATCH',
      body: payload,
    }),

  deleteQuestion: (setId: number, questionId: number) =>
    apiRequest<void>(`${questionsPath(setId)}/${questionId}`, {
      method: 'DELETE',
    }),

  duplicateQuestion: (setId: number, questionId: number) =>
    apiRequest<QuestionOut>(`${questionsPath(setId)}/${questionId}/duplicate`, {
      method: 'POST',
    }),

  uploadQuestionImage: (setId: number, questionId: number, image: Blob) => {
    const form = new FormData()
    form.append('image', image, 'imagen')
    return apiRequest<QuestionOut>(
      `${questionsPath(setId)}/${questionId}/image`,
      { method: 'POST', body: form },
    )
  },

  deleteQuestionImage: (setId: number, questionId: number) =>
    apiRequest<QuestionOut>(`${questionsPath(setId)}/${questionId}/image`, {
      method: 'DELETE',
    }),

  reorderQuestions: (setId: number, questionIds: number[]) =>
    apiRequest<QuestionOut[]>(`${questionsPath(setId)}/order`, {
      method: 'PUT',
      body: { question_ids: questionIds },
    }),
}
