const FENCED_BLOCK = /(^```[^\n]*\n[\s\S]*?^```[ \t]*$)/m;

// 코드 블록 안의 주석(#)이나 YAML 구분선(---)을 본문 문법으로 오해하지 않도록
// 코드 블록 밖의 텍스트에만 변환을 적용합니다.
export function mapOutsideFences(markdown, transform) {
  return String(markdown || "")
    .split(FENCED_BLOCK)
    .map((part, index) => (index % 2 ? part : transform(part)))
    .join("");
}

export function stripFences(markdown) {
  return String(markdown || "")
    .split(FENCED_BLOCK)
    .map((part, index) => (index % 2 ? "" : part))
    .join("");
}
