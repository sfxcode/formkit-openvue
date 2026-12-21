import type { UserModule } from '@/types'
import { FormKitOpenVue } from '../../src/plugins'
import '@formkit/addons/css/multistep'

export const install: UserModule = ({ app }) => {
  app.use(FormKitOpenVue)
}
