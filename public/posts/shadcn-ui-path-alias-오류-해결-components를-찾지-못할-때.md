# shadcn/ui path alias 오류 해결: @/components를 찾지 못할 때

## shadcn/ui path alias 오류 해결: `@/components`를 찾지 못할 때

shadcn/ui 컴포넌트를 추가한 뒤 `@/components/ui/button` 같은 import에서 오류가 발생하면, 먼저 프로젝트의 실제 디렉터리 구조와 별칭 설정이 서로 같은 경로를 가리키는지 확인해야 합니다. 이 글에서는 `src` 폴더를 사용하는 TypeScript 프로젝트를 예로 들어, CLI 설정부터 생성된 import까지 점검하는 방법을 정리합니다. 프로젝트가 JavaScript라면 `tsconfig.json` 대신 `jsconfig.json`에 같은 방식으로 설정할 수 있습니다.

![shadcn ui path alias 오류 해결 기술 다이어그램](/images/posts/shadcn-ui-path-alias-오류-해결-components를-찾지-못할-때-00-generated.svg)

## 증상과 오류 메시지

대표적인 증상은 컴포넌트 파일이 존재하는데도 편집기나 빌드 도구가 `@/components/ui/button`을 찾지 못한다고 표시하는 경우입니다. 환경과 도구에 따라 오류 문구는 달라질 수 있으므로, 문구만으로 원인을 단정하지 말고 실제 import 경로와 파일 위치를 함께 확인하세요.

예를 들어 파일이 `src/components/ui/button.tsx`에 있는데 아래 import가 오류를 낼 수 있습니다. 이때는 `@` 별칭이 `src`를 가리키는지, 그리고 별칭을 해석하는 설정이 프로젝트 구성과 일치하는지 확인해야 합니다.

```text
Module not found: Can't resolve '@/components/ui/button'
Cannot find module '@/components/ui/button'
```

아래와 같이 CLI가 생성한 파일은 있는데 import에 적힌 별칭의 대상이 다른 경우도 있습니다. 파일을 임의로 옮기기 전에 `components.json`과 TypeScript 설정을 나란히 비교해 보세요.

```text
src/
  components/
    ui/
      button.tsx
```

## 원인: 별칭 설정이 서로 다릅니다

