import { UGenBase } from "../audio/UGenBase.js"

const list = {
  indexElements: new Map(),
  valueElements: new Map(),
  initIndex: (module, tag, controlElement) => {
    list.indexElements.set(module.id, controlElement)
    controlElement.addEventListener('change', e => {
      list.valueElements.get(module.id).setAttribute('index', e.target.value)
    })
    controlElement.addEventListener('input', e => {
      list.valueElements.get(module.id).setAttribute('index', e.target.value)
    })
  },
  initValue: (module, tag, controlElement) => { 
    list.valueElements.set(module.id, controlElement)
    controlElement.setAttribute('index', list.indexElements.get(module.id).getAttribute('value'))
  }
}

export const definition = {
  name: 'L:module_list',
  info: 'L:info_list',
  category: 'utility',
  inputs: {
    index:  { type: 'number', precision: 0, label: 'L:index', init: list.initIndex },
    values: { type: 'texteditor', label: 'L:values', ports: false, list: true, init: list.initValue }
  },
  outputs: {
    out: {}
  }
}

export class UGen extends UGenBase {
  constructor() {
    super()
    this.parameters['values'] = []
    this.lastIndex = -1
    this.currentValue = 0
  }
  
  updateParameters() {
    this.values = this.parameters['values'].split(' ')
    this.valuesLength = this.values.length
  }

  process = () => {
    const outputPort = this.outputPorts.get('out')
    const indexPort = this.inputPorts.get('index')
    
    for (let i = 0; i < this.blocksize; i++) {
      const index = Math.round(indexPort.buffer[i])
      if(index != this.lastIndex) {
        this.lastIndex = index
        const wrappedIndex = ((index % this.valuesLength) + this.valuesLength) % this.valuesLength
        this.currentValue = this.values[wrappedIndex]
      }

      outputPort.buffer[i] = this.currentValue
    }
  }
}