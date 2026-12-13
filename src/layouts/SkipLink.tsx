export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only z-50 rounded-lg bg-card px-4 py-3 font-semibold text-primary focus-visible:not-sr-only focus-visible:fixed focus-visible:inset-s-4 focus-visible:top-4"
      onClick={(event) => {
        event.preventDefault()
        document.getElementById('main-content')?.focus()
      }}
    >
      ข้ามไปยังเนื้อหาหลัก
    </a>
  )
}
