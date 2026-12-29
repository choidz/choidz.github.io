# ‘vite’ is not recognized 오류 해결: Vite 실행 파일을 찾을 수 없을 때

Windows에서 Vite 개발 서버를 실행하려고 `vite`를 입력했는데 “‘vite’은(는) 내부 또는 외부 명령, 실행할 수 있는 프로그램 또는 배치 파일이 아닙니다”라는 메시지가 나올 수 있습니다. 영어 환경에서는 `vite is not recognized as an internal or external command`로 표시되기도 합니다.

![vite is not recognized 해결 기술 다이어그램](/images/posts/vite-is-not-recognized-오류-해결-vite-실행-파일을-찾을-수-없을-때-00-generated.svg)

이 오류는 대체로 현재 터미널이 `vite` 실행 파일을 찾지 못했다는 뜻입니다. Vite 자체의 코드 오류나 애플리케이션 컴파일 실패와는 구분해서 살펴봐야 합니다. 우선 프로젝트 폴더와 의존성 설치 여부를 확인한 뒤, 프로젝트에 정의된 실행 스크립트를 사용해 보세요.

## 증상과 오류 메시지

오류가 발생하는 위치에 따라 해결 방법이 달라집니다. 터미널에 직접 `vite`를 입력할 때만 실패하는지, `npm run dev`를 실행해도 실패하는지 먼저 구분하면 불필요한 재설치를 줄일 수 있습니다.

```text
'vite' is not recognized as an internal or external command,
operable program or batch file.
```

프로젝트 루트에서 `npm run dev`를 실행했을 때 개발 서버가 시작된다면, Vite는 설치되어 있지만 터미널에서 직접 호출하는 방식만 맞지 않았을 가능성이 큽니다. 반대로 `npm run dev`에서도 실행 파일을 찾지 못한다면, 의존성 설치 누락이나 `package.json`의 스크립트 설정을 확인해야 합니다.

## 원인

