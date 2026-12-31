import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AX_PROJECT, PROFILE } from '../content'
import { openFolio, modalClick } from '../ui/Modal'
import { ABOUT, FRIDGE, ITEMS, type LobbyItem } from './items'
import { BACKDROPS } from './Backdrops'


/*
 * DocQ 메인 화면(룰렛 + 3D 캐러셀 메뉴)을 포트폴리오용으로 다시 짠 것.
 * - 바닥의 큰 나무 룰렛이 돌면 위쪽 카드 캐러셀이 따라 넘어간다
 * - 핀이 화살표를 지날 때마다 화살표가 튕긴다 (elastic)
 * - 처음엔 혼자 천천히 돌다가, 사용자가 한 번 만지면 멈춰서 기다린다
 */
const TOTAL = ITEMS.length
const DOCQ_I = ITEMS.findIndex((it) => it.id === 'docq')
const STEP = 360 / TOTAL
const PIN = STEP / 2
const REDUCED = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const mod = (n: number) => ((n % TOTAL) + TOTAL) % TOTAL

function Icon({ name, style }: { name: string; style?: React.CSSProperties }) {
  return (
    <span className="msym" aria-hidden="true" style={style}>
      {name}
    </span>
  )
}

/** 가운데 카드일 때만 재생. 엘리먼트는 계속 살려 둬서 카드가 바뀔 때 다시 불러오지 않는다 */
function Clip({ src, poster, label, active }: { src: string; poster: string; label: string; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (active) {
      if (!v.getAttribute('src')) v.src = src
      v.play().catch(() => {})
    } else v.pause()
  }, [active, src])
  return <video ref={ref} className="clip" poster={poster} muted loop playsInline preload="none" aria-label={label} />
}

/**
 * 버튼 — 두 가지만 쓴다. 꽉 찬 먹색(주 동작) / 얇은 선(보조 동작).
 * 아이콘 대신 오른쪽 끝의 기호로 어디로 가는지 알려준다: → 이 페이지 안, ↗ 새 탭, ↓ 내려받기
 */
