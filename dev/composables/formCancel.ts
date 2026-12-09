import { reset } from '@formkit/core'
import { useMessages } from './messages'

/** Cancel handler for the demo forms: reverts the form to its initial data and shows a toast. */
export function useFormCancel(id: string = 'formkit_form') {
  const { showInfoMessage } = useMessages()

  return function cancelHandler() {
    reset(id)
    showInfoMessage('Form cancelled', 'Your changes were discarded')
  }
}
