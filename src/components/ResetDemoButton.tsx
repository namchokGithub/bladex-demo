import { useId, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { useNavigate } from 'react-router'
import { resetDemo } from '@/demo/service'
import { Button } from './ui/button'

export function ResetDemoButton() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const navigate = useNavigate()
  const [failed, setFailed] = useState(false)

  function openDialog() {
    setFailed(false)
    dialogRef.current?.showModal()
    cancelRef.current?.focus()
  }

  function confirmReset() {
    const result = resetDemo()
    if (!result.ok) {
      setFailed(true)
      return
    }

    dialogRef.current?.close()
    void navigate('/', { replace: true })
    window.scrollTo(0, 0)
  }

  return (
    <>
      <Button variant="secondary" onClick={openDialog}>
        <RotateCcw size={16} aria-hidden="true" /> Reset Demo Data
      </Button>
      <dialog ref={dialogRef} aria-labelledby={titleId} aria-describedby={descriptionId}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border bg-card p-5 text-foreground shadow-xl backdrop:bg-foreground/45 sm:p-6">
        <h2 id={titleId} className="text-xl font-bold">Reset Demo Data</h2>
        <p id={descriptionId} className="mt-2 text-sm text-secondary-text">
          ใบสมัคร ผลการแข่งขัน และประกาศที่แก้ไขในการสาธิตนี้จะถูกล้าง แล้วกลับไปเริ่มในโหมดผู้เล่น
        </p>
        {failed && <p role="alert" className="mt-3 text-sm text-accent-hover">รีเซ็ตข้อมูลไม่ได้ กรุณาลองอีกครั้ง</p>}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button ref={cancelRef} variant="secondary" onClick={() => dialogRef.current?.close()}>ยกเลิก</Button>
          <Button onClick={confirmReset}
            className="bg-accent hover:bg-accent-hover active:bg-accent-active">ยืนยันรีเซ็ต</Button>
        </div>
      </dialog>
    </>
  )
}
