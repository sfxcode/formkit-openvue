import { useMessages } from './messages'

/** Cancel handler for the demo forms: FormKitDataEdit reverts the data itself, the demo shows a toast. */
export function useFormCancel() {
  const { showInfoMessage } = useMessages()

  return function cancelHandler() {
    showInfoMessage('Form cancelled', 'Your changes were discarded')
  }
}
