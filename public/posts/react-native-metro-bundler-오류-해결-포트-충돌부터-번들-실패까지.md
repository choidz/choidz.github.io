# React Native Metro Bundler 오류 해결: 포트 충돌부터 번들 실패까지

Metro는 React Native 앱의 JavaScript 코드와 에셋을 묶어 개발 중인 앱에 전달하는 도구입니다. 오류가 나면 우선 서버 자체가 실행되지 않는지, 서버는 실행되지만 번들 생성에 실패하는지, 앱이 서버에 연결하지 못하는지 나눠서 살펴보는 편이 좋습니다. 같은 화면의 오류처럼 보여도 확인할 위치와 해결 방법은 다를 수 있습니다.

## 증상과 오류 메시지

자주 만나는 상황은 Metro를 실행했을 때 포트 사용 중이라는 오류가 나타나거나, 앱 화면에 번들을 불러오지 못했다는 메시지가 표시되는 경우입니다. 코드 변경 후 예전 내용이 계속 보이거나, 개발 서버는 켜져 있는데 특정 파일을 찾을 수 없다는 번들 오류가 나기도 합니다.

오류 문구만 보고 곧바로 캐시 삭제를 반복하지 마세요. 로그의 첫 번째 구체적인 오류와 그 직전 단계, 즉 서버 시작·파일 탐색·코드 변환·앱 연결 중 어느 지점에서 멈췄는지 확인해야 합니다. React Native 공식 [문제 해결 문서](https://reactnative.dev/docs/troubleshooting)는 기본 포트 8081이 이미 사용 중인 경우를 별도 항목으로 설명합니다.

```text
Error: Port 8081 already in use
Unable to load script. Make sure you're either running Metro
Unable to resolve module ... from ...
```

첫 번째 유형은 서버 포트 문제일 가능성이 높습니다. 앱에서 서버에 연결할 수 없다는 유형은 Metro가 꺼져 있거나 앱이 다른 포트를 바라보는 상황을 먼저 확인하고, 모듈을 찾지 못한다는 오류는 경로와 의존성, 대소문자까지 살펴보는 것이 좋습니다.

## 원인

Metro 오류를 모두 캐시 문제로 취급하면 실제 원인을 놓치기 쉽습니다. 포트 점유, `metro.config.js`에서 기본 설정을 빠뜨린 경우, 잘못된 파일 경로, 설치되지 않은 패키지, 서로 맞지 않는 프로젝트 의존성 등이 각각 다른 단계에서 실패를 일으킬 수 있습니다.

React Native의 [Metro 문서](https://reactnative.dev/docs/metro)는 설정을 `metro.config.js`에서 조정할 수 있다고 안내하며, 기본 설정을 이어받는 구성의 중요성을 보여 줍니다. 설정을 직접 수정했다면 플러그인이나 resolver 옵션을 무작정 추가하기보다 프로젝트 템플릿의 기본 구성을 기준으로 변경 내용을 하나씩 비교하세요.

```javascript
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

const config = {};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
```

위 코드는 React Native 프로젝트의 설정 형태를 점검할 때 참고할 수 있는 예시입니다. Expo 프로젝트라면 React Native용 설정을 그대로 복사하지 말고 Expo가 제공하는 기본 설정 체계와 해당 프로젝트의 템플릿을 기준으로 확인해야 합니다. React Native 문서도 Metro 설정에서 React Native 또는 Expo에 해당하는 기본 구성을 확장하도록 안내합니다.

## 확인 명령어

먼저 프로젝트 루트에서 개발 서버를 실행해 시작 로그를 확인합니다. 이때 명령어는 프로젝트의 패키지 스크립트와 사용 중인 도구에 맞춰 선택하세요. React Native를 프레임워크 없이 사용하는 시작 안내에서는 프로젝트 폴더에서 `npm start` 또는 `yarn start`로 Metro를 시작하는 방법을 제시합니다.

```bash
npm start
```

```bash
yarn start
```

8081 포트 충돌이 의심되면 운영체제에서 해당 포트를 누가 사용 중인지 확인합니다. macOS와 Linux에서는 공식 문제 해결 문서에 나온 `lsof` 명령으로 프로세스 정보를 볼 수 있습니다. PID를 확인하기 전부터 프로세스를 종료하지 말고, 해당 프로세스가 다른 개발 서버인지 먼저 확인하세요.

```bash
sudo lsof -i :8081
```

로그에 `Unable to resolve module`이 있다면 오류에 표시된 파일 경로와 import 대상이 실제로 존재하는지 확인합니다. 파일명 대소문자, 상대 경로의 기준 파일, 패키지 설치 여부를 차례로 대조하면 원인을 좁히기 쉽습니다. 다른 개발자가 재현할 수 있도록 오류 전체와 실행 명령, 직전에 바뀐 설정도 함께 기록해 두세요.

## 해결 절차

첫째, Metro가 이미 실행 중인지 확인하고 터미널 로그를 살핍니다. 둘째, 8081 포트를 점유한 프로세스가 확인되면 그 프로세스가 불필요한 이전 Metro 인스턴스인지 판단한 뒤에만 종료하거나, 다른 포트로 서버를 실행합니다. 포트 변경 방법과 앱 쪽 연결 설정도 React Native [문제 해결 문서](https://reactnative.dev/docs/troubleshooting)에 안내되어 있으므로 서버만 바꾸고 앱 설정은 그대로 두는 실수를 피해야 합니다.

![React Native Metro bundler 오류 해결 기술 다이어그램](/images/posts/react-native-metro-bundler-오류-해결-포트-충돌부터-번들-실패까지-00-generated.svg)

```bash
npm start -- --port=8088
```

셋째, 모듈 해석 오류라면 오류에 적힌 파일부터 확인하고, 누락된 패키지가 맞을 때만 프로젝트에서 사용하는 패키지 관리자로 의존성을 설치합니다. 넷째, 설정을 변경한 뒤 오류가 생겼다면 최근 수정분을 잠시 되돌려 기본 설정으로 서버가 시작되는지 확인합니다. 설정 변경 전후를 비교하면 문제를 일으킨 옵션을 찾는 데 도움이 됩니다.

Expo 프로젝트에서는 캐시 초기화가 필요하다고 판단했을 때 Expo 공식 [React Native 버전 불일치 해결 문서](https://docs.expo.dev/troubleshooting/react-native-version-mismatch/)의 안내를 따를 수 있습니다. 이 문서는 캐시 정리 절차를 제시하지만, 명령이 패키지 설치와 임시 파일 삭제 등을 포함할 수 있으므로 오류 원인을 확인한 뒤 프로젝트와 작업 환경에 맞게 실행해야 합니다.

```bash
npx expo start --clear
```

캐시를 비운 뒤에도 같은 오류가 반복되면 캐시만 원인이라고 단정하지 마세요. Metro 설정 파일, import 경로, 패키지 호환성처럼 캐시를 지워도 바뀌지 않는 문제를 다시 확인해야 합니다. 실제 번들 생성 중 실패하는 경우에는 오류가 난 파일과 코드 구문을 중심으로 조사하는 편이 효과적입니다.

## 흔한 실수

가장 흔한 실수는 8081 포트에 어떤 프로세스가 있는지 확인하지 않고 강제 종료하는 것입니다. 다른 프로젝트의 개발 서버를 끊을 수 있고, 팀에서 공유하는 개발 환경이라면 다른 사람의 작업에도 영향을 줍니다. 프로세스와 실행 경로를 확인한 뒤 종료 여부를 결정하거나 대체 포트를 사용하세요.

또 다른 실수는 Metro 서버만 8088로 옮기면 앱도 자동으로 새 포트를 찾을 것이라고 생각하는 것입니다. 서버와 앱이 서로 다른 포트를 바라보면 서버가 정상이어도 앱은 연결되지 않습니다. 포트를 바꾼 뒤에는 앱을 실행하는 도구와 네이티브 설정에서 연결 대상도 같은 값인지 점검해야 합니다.

캐시 삭제를 만능 해결책처럼 반복하거나 `metro.config.js`를 통째로 교체하는 방법도 주의해야 합니다. 전자는 실제 설정 오류를 가릴 수 있고, 후자는 프로젝트에 필요했던 resolver나 transformer 구성을 없앨 수 있습니다. 변경 전 파일을 보관하고, 한 번에 하나의 변경만 적용해 결과를 확인하세요.

## 재발 방지

개발 서버를 실행하기 전에 프로젝트 루트와 사용 중인 패키지 관리자를 확인하는 습관을 들이세요. 팀 문서에는 Metro 시작 방법, 프로젝트가 Expo인지 순수 React Native인지, 포트를 변경했을 때 앱 연결 설정도 함께 바꿔야 하는지를 기록해 두면 환경 차이로 생기는 혼선을 줄일 수 있습니다.

Metro 설정은 기본 구성을 유지한 채 필요한 부분만 작게 확장하는 편이 안전합니다. 설정을 수정하는 코드 리뷰에서는 어떤 오류나 요구 사항을 해결하려는 변경인지 설명하고, 앱 실행과 번들 생성까지 확인하세요. React Native [Metro 문서](https://reactnative.dev/docs/metro)를 기준으로 구성 파일을 점검하고, Expo 프로젝트는 Expo 설정 흐름을 따르는 것이 좋습니다.

오류를 다시 만났을 때는 전체 로그, 실행 명령, 포트 사용 여부, 최근 설정 변경을 함께 남겨 두세요. 이 정보가 있으면 서버 시작 실패인지 모듈 변환 실패인지 빠르게 구분할 수 있습니다. 순서대로 확인하면 불필요한 의존성 재설치나 광범위한 캐시 삭제를 줄이고, 원인에 맞는 조치만 적용할 수 있습니다.

## 참고한 자료

- [Metro · React Native](https://reactnative.dev/docs/metro)
- [Troubleshooting · React Native](https://reactnative.dev/docs/troubleshooting)
- [Get Started Without a Framework · React Native](https://reactnative.dev/docs/getting-started-without-a-framework)
- [React Native version mismatch errors · Expo Documentation](https://docs.expo.dev/troubleshooting/react-native-version-mismatch/)
