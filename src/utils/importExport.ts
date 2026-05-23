export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function pickFiles(accept: string, multiple: boolean): Promise<FileList | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.multiple = multiple
    input.onchange = () => resolve(input.files)
    input.click()
  })
}

export function pickJsonFile(): Promise<string> {
  return pickJsonFiles().then((files) => {
    if (!files.length) throw new Error('NO_FILE')
    return files[0]
  })
}

export async function pickJsonFiles(): Promise<string[]> {
  const list = await pickFiles('application/json,.json', true)
  if (!list?.length) throw new Error('NO_FILE')
  const texts: string[] = []
  for (const file of Array.from(list)) {
    texts.push(await file.text())
  }
  return texts
}

export async function parseJsonFile<T>(raw: string): Promise<T> {
  return JSON.parse(raw) as T
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export async function pickImageFiles(): Promise<File[]> {
  const list = await pickFiles('image/*', true)
  if (!list?.length) throw new Error('NO_FILE')
  return Array.from(list)
}