type Go = 'in' | 'out' | 'down'
const MARK: Record<Go, string> = { in: '→', out: '↗', down: '↓' }
/** 브랜드 아이콘 (Simple Icons) — 어디로 가는 링크인지 한눈에 */
const BRAND = {
  github: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
} as const
function Brand({ name }: { name: keyof typeof BRAND }) {
  return (
    <svg className={`brand brand--${name}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={BRAND[name]} />
    </svg>
  )
}
function Btn({ children, onClick, href, line, go = 'out', download, brand, icon }: { children: React.ReactNode; onClick?: (e: React.MouseEvent) => void; href: string; line?: boolean; go?: Go; download?: boolean; brand?: keyof typeof BRAND; icon?: string }) {
  return (
    <a className={`cbtn ${line ? 'cbtn--line' : ''}`} href={href} target={download ? undefined : '_blank'} rel="noopener" onClick={onClick} download={download || undefined}>
      <span>
        {brand && <Brand name={brand} />}
        {icon && <Icon name={icon} />}
        {children}
      </span>
      {go !== 'in' && <i aria-hidden="true">{MARK[go]}</i>}
    </a>
  )
}

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className="mail"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true)
          window.setTimeout(() => setDone(false), 1800)
        })
      }}
    >
      <Icon name={done ? 'check' : 'mail'} />
      {done ? '복사했어요' : text}
      <i aria-hidden="true">{done ? '✓' : '복사'}</i>
    </button>
  )
}

function CardBody({ item, active }: { item: LobbyItem; active: boolean }) {
  if (item.kind === 'about')
    return (
      <div className="body body--about">
        <img className="portrait" src="./assets/portrait.jpg" alt="오창민 사진" />
        <div>
          <h1 className="wood">{ABOUT.name}</h1>
          <p className="role">{ABOUT.role}</p>
          <p className="lede">{ABOUT.lede}</p>
          {ABOUT.lines.map((l) => (
            <p key={l} className="desc">
              {l}
            </p>
          ))}
          <div className="tags">
            {ABOUT.chips.map((c, i) => (
              <span key={c}>
                <Icon name={['school', 'code', 'bolt'][i]} />
                {c}
              </span>
            ))}
          </div>
        </div>
        <Copy text={PROFILE.email} />
        <div className="actions">
          <Btn onClick={modalClick()} href={PROFILE.quick} go="in" icon="description">
            포트폴리오
          </Btn>
          <Btn line href={PROFILE.github} brand="github">
            GitHub
          </Btn>
          <Btn line href="./portfolio.pdf" go="down" download icon="picture_as_pdf">
            PDF
          </Btn>
        </div>
      </div>
    )

  if (item.kind === 'project') {
    const p = item.project
    return (
      <div className="body">
        <Clip src={p.video} poster={p.poster} label={`${p.title} 화면 영상`} active={active} />
        <div className="head">
          <span className="no" style={{ '--sw': item.color } as React.CSSProperties}>{p.no}</span>
          <h2 className="wood">{p.title}</h2>
          <span className="award">{p.award.replace('SSAFY ', '')}</span>
        </div>
        <p className="desc">{p.line}</p>
        {p.id === 'docq' && (
          <p className="note">
            <Icon name="casino" />
            지금 이 페이지의 룰렛 메뉴는 DocQ 메인 화면의 구조를 가져온 것입니다
          </p>
        )}
        <p className="fact">
          <Icon name="check_circle" />
          {p.fact}
        </p>
        <p className="meta">
          {p.period} · {p.team} · <b>{p.role}</b>
        </p>
        <div className="actions">
          <Btn onClick={modalClick(p.id)} href={p.detail} go="in" icon="article">
            자세히 보기
          </Btn>
          {p.extra && (
            <Btn line href={p.extra.href} brand="youtube">
              {p.extra.label}
            </Btn>
          )}
          <Btn line href={p.repo} brand="github">
            GitHub
          </Btn>
        </div>
      </div>
    )
  }

  return (
      <div className="body">
        <img className="clip" src="./assets/fridge-card.jpg" alt="데이터 냉장고 3D 냉장고 메인 화면" loading="lazy" />
        <div className="flow" aria-label="데이터 냉장고 흐름">
          {FRIDGE.flow.map((f, i) => (
            <span key={f} className="flow__step" data-key={i === 2 ? '' : undefined}>
              {f}
            </span>
          ))}
        </div>
        <div className="head">
          <span className="no" style={{ '--sw': item.color } as React.CSSProperties}>{AX_PROJECT.no}</span>
          <h2 className="wood">{FRIDGE.title}</h2>
          <span className="award">팀 우수상 · 1위</span>
        </div>
        <p className="desc">{FRIDGE.line}</p>
        <p className="fact">
          <Icon name="check_circle" />
          {FRIDGE.fact}
        </p>
        <p className="meta">
          {FRIDGE.tag} · 4명 · <b>{FRIDGE.role}</b>
        </p>
        <div className="actions">
          <Btn onClick={modalClick('fridge')} href={`${PROFILE.quick}#fridge`} go="in" icon="article">
            자세히 보기
          </Btn>
          <Btn line href={FRIDGE.video} brand="youtube">
            소개 영상
          </Btn>
        </div>
      </div>
    )

}

export function Lobby() {
  const [active, setActive] = useState(0)
  const wheel = useRef<HTMLDivElement>(null)
  const arrow = useRef<HTMLDivElement>(null)
  const cur = useRef(0)
  const target = useRef(0)
  const touched = useRef(false)
  const idle = useRef(0)
  const hovering = useRef(false)
  const modalOpen = useRef(false)
  const cards = useRef<(HTMLElement | null)[]>([])
  const backs = useRef<(HTMLElement | null)[]>([])
  const nat = useRef<number[]>([]) // 카드별 원래 높이
  const fit = useRef<number[]>([]) // 카드별 화면 맞춤 배율
  const apply = useRef<(p: number) => void>(() => {})

  const go = useCallback((index: number) => {
    touched.current = true
    idle.current = performance.now() + 1000
    const now = Math.round(-target.current / STEP)
    let diff = index - mod(now)
    if (diff > TOTAL / 2) diff -= TOTAL
    if (diff < -TOTAL / 2) diff += TOTAL
    target.current = -(now + diff) * STEP
  }, [])

  const step = useCallback((dir: number) => {
    // 처음 만질 때만 혼자 돌던 각도를 칸에 맞추고, 그 뒤로는 DocQ처럼 입력만큼 그대로 쌓는다
    if (!touched.current) target.current = Math.round(target.current / STEP) * STEP
    touched.current = true
    target.current -= dir * STEP
    idle.current = performance.now() + 1000
  }, [])

  // 메인 루프 — DocQ의 updateLoop
  useEffect(() => {
    let raf = 0
    let lastPin = 0
    let lastDelta = 0
    const tick = (dir: number) => {
      const a = arrow.current
      if (!a) return
      a.animate(
        [
          { transform: 'translate(-50%, -55%) rotate(0deg)' },
          { transform: `translate(-50%, -55%) rotate(${dir > 0 ? -25 : 25}deg)`, offset: 0.14 },
          { transform: `translate(-50%, -55%) rotate(${dir > 0 ? 8 : -8}deg)`, offset: 0.45 },
          { transform: `translate(-50%, -55%) rotate(${dir > 0 ? -3 : 3}deg)`, offset: 0.7 },
          { transform: 'translate(-50%, -55%) rotate(0deg)' },
        ],
        { duration: 380, easing: 'ease-out' },
      )
    }
    let last = performance.now()
    let vel = 0
    let cp = 0 // 카드가 서 있는 위치(칸 단위)
    let cv = 0
    const loop = (now: number) => {
      // 프레임 속도와 상관없이 같은 빠르기로 움직이도록 경과 시간 기준으로 계산
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (now > idle.current && !hovering.current && !modalOpen.current && !REDUCED) target.current -= 3.6 * dt
      const diff = target.current - cur.current
      // 임계 감쇠 스프링: 출발이 부드럽고 도착에서 튕기지 않는다
      const W = 8
      const h = dt / 2
      for (let k = 0; k < 2; k++) {
        vel += ((target.current - cur.current) * W * W - vel * 2 * W) * h
        cur.current += vel * h
      }
      if (Math.abs(target.current - cur.current) < 0.004 && Math.abs(vel) < 0.02) {
        cur.current = target.current
        vel = 0
      }
      if (Math.abs(diff) > 0.01) lastDelta = diff
      if (wheel.current) wheel.current.style.transform = `rotate(${cur.current}deg)`
      const pin = Math.floor((Math.abs(cur.current) + 2) / PIN)
      if (pin !== lastPin) {
        tick(lastDelta)
        lastPin = pin
      }
      // 카드는 룰렛이 가리키는 '칸'으로만 이동한다. 혼자 천천히 돌 때는 카드가 슬금슬금 밀리지 않고, 칸이 바뀔 때만 같은 스프링으로 넘어간다
      const goal = Math.round(-target.current / STEP)
      if (REDUCED) cp = goal
      else {
        const CW = 9
        for (let k = 0; k < 2; k++) {
          cv += ((goal - cp) * CW * CW - cv * 2 * CW) * h
          cp += cv * h
        }
        if (Math.abs(goal - cp) < 0.0005 && Math.abs(cv) < 0.002) {
          cp = goal
          cv = 0
        }
      }
      apply.current(cp)
      // 지금 가운데로 가는 칸(내용 재생·점 표시용)
      const idx = mod(Math.round(-target.current / STEP))
      setActive((a) => (a === idx ? a : idx))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  // 입력: 휠 · 방향키 · 드래그(스와이프)
  useEffect(() => {
    // DocQ(gsap Observer)와 같은 방식: 한 프레임 동안 들어온 휠 값을 모아 8 이상이면 한 칸
    let acc = 0
    let queued = 0
    const flush = () => {
      queued = 0
      if (Math.abs(acc) >= 8) step(acc > 0 ? 1 : -1)
      acc = 0
    }
    const onWheel = (e: WheelEvent) => {
      if (modalOpen.current) return
      acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (!queued) queued = requestAnimationFrame(flush)
    }
    const onKey = (e: KeyboardEvent) => {
      if (modalOpen.current) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step(1)
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step(-1)
    }
    let sx = 0
    let sy = 0
    let down = false
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a,button,video')) return
      down = true
      sx = e.clientX
      sy = e.clientY
    }
    const onUp = (e: PointerEvent) => {
      if (!down) return
      down = false
      const dx = e.clientX - sx
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - sy)) step(dx < 0 ? 1 : -1)
    }
    const onModal = (e: Event) => (modalOpen.current = (e as CustomEvent<boolean>).detail)
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('folio:modal', onModal)
    return () => {
      window.removeEventListener('wheel', onWheel)
      cancelAnimationFrame(queued)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('folio:modal', onModal)
    }
  }, [step])

  useEffect(() => {
    document.fonts?.ready.then(() => window.dispatchEvent(new Event('folio:ready')))
  }, [])

  // 첫 방문 연출: 룰렛이 한 바퀴 돌면서 카드 다섯 장을 차례로 보여주고 소개 카드로 돌아온다.
  // 사용자가 먼저 만지면 바로 멈춘다. 같은 탭에서는 한 번만.
  useEffect(() => {
    if (REDUCED) return
    try {
      if (sessionStorage.getItem('folio:intro')) return
      sessionStorage.setItem('folio:intro', '1')
    } catch {
      /* 저장소를 못 쓰는 환경이면 매번 보여준다 */
    }
    let n = 0
    let timer = 0
    const stop = () => {
      clearTimeout(timer)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('keydown', stop)
      window.removeEventListener('pointerdown', stop)
    }
    const next = () => {
      if (modalOpen.current) return stop()
      target.current = Math.round(target.current / STEP) * STEP - STEP
      idle.current = performance.now() + 1600
      if (++n < TOTAL) timer = window.setTimeout(next, 620)
      else stop()
    }
    idle.current = performance.now() + 2600
    timer = window.setTimeout(next, 900)
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('keydown', stop)
    window.addEventListener('pointerdown', stop)
    return stop
  }, [])

  // 화면이 낮으면 가운데 카드를 줄여서 룰렛 위에 들어가게 한다
  const root = useRef<HTMLDivElement>(null)

  // 카드 위치는 연속값 p(= 룰렛 각도 ÷ 한 칸)로 계산한다.
  // o = 카드가 가운데에서 얼마나 떨어졌는지(칸 단위). 0 가운데, ±1 옆, ±2 뒤.
  useLayoutEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)')
    const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
    const parts: { panel: HTMLElement; board: HTMLElement; plate: HTMLElement; body: HTMLElement; mini: HTMLElement; h: number }[] = []
    let lastP = 0
    let gap = 78 // 옆 카드까지의 거리(카드 폭의 %). 가로로 넓은 배치에서는 CSS의 --step이 줄인다

    const draw = (p: number) => {
      lastP = p
      const narrow = mq.matches
      for (let i = 0; i < TOTAL; i++) {
        const el = cards.current[i]
        if (!el) continue
        const part = (parts[i] ||= {
          panel: el.querySelector('.panel') as HTMLElement,
          board: el.querySelector('.panel__board') as HTMLElement,
          plate: el.querySelector('.panel__plate') as HTMLElement,
          body: el.querySelector('.panel__in') as HTMLElement,
          mini: el.querySelector('.mini') as HTMLElement,
          h: -1,
        })
        let o = (i - p) % TOTAL
        if (o > TOTAL / 2) o -= TOTAL
        if (o < -TOTAL / 2) o += TOTAL
        const a = Math.abs(o)
        const m = Math.min(a, 1)
        const s = a <= 1 ? 1 - 0.38 * a : Math.max(0.45, 0.62 - 0.17 * (a - 1))
        const op = narrow ? clamp(1 - a * 1.3) : a <= 1 ? 1 : clamp(2 - a)
        el.style.transform = `translate(${-50 + gap * o}%, -50%) scale(${(fit.current[i] || 1) * s}) rotateY(${-25 * clamp(o, -1, 1)}deg)`
        el.style.opacity = String(op)
        el.style.visibility = op < 0.01 ? 'hidden' : 'visible'
        el.style.zIndex = String(Math.round(40 - a * 10))
        el.style.pointerEvents = op < 0.3 ? 'none' : ''
        const n = nat.current[i]
        if (n) {
          const side = Math.min(el.offsetWidth * 0.6, 400) // 옆 카드(아크릴 판) 높이
          const h = Math.round(n + (side - n) * m)
          if (h !== part.h) {
            part.h = h
            part.panel.style.height = `${h}px`
          }
        }
        part.board.style.opacity = String(1 - m)
        part.plate.style.opacity = String(m)
        part.body.style.opacity = String(clamp(1 - m * 1.8))
        part.mini.style.opacity = String(clamp((m - 0.45) * 2.2))
        // 뒤 도면: 카드보다 1/3 느리게 밀리고, 가운데에서 벗어나면 사라진다
        const bd = backs.current[i]
        if (bd) {
          const bo = clamp(1 - a * 1.25) * (narrow ? 0.7 : 1)
          bd.style.transform = `translate(calc(-50% + ${o * (narrow ? 40 : 130)}px), -50%) scale(${fit.current[i] || 1})`
          bd.style.opacity = String(bo)
          bd.style.visibility = bo < 0.01 ? 'hidden' : 'visible'
        }
      }
    }

    const measure = () => {
      // 룰렛이 보이는 높이(--show)는 CSS가 정하므로 .stage 위치에서 거꾸로 읽는다: top = (28 + vh - show - 90) / 2
      const stage = root.current?.querySelector<HTMLElement>('.stage')
      const show = stage ? window.innerHeight - 62 - stage.offsetTop * 2 : window.innerHeight * 0.22
      const low = window.innerHeight < 760
      gap = (root.current && parseFloat(getComputedStyle(root.current).getPropertyValue('--step'))) || 78
      const room = window.innerHeight - show - 28 - (low ? 80 : 100)
      for (let i = 0; i < TOTAL; i++) {
        const el = cards.current[i]
        const inner = el?.querySelector<HTMLElement>('.panel__in')
        if (!el || !inner) continue
        nat.current[i] = inner.offsetHeight
        const f = Math.min(1, room / inner.offsetHeight, (window.innerWidth - 24) / el.offsetWidth)
        fit.current[i] = Math.max(0.55, f)
      }
      draw(lastP)
    }

    apply.current = draw
    measure()
    const ro = new ResizeObserver(measure)
    cards.current.forEach((el) => el?.querySelector('.panel__in') && ro.observe(el.querySelector('.panel__in')!))
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
      apply.current = () => {}
    }
  }, [])

  return (
    <div className="lobby" ref={root}>
      <div className="studio" aria-hidden="true">
        <div className="studio__floor" />
        <div className="studio__light" />
      </div>
      <div className="grain" aria-hidden="true" />


      <div className="backdrops" aria-hidden="true">
        {ITEMS.map((item, i) => {
          const Draw = BACKDROPS[item.id]
          return (
            <div
              key={item.id}
              className="bd"
              ref={(el) => {
                backs.current[i] = el
              }}
            >
              {Draw ? <Draw /> : null}
            </div>
          )
        })}
      </div>

      <main className="stage" aria-roledescription="carousel" aria-label="프로젝트 메뉴">
        {ITEMS.map((item, i) => {
          const center = i === active
          return (
            <section
              key={item.id}
              ref={(el) => {
                cards.current[i] = el
              }}
              className={`citem ${center ? 'is-center' : 'is-side'}`}
              style={REDUCED ? { transition: 'opacity 0.2s' } : undefined}
              aria-hidden={!center}
              aria-label={item.label}
              onClick={center ? undefined : () => go(i)}
              onPointerEnter={center ? () => (hovering.current = true) : undefined}
              onPointerLeave={center ? () => (hovering.current = false) : undefined}
            >
              <div className={`panel ${item.kind === 'about' ? 'panel--about' : ''}`}>
                <div className="panel__board" />
                <div className="panel__plate" />
                <div className="panel__clip">
                  <div className="panel__in">
                    <CardBody item={item} active={center} />
                  </div>
                </div>
                <div className="mini">
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                </div>
              </div>
            </section>
          )
        })}
      </main>

      <div className="roulette" aria-hidden="true">
        <div className="roulette__shadow" />
        <div className="roulette__wheel" ref={wheel}>
          <div className="roulette__wood" />
          {Array.from({ length: TOTAL * 2 }, (_, n) => (
            <span key={n} className="pin" style={{ transform: `rotate(${n * PIN}deg) translateY(calc(var(--R) * -0.4925))` }} />
          ))}
        </div>
        <div className="arrow" ref={arrow}>
          <svg viewBox="0 0 100 300">
            <path d="M 50 200 L 15 30 L 85 30 Z" fill="#ff5252" />
          </svg>
        </div>
      </div>

      <button type="button" className="homage" onClick={() => go(DOCQ_I)}>
        <span className="homage__k">HOMAGE</span>
        <span className="homage__t">이 첫 화면은 DocQ 메인 화면의 룰렛 메뉴 구조를 가져와 다시 만들었습니다</span>
        <span className="homage__go">DocQ 보기 →</span>
        <span className="homage__s">DocQ 메인 화면 오마주 →</span>
      </button>

      <nav className="dots" aria-label="메뉴 바로가기">
        <p className="hint">
          <Icon name="swipe" />
          휠 · 드래그 · ← → 로 돌려보세요
        </p>
        <div className="dots__bar">
          {ITEMS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`dot ${i === active ? 'is-active' : ''}`}
              aria-label={item.label}
              aria-current={i === active}
              onClick={() => go(i)}
            >
              <Icon name={item.icon} />
              <span className="tip">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

export { openFolio }
