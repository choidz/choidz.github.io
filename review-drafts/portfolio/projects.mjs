import captures from "./captures.mjs";

export const contact = "choidev98@gmail.com";
export const github = "https://github.com/choidz";
export const linkedin = "https://www.linkedin.com/in/choioki/";
const blog = import.meta.env.DEV ? "/blog/" : "https://choidz.github.io/blog/";
export const posts = [
  ["Windows", "Sortly로 다운로드 폴더 자동 정리하기", "sortly-다운로드-폴더-자동-정리-프로그램-완벽-가이드"],
  ["Flutter", "Flutter에서 MissingPluginException 오류 해결하기", "flutter에서-missingpluginexception-오류-해결하기"],
  ["Supabase", "Supabase에서 Row Level Security 정책 오류 해결하기", "supabase에서-row-level-security-정책-오류-해결하기"],
].map(([tag,title,slug]) => ({tag,title,url:blog+slug+"/"}));

export const experience = [
  ["업무 시스템", "Java로 업무 로직과 배치 처리를 구현하고, MSSQL과 MySQL에서 데이터 구조를 설계했습니다. ExtJS와 React로 조회·처리 화면을 만들었습니다."],
  ["웹과 모바일", "노플에서는 React 웹과 Flutter 앱을 같은 상담 데이터에 연결했습니다. 알람고에서는 Kotlin으로 Android 기기 재시작 후 알람을 복원했습니다."],
  ["앱 출시", "Clarity Deck을 시작으로 Sortly까지 두 개의 Windows 앱을 Microsoft Store에 출시했습니다. Android용 알람고는 Google Play에 출시했습니다."],
];

const labels = {nopl:"의뢰인 웹", user:"의뢰인 앱", partner:"파트너 앱"};
const photos = (...keys) => keys.flatMap(key => captures[key].map(([file, title]) => ({
  file, title, group: labels[key], phone: ["user","partner","alarm","doto"].includes(key)
})));
export const image = file => (import.meta.env.DEV ? "/review-drafts/portfolio/images/" : "images/") + file;
export const detailUrl = slug => import.meta.env.DEV ? "/portfolio/"+slug+"/" : "#case-"+slug;
export const overview = import.meta.env.DEV ? "/portfolio/" : "";