Vite는 프로젝트에 설치해 사용하는 경우가 일반적이며, npm은 로컬 패키지의 실행 파일을 프로젝트의 `node_modules/.bin`에 둡니다. npm 스크립트는 이 실행 파일을 사용할 수 있으므로, 일반 터미널에서 `vite`를 직접 입력할 때와 `npm run dev`를 실행할 때 결과가 달라질 수 있습니다. 이 동작은 [npm 폴더 문서](https://docs.npmjs.com/cli/configuring-npm/folders/)와 [Vite 시작하기](https://vite.dev/guide/)에서 확인할 수 있습니다.

또 다른 흔한 원인은 프로젝트가 아닌 다른 디렉터리에서 명령을 실행하는 것입니다. `package.json`이 있는 폴더를 기준으로 명령을 실행해야 하며, 저장소를 새로 내려받았거나 `node_modules`를 지운 뒤라면 패키지 설치가 아직 안 된 상태일 수도 있습니다. npm의 `install`은 프로젝트에 필요한 패키지를 설치합니다([npm install 문서](https://docs.npmjs.com/cli/install/)).

`package.json`에 `dev` 스크립트가 없거나, 스크립트가 `vite`가 아닌 다른 명령을 가리키는 경우도 확인 대상입니다. Vite 공식 문서는 설치된 프로젝트에서 npm 스크립트나 `npx vite`로 CLI를 실행하는 방법을 안내합니다. 따라서 명령 이름을 임의로 바꾸기보다, 현재 프로젝트의 `scripts` 설정과 패키지 매니저를 먼저 확인하는 편이 좋습니다.

## 확인 명령어

먼저 현재 디렉터리와 Node.js/npm 설치 상태를 확인합니다. 아래 예시는 Windows 명령 프롬프트와 PowerShell에서 사용할 수 있는 명령이며, `dir` 결과에 `package.json`이 보이는지 살펴보세요.

```bash
cd
node --version
npm --version
dir
```

프로젝트 루트에 들어왔다면 `package.json`의 스크립트와 Vite 의존성을 확인합니다. `npm run`은 실행 가능한 스크립트 목록을 보여주므로 `dev`가 있는지 확인할 수 있고, 아래 명령으로 Vite가 로컬 의존성에 등록되어 있는지도 살펴볼 수 있습니다.

```bash
npm run
npm ls vite
```

`npm ls vite`의 출력이 비어 있거나 패키지를 찾을 수 없다는 결과라면, Vite가 프로젝트에 설치되지 않았을 가능성이 있습니다. 다만 명령을 실행한 위치가 모노레포의 하위 패키지인지, 실제 `package.json`이 상위 폴더에 있는지도 함께 확인해야 합니다.

## 해결 절차

### 1. 프로젝트 루트로 이동하기

탐색기나 터미널에서 프로젝트 폴더를 찾은 다음, 그 안에서 `package.json`이 보이는지 확인합니다. 폴더 안에 여러 앱이 있는 저장소라면 Vite를 사용하는 앱의 폴더로 이동해야 하며, 저장소 최상위 폴더가 항상 올바른 실행 위치인 것은 아닙니다.

```bash
cd C:\path\to\your-project
 dir
```

위 경로는 실제 프로젝트 위치로 바꿔 입력하세요. `package.json`이 보이지 않으면 한 단계씩 하위 폴더를 확인하거나, 프로젝트를 만든 위치를 다시 확인합니다.

### 2. 프로젝트 의존성 설치하기

프로젝트 루트에 `package.json`이 있고 의존성을 설치하지 않았다면, 저장소에서 사용하는 패키지 매니저에 맞춰 설치합니다. npm 프로젝트라면 다음 명령을 실행한 뒤 설치가 끝날 때까지 기다리세요.

```bash
npm install
```

저장소에 `package-lock.json`이 함께 있다면 이를 유지하고, 설치 중 표시되는 오류를 확인합니다. Yarn이나 pnpm 등 다른 패키지 매니저를 사용하는 프로젝트에서 npm과 다른 도구를 섞어 실행하면 잠금 파일이나 설치 상태가 달라질 수 있으므로, 저장소 안내에 명시된 도구를 우선 사용하세요.

### 3. 프로젝트 스크립트로 개발 서버 실행하기

Vite 프로젝트라면 보통 `package.json`의 `scripts`에 `dev` 명령이 정의되어 있습니다. 우선 프로젝트가 제공하는 스크립트를 이용해 개발 서버를 시작해 보세요. npm은 `npm run <명령>` 형식으로 `package.json`의 스크립트를 실행합니다([npm run 문서](https://docs.npmjs.com/cli/v12/commands/npm-run/)).

```bash
npm run dev
```

기본 템플릿은 `dev` 스크립트에서 Vite를 실행하도록 구성할 수 있습니다. 다만 프로젝트마다 스크립트 이름이나 설정이 다를 수 있으니, 실제 `package.json`을 기준으로 판단하세요. [Vite CLI 문서](https://vite.dev/guide/)에는 Vite를 npm 스크립트나 `npx vite`로 실행하는 방식이 나와 있습니다.

```json
{
  "scripts": {
    "dev": "vite"
  }
}
```

### 4. Vite가 프로젝트에 없으면 설치하기

`npm ls vite`에서 Vite가 설치되지 않은 것이 확인됐고, 해당 프로젝트가 Vite를 사용하도록 구성된 경우 프로젝트 루트에서 개발 의존성으로 설치할 수 있습니다. 설치 후에는 `npm run dev`를 다시 실행합니다.

```bash
npm install -D vite
npm run dev
```

기존 프로젝트의 설정과 의존성을 살피지 않고 이 명령을 무조건 실행하는 것은 피하세요. Vite가 아닌 도구를 사용하는 프로젝트일 수도 있고, 모노레포에서는 특정 하위 패키지에만 Vite가 설치되어 있을 수 있습니다. 새 Vite 프로젝트를 시작하려는 상황이라면 공식 시작 가이드의 생성 절차를 따라 프로젝트를 만든 뒤 해당 폴더에서 실행합니다.

### 5. 직접 CLI를 실행해야 한다면

프로젝트 루트에서 Vite CLI를 한 번 실행해 보려면 아래처럼 `npx`를 사용할 수 있습니다. Vite 공식 가이드는 설치된 프로젝트에서 `npx vite`로 실행할 수 있다고 설명하며, npm이 로컬 실행 파일을 찾도록 하는 방법입니다.

```bash
npx vite
```

일상적인 개발에서는 프로젝트에 정의된 `npm run dev`를 사용하는 편이 명확합니다. 다른 실행 옵션이 필요할 때는 프로젝트에서 Vite CLI 도움말을 확인할 수 있습니다.

```bash
npx vite --help
```

## 흔한 실수

첫 번째 실수는 전역 설치만으로 해결하려는 것입니다. Vite는 프로젝트 로컬 개발 의존성으로 관리할 수 있고, npm 스크립트나 `npx`를 통해 그 실행 파일을 사용할 수 있습니다. 팀원마다 전역 패키지 상태가 달라지지 않도록 프로젝트가 요구하는 의존성을 프로젝트 안에서 관리하는 방향부터 검토하세요.

두 번째 실수는 `node_modules`를 지우고 다시 설치한 뒤에도 다른 폴더에서 명령을 실행하는 것입니다. 설치가 성공했더라도 현재 작업 디렉터리가 프로젝트 루트와 다르면 해당 프로젝트의 실행 파일이나 스크립트를 찾지 못할 수 있습니다. 명령을 반복하기 전에 `dir`로 `package.json`이 있는 위치를 확인하세요.

세 번째 실수는 `vite` 명령이 실패했다는 이유만으로 Vite 버전을 올리거나 설정 파일을 수정하는 것입니다. 이 메시지는 먼저 실행 파일을 찾는 단계의 문제인지 살펴봐야 하며, 앱 코드나 Vite 설정 오류는 실행이 시작된 뒤에 나타나는 별도의 문제일 수 있습니다. 오류 로그가 `npm install` 단계에서 발생했다면 그 로그를, `npm run dev` 단계에서 발생했다면 해당 출력 전체를 기준으로 다음 조치를 정하세요.

네 번째 실수는 패키지 매니저를 바꾸면서 기존 잠금 파일을 정리하는 것입니다. 오류 해결만을 위해 `package-lock.json`이나 다른 패키지 매니저의 잠금 파일을 무심코 삭제하면 의존성 버전이 달라질 수 있습니다. 우선 저장소가 사용 중인 매니저와 잠금 파일을 확인하고, 필요한 경우에만 프로젝트 규칙에 따라 변경하세요.

## 재발 방지

프로젝트를 처음 받은 뒤에는 저장소에 안내된 패키지 매니저로 의존성을 설치하고, 개발 서버는 문서화된 스크립트로 실행하는 습관을 들이세요. 팀에서 `npm run dev`처럼 공통된 실행 방법을 공유하면 개인 컴퓨터의 전역 패키지 설치 여부에 덜 의존하게 됩니다. npm 스크립트에 로컬 패키지 실행 파일을 연결하는 방식은 [npm run 문서](https://docs.npmjs.com/cli/v12/commands/npm-run/)에서 확인할 수 있습니다.

또한 프로젝트를 새로 만들거나 Vite를 수동으로 추가할 때는 공식 문서의 설치 절차와 현재 프로젝트의 구성 방식을 함께 확인하세요. Vite의 요구 Node.js 버전은 바뀔 수 있으므로, 설치 오류가 나거나 패키지 매니저가 호환성 경고를 표시하면 [Vite 시작하기](https://vite.dev/guide/)의 최신 안내를 확인합니다. 이번 오류의 점검 순서는 간단히 정리하면 **프로젝트 위치 확인 → 의존성 설치 확인 → `package.json` 스크립트 확인 → Vite 설치 여부 확인**입니다.

## 참고한 자료

- [시작하기 | Vite](https://vite.dev/guide/)
- [Folders | npm Docs](https://docs.npmjs.com/cli/configuring-npm/folders/)
- [npm-install | npm Docs](https://docs.npmjs.com/cli/install/)
- [npm-run | npm Docs](https://docs.npmjs.com/cli/v12/commands/npm-run/)
