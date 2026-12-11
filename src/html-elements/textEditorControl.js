const selectedHighlight = CSS.highlights.get('selected-item') ?? new Highlight()
CSS.highlights.set('selected-item', selectedHighlight)

const sheet = new CSSStyleSheet()
sheet.replaceSync(`
  :host {
    display: block;
    --text-color: #000;
  }
  :host(.disabled) {
    --text-color: #aaa;
    pointer-events: none
  }
  #container { 
    max-width: calc(100% - 21px); 
    min-height: 1.6em; 
    text-align: left; 
    color: var(--text-color);
    background-color: #fffb;
    outline: none;
    border: 1px solid #fff0;
    padding-left: 5px;
    border-radius: 4px;
    margin: 0 auto;
  }
  #container:focus-within {
    outline: none;
    background-color: #fff;
    border: 1px solid #0004;
  }
  #text {
    font-size: 12px;
    padding-top: 2px;
    outline: none; 
    display: inline-block; 
    width: 100%;
  }
  #label {
    margin: 4px 4px 4px 0;
    font-size: 10px;
    font-weight: bold;
  }
  ::highlight(selected-item) {
    background: #ddd;
  }
`)

export class TextEditorControl extends HTMLElement {
  static observedAttributes = ['label','value','index']
  
  label = ''
  value = ''
  
  #shadow = null
  #container = null
  #text = null
  #labelEl = null
  #highlightIndex = null
  #highlightRange = null

  connectedCallback() {
    if(!this.#shadow) {
      this.render()

      this.#text.addEventListener('keydown', this.onKeyDown)
      this.#text.addEventListener('blur', this.onChange)
      this.#text.addEventListener('input', this.onTextInput)
      this.addEventListener('input', this.onInput)
    }
    this.#updateHighlight()
  }
  
   disconnectedCallback() {
    this.#clearHighlight()
  }

  attributeChangedCallback(name, oldValue, newValue) {
    switch(name) {
      case 'index':
        const n = parseInt(newValue)
        this.#highlightIndex = Number.isNaN(n) ? null : n
        this.#updateHighlight()
        break
      default:
        this[name] = newValue;      
    }
  }
  
  render() {
    this.#shadow = this.attachShadow({ mode: 'open' })

    this.#shadow.adoptedStyleSheets = [sheet]
    
    if(this.label) {
      this.#labelEl = document.createElement('span')
      this.#labelEl.id = 'label'
      this.#labelEl.textContent = this.label
      this.#shadow.appendChild(this.#labelEl)
    }

    this.#container = document.createElement('div')
    this.#container.id = 'container'
    this.#shadow.appendChild(this.#container)
    
    this.#text = document.createElement('span')
    this.#text.id = 'text'
    this.#text.contentEditable = 'plaintext-only'
    this.#text.textContent = this.value || this.textContent

    this.#container.appendChild(this.#text)        
  }

  #clearHighlight() {
    if(this.#highlightRange) {
      selectedHighlight.delete(this.#highlightRange)
      this.#highlightRange = null
    }
  }

  #updateHighlight() {
    this.#clearHighlight()
    if(!this.#shadow || this.#highlightIndex === null) return

    const textNode = this.#text.firstChild
    if(!textNode || textNode.nodeType !== Node.TEXT_NODE) return

    const words = [...textNode.data.matchAll(/\S+/g)]
    if (!words.length) return

    // Wrap around, including for negative indexes
    const i = ((this.#highlightIndex % words.length) + words.length) % words.length
    const word = words[i]

    const range = new Range()
    range.setStart(textNode, word.index)
    range.setEnd(textNode, word.index + word[0].length)

    selectedHighlight.add(range)
    this.#highlightRange = range
  }

  onKeyDown = (e) => {
    if(e.key === 'Enter') {
      e.target.blur()
      e.preventDefault()
    }
    e.stopPropagation()
  }
  
  onInput = (e) => {
    this.#container.value = e.target.value
  }
  
	onTextInput(e) {
	  e.stopPropagation()
	}

  onChange = () => {
    this.value = this.#text.textContent.trim().replace(/\s+/g, " ")
    this.#text.textContent = this.value
    this.#updateHighlight()
    this.dispatchEvent(new InputEvent('input'))
  }
}

customElements.define("texteditor-control", TextEditorControl)