export const featured = [
  {
    slug:"nopl", name:"NOPL", kind:"노무 상담 플랫폼", platform:"WEB + MOBILE",
    headline:"웹 3개와 앱 2개를 하나의 상담 기록으로",
    summary:"의뢰인·노무사·운영자 웹과 두 Flutter 앱을 Supabase에 연결했습니다. GitHub Actions로 웹 빌드와 테스트를 자동화하고, Vercel에서 세 웹 앱을 각각 배포합니다.",
    tech:["React","TypeScript","Flutter","Supabase","Vercel"],
    photos:photos("nopl","user","partner"),
    links:[["노플 웹","https://nopl.kr/"],["파트너 웹","https://partner.nopl.kr/"],["의뢰인 앱","https://play.google.com/store/apps/details?id=kr.nopl.nopl_user&hl=ko&gl=KR"]],
    question:"역할마다 필요한 화면이 다른데, 어디까지 공유할까?",
    problem:"의뢰인은 어떤 자료를 준비해야 할지 알고 싶고, 노무사는 답변을 기다리는 상담을 먼저 찾아야 합니다. 운영자가 쓰는 승인 메뉴까지 같은 화면에 담으면 각자 자주 쓰는 기능을 찾기 어려워집니다.",
    steps:[["의뢰인","상담 분야 선택 · 자료 첨부"],["공통 데이터","Supabase 상담 기록"],["노무사","요청 수락 · 채팅 상담"]],
    decisions:[
      ["세 웹 앱이 공유할 코드의 경계","의뢰인·노무사·운영자 웹을 Turborepo 안에서 각각의 앱으로 구성했습니다. 역할에 따라 달라지는 메뉴와 화면은 앱에 두고, 공통 UI·데이터 타입·Supabase 클라이언트는 패키지로 분리했습니다. 두 Flutter 앱도 같은 백엔드에서 상담 기록을 읽습니다."],
      ["작성 중에도 확인할 수 있는 준비 자료","임금 상담이라면 근로계약서, 급여명세서, 이체 내역이 필요할 수 있습니다. 의뢰인 앱에서 상담 분야에 맞는 자료 목록을 질문 작성 화면에서 바로 열 수 있게 했습니다."],
      ["‘진행 중’과 ‘읽지 않음’을 따로 관리","진행 중인 상담에도 새 메시지가 올 수 있습니다. 파트너 앱에서는 상담 단계와 읽음 여부를 별도로 구분해 새 답변이 필요한 건을 찾을 수 있게 했습니다. 상세 화면을 열면 관련 알림도 읽음 처리합니다."]
    ]
  },
  {
    slug:"sortly", name:"Sortly", kind:"파일 정리 자동화", platform:"WINDOWS",
    headline:"파일 이름이 달라도 같은 파일인지 확인하는 법",
    summary:"다운로드 폴더를 규칙에 따라 정리하는 Windows 앱입니다. 크기와 해시로 중복 후보를 좁히고 실제 내용까지 비교합니다. 잘못 옮긴 파일은 작업 단위로 되돌릴 수 있습니다.",
    tech:["Electron","React","Node.js"], release:"Microsoft Store 출시",
    photos:photos("sortly"), links:[["Microsoft Store","https://apps.microsoft.com/detail/9nvc2q1z7361"],["제품 소개","https://choidz.github.io/apps/sortly/"],["개발 기록",posts[0].url]],
    question:"비교하는 사이에 파일이 바뀐다면?",
    problem:"다운로드 폴더에는 이름만 다른 복사본과 이름은 비슷하지만 내용이 다른 파일이 섞여 있습니다. 자동 정리 중에도 다른 프로그램이 파일을 수정하거나 옮길 수 있어, 비교를 시작할 때와 끝냈을 때의 상태가 중요합니다.",
    steps:[["크기 비교","크기가 같은 후보만 선택"],["SHA-256","해시가 다른 파일 제외"],["내용 비교","바이트와 파일 상태 확인"]],
    decisions:[
      ["모든 파일을 처음부터 읽지 않기","파일 크기가 다르면 내용이 같을 수 없습니다. 크기가 같은 후보가 있을 때만 원본의 SHA-256 해시를 계산하고, 후보들의 해시와 차례로 비교합니다."],
      ["비교가 끝난 시점에 한 번 더 확인","해시가 일치한 두 파일을 일정 크기씩 읽어 바이트를 비교합니다. 비교 전후의 파일 상태가 달라졌다면 같은 파일로 확정하지 않습니다. 후보가 사라진 경우에는 다음 후보를 검사합니다."],
      ["사용자가 정리 결과를 바꿀 수 있도록","중복 파일 목록에서 보존할 파일을 직접 선택할 수 있습니다. 규칙에 따라 파일을 이동한 뒤에도 한 번의 정리 작업을 단위로 이전 위치로 되돌릴 수 있게 했습니다."]
    ]
  },
  {
    slug:"routu", name:"ROUTU", kind:"알람고 · 스마트 기상 알람", platform:"ANDROID",
    headline:"날씨와 교통을 반영하되, 예약한 알람은 지키기",
    summary:"출발지의 강수 예보와 자동차 경로의 지연 시간을 확인해 필요한 날에만 알람을 앞당깁니다. 외부 조회가 실패하면 마지막으로 예약한 알람을 유지합니다.",
    tech:["Flutter","Kotlin","Firestore","카카오모빌리티"], release:"Google Play 출시",
    photos:photos("alarm"), links:[["Google Play","https://play.google.com/store/apps/details?id=com.choidz.go_on_time"]],
    question:"언제 알람을 앞당기고, 언제 그대로 둘까?",
    problem:"눈이 오거나 출근길이 막히는 날에는 준비 시간을 더 확보해야 합니다. 반면 예보 시각이 맞지 않거나 길찾기 요청이 실패한 날에도 알람은 제시간에 울려야 합니다.",
    steps:[["오전 7시 30분","원래 기상 시각"],["25분 조정","눈 15분 + 차량 지연 10분"],["오전 7시 5분","조정한 알람 예시"]],
    decisions:[
      ["출발 시점에 쓸 수 있는 예보만 선택","기상청 초단기예보에서 원래 알람 시각과 가장 가까운 예보를 찾습니다. 90분 넘게 차이가 나면 날씨를 반영하지 않습니다. 차량 이동을 선택한 경우에만 카카오모빌리티의 자동차 경로로 교통 지연을 확인합니다."],
      ["사용자가 설정한 시간을 기준으로 조정","비가 오면 5분, 눈이 오면 15분을 앞당깁니다. 차량 지연은 5분 이상일 때 반영합니다. 두 값을 합쳐도 조정 폭은 최대 45분으로 제한하고, 이미 지난 시각으로는 변경하지 않습니다."],
      ["네트워크 장애와 재부팅에 대비","예보나 교통 정보를 가져오지 못해도 기존 예약을 취소하지 않습니다. Android에서는 Kotlin으로 부팅 이벤트를 받아 반복 알람을 복원하고, 조정 이력은 Firestore에 동기화합니다."]
    ]
  }
];
export const other = [
  {
    slug:"doto", name:"DOTO", kind:"사진과 일정을 모으는 캘린더", platform:"ANDROID", release:"Google Play 출시",
    summary:"‘모레 오후 세 시 반 치과’에서 날짜와 시간, 제목을 나눠 보여줍니다. 한글 시간과 상대 날짜를 해석하는 코드를 화면에서 분리하고, 자정과 월말을 넘기는 경우를 테스트했습니다.",
    photos:photos("doto"),tech:["Flutter","Dart","Kotlin","Firestore"],
    links:[["Google Play","https://play.google.com/store/apps/details?id=com.choidz.doto&hl=ko&gl=KR"]],
    question:"다른 기기에서 같은 일정을 수정했다면?",
    problem:"인터넷이 끊긴 동안 휴대폰에서 약속 시간을 바꾸고, 다른 기기에서 같은 약속의 장소를 고칠 수 있습니다. 다시 연결됐을 때 마지막으로 도착한 값만 남기면 한쪽의 수정이 사라집니다.",
    steps:[["기기에서 편집","연결 없이 변경 저장"],["다시 연결","서버 기록과 비교"],["충돌 확인","두 버전 모두 보존"]],
    decisions:[
      ["무엇이 바뀌었는지 구분하기","일정마다 마지막으로 동기화한 시각과 기기에서 수정한 시각을 구분합니다. 서버에서 같은 내용이 돌아왔다면 수정 시각만 달라도 같은 일정으로 처리합니다."],
      ["충돌이 반복돼도 복사본은 한 번만","양쪽에서 서로 다르게 편집한 경우에는 서버 기록과 기기에서 수정한 사본을 함께 남깁니다. 원본 ID와 수정 시각으로 사본의 ID를 만들기 때문에 같은 변경을 재시도해도 사본이 계속 늘어나지 않습니다."]
    ]
  },
  {
    slug:"clarity", name:"Clarity Deck", kind:"개발 프로젝트 런처", platform:"WINDOWS", release:"유지보수 중단",
    summary:"프로젝트를 고르면 편집기와 터미널을 열고 자주 쓰는 스크립트를 실행할 수 있습니다. 처음으로 Microsoft Store에 출시한 앱으로, 현재는 유지보수를 중단했습니다.",
    photos:photos("clarity"),tech:["Electron","React","TypeScript","SQLite"],
    links:[["개발 기록",blog+"clarity-deck-개발자를-위한-프로젝트-런처-완벽-가이드/"]],
    question:"프로젝트를 바꿀 때마다 폴더를 다시 찾아야 할까?",
    problem:"웹과 모바일 프로젝트를 오갈 때마다 경로를 찾고 편집기를 연 다음, 어떤 명령으로 개발 서버를 실행했는지 다시 확인했습니다. 이 세 가지 일을 한 화면에서 처리할 수 있게 만들었습니다.",
    steps:[["폴더 등록","프로젝트 정보 읽기"],["카드 선택","편집기와 스크립트 확인"],["도구 실행","해당 폴더에서 시작"]],
    decisions:[
      ["프로젝트 탐색과 도구 실행 분리","폴더를 읽어 프로젝트 이름과 기술 정보를 찾는 코드, Git 정보를 읽는 코드, 편집기를 여는 코드를 모듈로 나눴습니다. 같은 카드에서 VS Code와 Android Studio 중 필요한 도구를 고를 수 있습니다."],
      ["다시 열었을 때 작업 목록 복원","프로젝트 경로와 태그, 스크립트 목록을 PC의 SQLite 데이터베이스에 저장했습니다. 앱을 다시 실행하면 저장된 목록을 불러오고, 선택한 프로젝트 경로를 터미널의 작업 폴더로 사용합니다."]
    ]
  }
];
export const projects = [...featured,...other];
