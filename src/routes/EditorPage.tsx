import { CalibrationStep } from '@/components/editor/CalibrationStep'
import { EditorCanvas } from '@/components/editor/EditorCanvas'
export default function EditorPage(){return <main className="page editor-page"><div className="page-heading"><div><span className="eyebrow">WORKSPACE / KALIBRASI</span><h1>Ruang sebelum layar.</h1></div><span className="draft-chip">DRAFT — TANPA BACKEND</span></div><CalibrationStep/><EditorCanvas/></main>}
