export interface TranslationKeys {
  appName: string
  nav: {
    home: string
    settings: string
    create: string
    back: string
    menu: string
  }
  home: {
    title: string
    empty: string
    emptyHint: string
    lastChat: string
    addSample: string
  }
  chat: {
    title: string
    placeholder: string
    modules: string
    noMessages: string
    inputPlaceholder: string
    send: string
    notConfigured: string
  }
  create: {
    title: string
    placeholder: string
  }
  settings: {
    title: string
    sections: {
      ai: string
      persona: string
      language: string
      interface: string
      modules: string
      prompts: string
      shortcuts: string
    }
    ai: {
      model: string
      parameters: string
      apiKey: string
      apiKeyHint: string
      baseUrl: string
      modelName: string
      modelNameHint: string
      registerModel: string
      registeredModels: string
      selectModel: string
      maxInput: string
      maxOutput: string
      temperature: string
      topK: string
      topP: string
      saved: string
    }
    persona: {
      name: string
      description: string
      hint: string
    }
    language: {
      title: string
      ko: string
      en: string
      ja: string
      zh: string
    }
    interface: {
      title: string
      dark: string
      light: string
      moreLater: string
    }
    modules: {
      title: string
      lorebook: string
      regex: string
      asset: string
      create: string
      import: string
      export: string
      name: string
      content: string
      type: string
      enabled: string
      delete: string
      edit: string
      save: string
      cancel: string
      empty: string
    }
    prompts: {
      title: string
      create: string
      import: string
      export: string
      name: string
      content: string
      active: string
      empty: string
      delete: string
      edit: string
      save: string
      cancel: string
    }
    shortcuts: {
      title: string
      action: string
      keys: string
      save: string
      hint: string
    }
  }
  common: {
    save: string
    delete: string
    confirm: string
    cancel: string
    loading: string
    error: string
  }
}
