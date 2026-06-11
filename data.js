// 채용결과 통보예정일 공시제 — 시연용 표본 데이터셋
// 워크넷 채용정보 OpenAPI(3038225) 응답 구조를 따른 데모 표본입니다.
// 기업명·수치는 모두 가상이며 실제 기업·통계와 무관합니다.

const TODAY = new Date('2026-06-11T09:00:00+09:00'); // 데모 기준일 고정

// 구직자 '김지원'의 워크넷 지원 이력 (본인 지원이력 — 신고 자동대조의 근거)
const APPLICATIONS = [
  {
    id: 'AP-01',
    company: '한빛정밀(주)',
    title: '품질관리 사원 (QC)',
    region: '경기 평택',
    appliedDate: '2026-05-28',
    interviewDate: '2026-06-05',
    dueDate: '2026-06-10',
    notified: false,
    notifiedDate: null,
    reported: false,
  },
  {
    id: 'AP-02',
    company: '미래로지스틱스',
    title: '물류관리 주임',
    region: '경기 안성',
    appliedDate: '2026-05-30',
    interviewDate: '2026-06-08',
    dueDate: '2026-06-15',
    notified: false,
    notifiedDate: null,
    reported: false,
  },
  {
    id: 'AP-03',
    company: '(주)그린푸드시스템',
    title: '구매 담당자',
    region: '서울 강서',
    appliedDate: '2026-05-21',
    interviewDate: '2026-05-29',
    dueDate: '2026-06-04',
    notified: true,
    notifiedDate: '2026-06-03',
    reported: false,
  },
  {
    id: 'AP-04',
    company: '대성테크윈',
    title: '생산기술 엔지니어',
    region: '충남 아산',
    appliedDate: '2026-05-15',
    interviewDate: '2026-05-23',
    dueDate: '2026-05-29',
    notified: true,
    notifiedDate: '2026-06-02',
    reported: false,
  },
  {
    id: 'AP-05',
    company: '청람소프트',
    title: '웹 운영기획자',
    region: '서울 구로',
    appliedDate: '2026-05-12',
    interviewDate: '2026-05-20',
    dueDate: '2026-05-27',
    notified: false,
    notifiedDate: null,
    reported: true,
    reportDate: '2026-06-02',
    reportStatus: '기업 소명 진행 중',
  },
  {
    id: 'AP-06',
    company: '(주)서경유통',
    title: '영업관리 사원',
    region: '경기 수원',
    appliedDate: '2026-06-07',
    interviewDate: null,
    dueDate: '2026-06-20',
    notified: false,
    notifiedDate: null,
    reported: false,
  },
];

// 기업별 통보 신뢰도 (일정 표본 이상 누적 시 '통계 형태로만' 공개 — 개별 신고는 비공개)
const COMPANIES = [
  { name: '(주)그린푸드시스템', postings: 14, dueWriteRate: 100, onTimeRate: 93, reports: 0, grade: 'A' },
  { name: '대성테크윈',        postings: 22, dueWriteRate: 95,  onTimeRate: 82, reports: 1, grade: 'B' },
  { name: '미래로지스틱스',    postings: 9,  dueWriteRate: 89,  onTimeRate: 78, reports: 1, grade: 'B' },
  { name: '한빛정밀(주)',      postings: 11, dueWriteRate: 82,  onTimeRate: 64, reports: 3, grade: 'C' },
  { name: '(주)서경유통',      postings: 17, dueWriteRate: 94,  onTimeRate: 88, reports: 0, grade: 'A' },
  { name: '청람소프트',        postings: 8,  dueWriteRate: 75,  onTimeRate: 50, reports: 4, grade: 'D' },
  { name: '동주산업',          postings: 13, dueWriteRate: 92,  onTimeRate: 85, reports: 0, grade: 'A' },
  { name: '코스모플랜트',      postings: 19, dueWriteRate: 84,  onTimeRate: 71, reports: 2, grade: 'C' },
];

// 제도 전체 KPI (시범 운영 가정 표본)
const SYSTEM_KPI = {
  dueWriteRate: 87,      // KPI 1: 통보예정일 기재율
  onTimeRate: 76,        // KPI 2: 예정일 내 통보율
  reportResolveRate: 91, // KPI 3: 미통보 신고 처리율
  avgGradeDist: { A: 3, B: 2, C: 2, D: 1 }, // KPI 4: 신뢰도 분포
};
