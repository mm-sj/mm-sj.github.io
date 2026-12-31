import { PROFILE, PROJECTS, type Project } from '../content'

/** 룰렛 메뉴 한 칸. DocQ 메인 화면의 menuItems 구조를 그대로 가져왔다 (색 + 진한 색 + 아이콘) */
export type LobbyItem =
  | { kind: 'about'; id: string; label: string; icon: string; color: string; dark: string }
  | { kind: 'fridge'; id: string; label: string; icon: string; color: string; dark: string }
  | { kind: 'project'; id: string; label: string; icon: string; color: string; dark: string; project: Project }

const P = Object.fromEntries(PROJECTS.map((p) => [p.id, p]))

export const ITEMS: LobbyItem[] = [
  { kind: 'about', id: 'about', label: '소개', icon: 'face', color: '#8fa3b8', dark: '#5f7387' },
  { kind: 'project', id: 'jabis', label: 'Jabis', icon: 'precision_manufacturing', color: '#66748a', dark: '#434f62', project: P.jabis },
  { kind: 'project', id: 'docq', label: 'DocQ', icon: 'casino', color: '#9bae7c', dark: '#6b7d4f', project: P.docq },
  { kind: 'project', id: 'wyd', label: 'Would You Draw', icon: 'auto_awesome', color: '#7d78a6', dark: '#55507d', project: P.wyd },
  { kind: 'fridge', id: 'fridge', label: '데이터 냉장고', icon: 'kitchen', color: '#73a59c', dark: '#4b7a71' },
]

export const ABOUT = {
  name: '오창민',
  role: PROFILE.role,
  lede: '실시간 데이터와 3D를 웹 화면으로 만드는 개발자입니다.',
  lines: ['건축을 전공했고, SSAFY(삼성청년SW·AI아카데미)에서 Vue와 React로 서비스 세 개를 만들어 세 번 모두 수상했습니다. SSAFY 마지막 프로젝트에서는 팀의 유일한 프론트엔드로 로봇 상태를 실시간으로 보여주는 3D 대시보드를 맡았습니다.'],
  chips: ['계명대 건축학', 'SSAFY 14기', 'LG전자 K-뉴딜 AX 트랙'],
}

export const FRIDGE = {
  title: '데이터 냉장고',
  tag: '2026.10 – 11',
  line: '저장한 이유가 다시 필요해질 때 AI가 자료를 꺼내주는 사내 지식 서비스. 3D 웹 화면과 문서 변환 서버를 맡았습니다.',
  fact: '손으로 20분 걸리던 자료 정리를 자동화로 43초에',
  role: '웹 화면 · 자료 입고 워크플로우',
  flow: ['이유와 함께 저장', 'AI 정리', '사람이 확정', '필요할 때 꺼내줌'],
  video: 'https://www.youtube.com/watch?v=HB-bQzTXlkQ',
}
