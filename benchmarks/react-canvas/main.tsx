import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { calibrationSide, flatTarget, safariOffsetProfile, safariOffsetY, whiteTarget } from '../shared/calibration.js';
import { download, session } from '../shared/session.js';

type Point = [number, number, number, number];
type Stroke = {tool: string; color: string; width: number; points: Point[]};
type Drawing = {schema:number; width:number; height:number; strokes:Stroke[]};

function paint(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  const [first, ...rest] = stroke.points;
  ctx.globalCompositeOperation = stroke.tool === 'erase' ? 'destination-out' : 'source-over';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = stroke.width;
  ctx.fillStyle = ctx.strokeStyle = stroke.color;
  ctx.beginPath();
  if (!rest.length) {
    ctx.arc(first[0], first[1], stroke.width / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.moveTo(first[0], first[1]);
  let previous = first;
  for (const p of rest) {
    ctx.quadraticCurveTo(previous[0], previous[1], (previous[0] + p[0]) / 2, (previous[1] + p[1]) / 2);
    previous = p;
  }
  ctx.lineTo(previous[0], previous[1]);
  ctx.stroke();
}

const calibrationProfile = new URLSearchParams(location.search).get('calibration');
const calibration = calibrationProfile !== null;
const top = calibrationProfile === safariOffsetProfile ? safariOffsetY : 0;
type CalibrationWindow = Window & {
  dbSetFlatTarget?: (target: 'reference' | 'flat' | 'white') => void;
  dbCalibrationPaint?: () => void;
};
const bridge = window as CalibrationWindow;

function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const project = useRef<ReturnType<typeof session> | null>(null);
  const mark = useRef<Stroke | null>(null);
  const pointer = useRef<number | null>(null);
  const frame = useRef(0);
  const targetMode = useRef<'reference' | 'flat' | 'white'>('reference');
  const [color, setColor] = useState('#243d8f');
  const [width, setWidth] = useState(5);
  const [erase, setErase] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState(0);
  const [status, setStatus] = useState('Opening');
  const viewport = useRef({zoom, pan});
  viewport.current = {zoom, pan};

  function render() {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const c = canvas.current;
      const doc = project.current?.get() as Drawing | undefined;
      const ctx = c?.getContext('2d');
      if (!c || !ctx || !doc) return;
      const {width, height} = c.getBoundingClientRect();
      const dpr = devicePixelRatio;
      const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      ctx.resetTransform();
      ctx.clearRect(0, 0, w, h);
      if (calibration && targetMode.current !== 'reference') {
        const target = targetMode.current === 'white' ? whiteTarget : flatTarget;
        const patch = (index: number, color: string) => {
          ctx.fillStyle = color;
          ctx.fillRect(index % target.columns * w / target.columns,
            Math.floor(index / target.columns) * h / target.rows,
            w / target.columns, h / target.rows);
        };
        ctx.globalCompositeOperation = 'source-over';
        target.patches.forEach((color, index) => patch(index, color));
        ctx.globalAlpha = target.composite.opacity;
        patch(target.composite.index, target.composite.color);
        ctx.globalAlpha = 1;
      } else {
        const scale = w * viewport.current.zoom / doc.width;
        ctx.setTransform(scale, 0, 0, scale, viewport.current.pan * dpr, 0);
        for (const stroke of doc.strokes) paint(ctx, stroke);
        if (mark.current) paint(ctx, mark.current);
      }
      performance.mark('db-render-submitted');
      if (calibration) bridge.dbCalibrationPaint?.();
    });
  }

  useEffect(() => {
    const controller = session((_document: unknown, message: string) => { setStatus(message); render(); });
    project.current = controller;
    controller.open().then(() => performance.mark('db-editor-ready')).catch(e => setStatus(String(e)));
    if (calibration) bridge.dbSetFlatTarget = target => { targetMode.current = target; render(); };
    const observer = new ResizeObserver(render);
    if (canvas.current) observer.observe(canvas.current);
    return () => { observer.disconnect(); delete bridge.dbSetFlatTarget; };
  }, []);
  useEffect(render, [zoom, pan]);

  function point(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const box = e.currentTarget.getBoundingClientRect();
    const size = project.current?.get().width ?? 2048;
    const scale = box.width * zoom / size;
    const bound = (v: number) => Math.max(0, Math.min(size, Math.round(v / scale)));
    return [bound(e.clientX - box.left - pan), bound(e.clientY - box.top),
      Math.round(e.pressure * 100), Math.round(e.timeStamp)];
  }

  return <main>
    <h1>Draw Buddy React benchmark</h1>
    <section aria-label="Drawing tools">
      <button aria-pressed={!erase} onClick={() => setErase(false)}>Ink</button>
      <button aria-pressed={erase} onClick={() => setErase(true)}>Eraser</button>
      <label>Color <input type="color" value={color} onChange={e => setColor(e.target.value)} /></label>
      <label>Width <input type="range" min="1" max="64" value={width} onChange={e => setWidth(+e.target.value)} /></label>
      <button onClick={() => project.current?.undo()}>Undo</button>
      <button onClick={() => project.current?.redo()}>Redo</button>
      <button onClick={() => setZoom(v => Math.min(4, v * 1.25))}>Zoom in</button>
      <button onClick={() => setZoom(v => Math.max(0.25, v / 1.25))}>Zoom out</button>
      <button onClick={() => setPan(v => v - 20)}>Pan left</button>
      <button onClick={() => setPan(v => v + 20)}>Pan right</button>
      <button onClick={() => { if (project.current) download(project.current.get()); }}>Download backup</button>
      <button onClick={() => project.current?.release().catch(e => setStatus(String(e)))}>Release writer</button>
      <button onClick={() => project.current?.open().catch(e => setStatus(String(e)))}>Acquire writer</button>
      <label>Restore <input type="file" accept=".json" onChange={async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          if (file.size > 24 * 1024 * 1024) throw Error('Backup too large');
          await project.current?.restore(await file.text());
        } catch (error) { setStatus(String(error)); }
      }} /></label>
    </section>
    <p role="status">{status}</p>
    <canvas ref={canvas} aria-label="Drawing canvas" style={{
      width:'min(100%, 70vh)', aspectRatio:'1', touchAction:'none',
      background:'linear-gradient(to bottom, #fff 45%, #d9def0 45%, #d9def0 55%, #fff 55%)', border:'1px solid #7483aa',
      ...(calibration ? {position:'fixed', top, left:0, width:calibrationSide,
        height:calibrationSide, border:0, zIndex:1} as const : {}),
    }} onPointerDown={e => {
      if (pointer.current !== null || status.startsWith('Read only')) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      pointer.current = e.pointerId;
      mark.current = {tool: erase ? 'erase' : 'ink', color, width, points: [point(e)]};
      render();
    }} onPointerMove={e => { if (pointer.current === e.pointerId && mark.current) { mark.current.points.push(point(e)); render(); } }}
       onPointerUp={e => {
         if (pointer.current !== e.pointerId) return;
         const stroke = mark.current;
         pointer.current = null; mark.current = null;
         if (stroke) void project.current?.apply(stroke);
         render();
       }} onPointerCancel={() => { pointer.current = null; mark.current = null; render(); }}
       onLostPointerCapture={() => { pointer.current = null; mark.current = null; render(); }} />
  </main>;
}

createRoot(document.getElementById('root')!).render(<App />);
if ('serviceWorker' in navigator) void navigator.serviceWorker.register('./bench-worker.js').catch(console.error);
