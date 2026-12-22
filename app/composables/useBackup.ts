export function useBackup() {
  const store = useStore()
  const due = computed(() => {
    const s = store.settings.value
    const last = s?.last_backup_at ?? s?.created_at
    return !!last && daysBetween(toIso(new Date(last)), store.today.value) > 30
  })
  async function download() {
    const b = await store.repo.exportAll()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(b, null, 1)], { type: 'application/json' }))
    a.download = `돈대시보드-백업-${store.today.value}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    await store.repo.saveSettings({ last_backup_at: b.exportedAt })
    await store.loadSettings()
    store.say('백업 파일을 내려받았어요')
  }
  return { due, download }
}