`@/` 같은 별칭은 파일 시스템에 실제로 존재하는 폴더 이름이 아니라, 프로젝트 설정에서 특정 경로에 연결한 import 표기입니다. shadcn/ui CLI는 `components.json`의 aliases를 사용해 생성 위치와 import를 정하므로, TypeScript 설정만 고치거나 CLI 설정만 바꾸면 두 설정이 어긋날 수 있습니다. [shadcn/ui components.json 문서](https://ui.shadcn.com/docs/components-json)는 CLI aliases가 컴포넌트 배치와 import 재작성에 쓰이며, `tsconfig.json` 또는 `jsconfig.json`의 `paths`와 연결할 수 있다고 설명합니다.

또 다른 원인은 실제 폴더 구조와 경로 매핑의 불일치입니다. 예를 들어 소스 파일을 `src/` 아래에 두면서 별칭은 프로젝트 루트의 `components/`를 가리키도록 만들면, 편집기와 CLI가 서로 다른 위치를 기준으로 파일을 찾을 수 있습니다.

TypeScript의 `paths`는 import 경로를 해석할 때 적용하는 매핑입니다. 하지만 이 설정만으로 실행 환경이나 번들러에 별칭이 자동 등록되는 것은 아니므로, 사용하는 프레임워크나 번들러의 설정도 함께 고려해야 합니다. [TypeScript paths 문서](https://www.typescriptlang.org/tsconfig/paths.html)는 `paths`가 모듈 경로를 다시 매핑하지만, 컴파일 결과의 import 경로 자체를 바꾸지는 않는다고 안내합니다.

## 확인 명령어와 점검 순서

먼저 프로젝트 루트에서 설정 파일과 컴포넌트 파일이 실제로 있는지 확인합니다. 아래 명령은 Bash 계열 셸의 예시이며, 운영체제나 셸에 따라 파일 목록을 확인하는 명령은 달라질 수 있습니다.

```bash
pwd
find . -maxdepth 4 -type f \( -name 'components.json' -o -name 'tsconfig.json' -o -name 'jsconfig.json' \)
find src -type f -path '*/components/ui/*' 2>/dev/null
```

그다음 `components.json`의 aliases와 TypeScript 설정의 `paths`를 확인합니다. `src/components`에 UI 파일을 두는 구성이라면 두 설정 모두 그 디렉터리를 기준으로 import가 만들어지고 해석되는지 비교하세요.

```bash
cat components.json
cat tsconfig.json
```

`src`를 사용하지 않는 프로젝트라면 아래 명령에서 `src`가 있는 경로를 그대로 전제하지 마세요. 실제 파일이 `components/ui/button.tsx`에 있다면, 설정과 import도 그 프로젝트 구조에 맞춰야 합니다.

```bash
find . -type f -path '*/components/ui/*'
```

## 해결 절차

`src` 폴더를 사용하는 일반적인 구성에서는 TypeScript의 `paths`와 shadcn/ui의 aliases가 같은 별칭을 가리키도록 맞춥니다. 아래 예시는 `@/*`를 `src/*`에 연결하고, CLI가 생성하는 UI 파일의 기준 경로를 `src/components`로 두는 형태입니다.

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/utils",
    "lib": "@/lib",
    "hooks": "@/hooks"
  }
}
```

위 JSON은 기존 설정 전체를 덮어쓰라는 뜻이 아닙니다. `tsconfig.json`에는 기존 `compilerOptions`와 다른 옵션이 있을 수 있고, `components.json`에도 프로젝트가 사용하는 스타일 및 CSS 경로 설정이 들어 있을 수 있으므로 필요한 항목만 병합하세요. shadcn/ui 문서도 별칭 설정 예시를 제공하며, `src`를 쓰는 경우 aliases가 `src` 디렉터리를 포함하도록 확인하라고 안내합니다. [shadcn/ui components.json 문서](https://ui.shadcn.com/docs/components-json)

`src`를 사용하지 않는 프로젝트는 실제 폴더에 맞춰 `paths` 대상을 조정해야 합니다. 예컨대 `components/ui/button.tsx`가 프로젝트 루트에 있다면, `@/*`가 `./*`를 가리키게 설정할 수 있습니다. 어떤 구성이 맞는지는 `components.json`의 alias 값과 실제 파일 위치가 결정합니다.

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

설정을 수정한 뒤에는 import가 가리키는 파일이 실제로 존재하는지 확인하고, 개발 서버를 다시 시작해 변경된 설정을 읽게 합니다. 그 후 컴포넌트가 설치되어 있다면 import 경로를 다시 확인하고, 프로젝트에서 사용하는 개발 또는 빌드 명령으로 검증하세요.

```bash
npm run dev
```

실제 `package.json`의 스크립트 이름이 다르다면 프로젝트에 정의된 명령을 사용하세요. TypeScript 설정을 바꿨는데 편집기에만 오류가 남는다면 TypeScript 언어 서비스나 편집기를 재시작한 뒤 다시 확인합니다.

## 흔한 실수

`paths`만 설정하고 `components.json`의 aliases를 그대로 두면, TypeScript가 이해하는 경로와 CLI가 생성하는 경로가 달라질 수 있습니다. 반대로 `components.json`만 수정하고 프로젝트의 경로 해석 설정은 건드리지 않으면, 새로 생성된 import를 편집기나 빌드 도구가 찾지 못할 수 있습니다.

또한 `src` 사용 여부를 확인하지 않고 예시 설정을 그대로 복사하는 실수도 흔합니다. 문서 예시의 경로를 복사하기 전에 파일이 실제로 `src/components` 아래에 있는지 확인하고, 프로젝트 루트에 컴포넌트를 두는 구조라면 경로 대상을 그에 맞게 바꾸세요.

마지막으로, 오류가 발생한 파일의 이름과 대소문자를 확인하세요. 개발 환경에서는 문제가 드러나지 않다가 다른 파일 시스템이나 배포 환경에서 경로의 대소문자 차이가 문제를 일으킬 수 있습니다. `button.tsx`가 있는지 확인한 뒤 import의 `Button`, `button`, 폴더명 표기를 실제 파일 경로와 대조하세요.

## 재발 방지

별칭을 추가하거나 소스 디렉터리를 변경할 때는 `components.json`, `tsconfig.json` 또는 `jsconfig.json`, 그리고 실제 파일 위치를 한 번에 검토하는 습관을 들이면 설정 불일치를 줄일 수 있습니다. 컴포넌트를 추가한 직후에는 생성된 파일 경로와 import 경로를 같이 확인하고, 변경 사항을 팀의 저장소에 함께 반영하세요.

프로젝트에서 `@/`가 무엇을 뜻하는지 팀 문서에 간단히 기록해 두는 것도 도움이 됩니다. 특히 `src/` 사용 여부나 UI 컴포넌트의 설치 위치가 달라졌다면, 새 프로젝트 설정을 복사하는 과정에서 이전 경로가 남지 않았는지 확인하세요.

TypeScript의 경로 매핑은 TypeScript가 import를 찾는 데 쓰이는 설정이지, 모든 실행 도구의 별칭 설정을 대신하지는 않습니다. 따라서 설정 변경 후에는 편집기의 진단만 확인하지 말고 프로젝트가 실제로 사용하는 개발 서버나 빌드 명령으로도 확인해야 합니다. [TypeScript paths 문서](https://www.typescriptlang.org/tsconfig/paths.html)와 [Next.js 절대 경로 및 모듈 별칭 문서](https://nextjs.org/docs/app/getting-started/installation#set-up-absolute-imports-and-module-path-aliases)를 참고해 각 도구의 경로 해석 설정을 함께 점검하세요.

## 참고한 자료

- [components.json - shadcn/ui](https://ui.shadcn.com/docs/components-json)
- [TypeScript: TSConfig Option: paths](https://www.typescriptlang.org/tsconfig/paths.html)
- [Installation - Next.js](https://nextjs.org/docs/app/getting-started/installation)
