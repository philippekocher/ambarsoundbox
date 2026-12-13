import { UGenBase } from "../audio/UGenBase.js"


export const definition = {
  name: 'L:module_mtof',
  info: 'L:info_mtof',
  category: 'utility',
  inputs: { 
    in: {},
  },
  outputs: {
    out: {}
  }
}

export class UGen extends UGenBase {
  process = () => {
    const inputPort = this.inputPorts.get('in')
    const outputPort = this.outputPorts.get('out')
    for(let i=0; i<this.blocksize; i++) {
      outputPort.buffer[i] = 440 * Math.pow(2, ((inputPort.buffer[i] - 69) / 12))
    }
  }
}