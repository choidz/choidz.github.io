# Java에서 NoClassDefFoundError 발생 시 해결 방법

## 증상 및 오류 메시지

Java에서 `NoClassDefFoundError`가 발생하면, 실행 중인 애플리케이션이 특정 클래스를 찾지 못했음을 의미합니다. 이 오류는 주로 컴파일 시점에는 존재했던 클래스가 실행 시점에 사라졌거나, 초기화에 실패했을 때 발생합니다. 예를 들어, 다음과 같은 오류 메시지가 나타날 수 있습니다:

![참고 이미지](/images/posts/java에서-noclassdeffounderror-발생-시-해결-방법-01-b8dcf9f7.png)

<small>이미지 출처: https://jojonari.tistory.com/237</small>

```
Exception in thread "main" java.lang.NoClassDefFoundError: ClassName
```

이 오류는 종종 `ClassNotFoundException`과 혼동되지만, 두 오류는 서로 다른 상황에서 발생합니다. `ClassNotFoundException`은 클래스가 아예 존재하지 않을 때 발생하는 반면, `NoClassDefFoundError`는 존재하던 클래스가 실행 시점에 접근할 수 없을 때 발생합니다.

## 원인

`NoClassDefFoundError`의 주요 원인은 다음과 같습니다:
1. **클래스패스 문제**: 클래스가 포함된 JAR 파일이나 클래스 파일이 클래스패스에 포함되어 있지 않거나, 잘못된 경로에 있을 때 발생합니다.
2. **의존성 누락**: 특정 클래스가 다른 클래스에 의존하고 있지만, 해당 의존 클래스가 누락되었을 때 발생합니다.
3. **정적 초기화 실패**: 클래스의 정적 초기화 블록에서 예외가 발생하여 클래스가 초기화되지 못했을 때도 이 오류가 발생합니다.

이러한 원인들을 이해하는 것은 문제를 해결하는 데 중요한 첫걸음입니다.

## 확인 명령어

문제가 발생한 경우, 다음의 명령어를 사용하여 클래스패스를 확인할 수 있습니다:

```bash
java -cp .:lib YourMainClass
```

여기서 `lib`는 의존성 JAR 파일이 위치한 디렉토리입니다. Windows에서는 구분자로 `;`를 사용해야 합니다. 이를 통해 클래스패스가 올바르게 설정되었는지 확인할 수 있습니다.

## 해결 절차

1. **클래스패스 확인**: 클래스패스에 필요한 모든 JAR 파일과 클래스 파일이 포함되어 있는지 확인합니다. Maven을 사용하는 경우, 다음 명령어로 의존성을 확인할 수 있습니다:
   ```bash
   mvn dependency:tree
   ```

2. **정적 초기화 블록 점검**: 클래스의 정적 초기화 블록에서 예외가 발생하지 않는지 확인합니다. 초기화 블록에서 예외가 발생하면 해당 클래스는 초기화 상태로 남아 `NoClassDefFoundError`가 발생할 수 있습니다. 예를 들어:
   ```java
   public class Example {
       static {
           int value = Integer.parseInt("invalid"); // 예외 발생
       }
   }
   ```

3. **JAR 파일 및 버전 점검**: JAR 파일이 서버와 로컬 개발 환경에서 동일한지 확인하고, 버전이 맞는지 검토합니다. 버전이 다르면 호환성 문제가 발생할 수 있습니다.

4. **서버 로그 확인**: 서버의 로그를 확인하여 초기화 실패와 관련된 메시지를 찾아봅니다. `Caused by` 섹션을 통해 더 자세한 원인을 파악할 수 있습니다.

## 흔한 실수

- **클래스패스 누락**: JAR 파일을 추가했으나 클래스패스에 포함시키지 않는 경우가 많습니다.
- **정적 초기화 블록 사용**: 정적 초기화 블록에서 복잡한 로직을 수행하면 예외가 발생할 수 있습니다. 가능한 한 정적 초기화 블록에서의 작업은 최소화하는 것이 좋습니다.
- **버전 관리 소홀**: 의존성 라이브러리의 버전이 다를 경우, 기능이 정상적으로 동작하지 않을 수 있습니다. 항상 일관된 버전을 사용하는 것이 중요합니다.

## 재발 방지 체크리스트

- [ ] 모든 의존성 JAR 파일이 클래스패스에 포함되어 있는가?
- [ ] 정적 초기화 블록에서 예외가 발생하지 않도록 처리했는가?
- [ ] 서버와 로컬 환경에서 동일한 JAR 파일과 버전을 사용하고 있는가?
- [ ] 서버 로그를 통해 초기화 실패 원인을 정기적으로 점검하고 있는가?

이 체크리스트를 통해 `NoClassDefFoundError`를 예방하고, 발생 시 신속하게 대응할 수 있습니다. Java 개발 시 이러한 오류를 이해하고 대응하는 것은 매우 중요한 부분입니다.

![참고 이미지](/images/posts/java에서-noclassdeffounderror-발생-시-해결-방법-00-351bb945.png)

<small>이미지 출처: https://jojonari.tistory.com/237</small>

## 참고한 자료

- [java.lang.NoClassDefFoundError 에러 해결 방법](https://nhj12311.tistory.com/84)
- [[자바(java)\] NoClassDefFoundError](https://jojonari.tistory.com/237)
- [Error: LinkageError (Java)](https://yoonhs98.tistory.com/entry/Error-LinkageError-Java)
