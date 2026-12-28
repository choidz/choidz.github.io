// 오류 해결 글이 아니라 도구 활용법 글로 쓰는 분야입니다.
export const GUIDE_CATEGORIES = new Set(["#Claude활용", "#GPT활용", "#Orca활용", "#AI에이전트"]);

export function isGuidePost(tags = []) {
  return tags.some((tag) => GUIDE_CATEGORIES.has(`#${String(tag).replace(/^#/, "")}`));
}

export function hasGuideStructure(plainText) {
  return /준비|시작하기 전|요금제|설치|필요한 것/.test(plainText)
    && /단계|순서|먼저|설정|실행|입력/.test(plainText)
    && /주의|한계|제한|권한|개인정보|비용/.test(plainText);
}
