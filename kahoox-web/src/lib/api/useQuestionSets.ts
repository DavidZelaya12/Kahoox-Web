import useSWR from 'swr'
import { apiKeys } from './keys'
import { questionSetsApi } from './questionSets'

export function useQuestionSetList() {
  return useSWR(apiKeys.questionSets, () => questionSetsApi.list())
}

export function useQuestionSet(setId: number | null) {
  return useSWR(setId === null ? null : apiKeys.questionSet(setId), () =>
    questionSetsApi.get(setId!),
  )
}
