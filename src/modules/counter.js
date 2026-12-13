import { UGenBase } from "../audio/UGenBase.js"


export const definition = {
  name: 'L:module_counter',
  info: 'L:info_counter',
  category: 'utility',
  inputs: {
    trig: { type: 'button', text: 'L:trigger' },
    reset: { type: 'button', text: 'L:reset' },
    max: { type: 'number', label: 'Max', value: 10, precision: 0 },
  },
  outputs: {
    out: {}
  }
}

export class UGen extends UGenBase {
  constructor() {
    super()
    this.lastTrig = 0
    this.lastReset = 0
    this.value = 0
  }
  process = () => {
    const trigPort = this.inputPorts.get('trig')
    const resetPort = this.inputPorts.get('reset')
    const maxPort = this.inputPorts.get('max')
    const outputPort = this.outputPorts.get('out')

    for(let i=0; i<this.blocksize; i++) {
      if(this.lastTrig == 0 && trigPort.buffer[i] != 0) {
        this.value += 1
        console.log('plus')
      }
      if(this.lastReset == 0 && resetPort.buffer[i] != 0) {
        this.value = 0
      }
      if(this.value > maxPort.buffer[i]) {
        this.value = 0
      }
      this.lastTrig = trigPort.buffer[i]
      outputPort.setValue(this.value)
    }  
  }
}