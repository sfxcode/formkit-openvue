import AutoComplete from 'openvue/autocomplete'
import Button from 'openvue/button'
import CascadeSelect from 'openvue/cascadeselect'
import Checkbox from 'openvue/checkbox'
import Chip from 'openvue/chip'
import ColorPicker from 'openvue/colorpicker'
import DatePicker from 'openvue/datepicker'
import InputMask from 'openvue/inputmask'
import InputNumber from 'openvue/inputnumber'
import InputOtp from 'openvue/inputotp'
import InputText from 'openvue/inputtext'
import Knob from 'openvue/knob'
import Listbox from 'openvue/listbox'
import MultiSelect from 'openvue/multiselect'
import Password from 'openvue/password'
import RadioButton from 'openvue/radiobutton'
import Rating from 'openvue/rating'
import Select from 'openvue/select'
import SelectButton from 'openvue/selectbutton'
import Slider from 'openvue/slider'
import Textarea from 'openvue/textarea'
import ToggleButton from 'openvue/togglebutton'
import ToggleSwitch from 'openvue/toggleswitch'
import TreeSelect from 'openvue/treeselect'

// Names the app (or another module) already registered are left alone.
function register(app: any, name: string, component: any) {
  if (!app.component(name))
    app.component(name, component)
}

export function useFormInputs() {
  function registerInputs(app: any) {
    register(app, 'AutoComplete', AutoComplete)
    register(app, 'Button', Button)
    register(app, 'CascadeSelect', CascadeSelect)
    register(app, 'Checkbox', Checkbox)
    register(app, 'Chip', Chip)
    register(app, 'ColorPicker', ColorPicker)
    register(app, 'DatePicker', DatePicker)
    register(app, 'InputMask', InputMask)
    register(app, 'InputNumber', InputNumber)
    register(app, 'InputOtp', InputOtp)
    register(app, 'InputText', InputText)
    register(app, 'Knob', Knob)
    register(app, 'Listbox', Listbox)
    register(app, 'MultiSelect', MultiSelect)
    register(app, 'Password', Password)
    register(app, 'RadioButton', RadioButton)
    register(app, 'Rating', Rating)
    register(app, 'Select', Select)
    register(app, 'SelectButton', SelectButton)
    register(app, 'Slider', Slider)
    register(app, 'Textarea', Textarea)
    register(app, 'ToggleButton', ToggleButton)
    register(app, 'ToggleSwitch', ToggleSwitch)
    register(app, 'TreeSelect', TreeSelect)
  }
  return { registerInputs }
}
