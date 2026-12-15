# SSL 인증서 검증 실패(CERTIFICATE_VERIFY_FAILED) 문제 해결하기

## 증상 및 오류 메시지

SSL 인증서 검증 실패 오류는 주로 `pip install` 명령어를 실행할 때 발생합니다. 다음과 같은 오류 메시지가 나타날 수 있습니다:

```
[SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: unable to get local issuer certificate
```

이 오류는 Python이 HTTPS 연결을 시도할 때, 신뢰할 수 있는 인증서 목록에 해당 인증서의 발급 기관이 없음을 의미합니다. 주로 사내 보안 장비나 프록시 서버가 중간에서 인증서를 다시 서명하여 발생하는 경우가 많습니다.

## 원인 분석

SSL 인증서 검증 실패의 원인은 여러 가지가 있습니다. 대표적인 원인은 다음과 같습니다:

1. **사내 프록시 또는 보안 장비**: 회사의 보안 장비가 HTTPS 트래픽을 검사하며, 이 과정에서 자체 서명된 인증서를 사용합니다.
2. **오래된 pip 또는 certifi 버전**: pip가 사용하는 인증서 목록이 오래된 경우, 새로운 인증서를 인식하지 못할 수 있습니다.
3. **PC의 날짜 및 시간 오류**: 시스템 시간이 잘못 설정되어 있으면 유효한 인증서도 만료된 것으로 인식될 수 있습니다.
4. **Python 버전**: Python의 버전이 낮거나 pip 버전이 오래된 경우에도 문제가 발생할 수 있습니다.

## 확인 명령어

문제를 확인하기 위해 다음 명령어를 실행해 보세요:

```bash
python --version
python -m pip --version
```

또한, 현재 시스템의 날짜와 시간을 확인해 보세요. Windows에서는 작업 표시줄에서 확인할 수 있습니다.

## 해결 절차

### 1단계: 시스템 시간 확인

시스템 시간이 올바른지 확인합니다. 만약 시간이 잘못 설정되어 있다면, 자동으로 시간 설정을 활성화하세요.

### 2단계: pip 및 certifi 업그레이드

pip와 certifi를 최신 버전으로 업그레이드합니다. 다음 명령어를 실행하세요:

```bash
python -m pip install --upgrade pip certifi
```

### 3단계: 사내 루트 인증서 확인

사내망에서 작업하는 경우, 회사의 IT 부서에 문의하여 사내 루트 인증서를 PEM 형식으로 요청합니다. 이 인증서를 사용하여 pip가 인증서를 검증할 수 있도록 설정합니다.

### 4단계: 인증서 파일 지정

인증서를 지정하여 pip 명령어를 실행할 수 있습니다. 다음 명령어를 사용해 보세요:

```bash
python -m pip install requests --cert C:\certs\company-root.pem
```

이 방법이 효과가 있다면, 이후에는 pip 설정 파일에 인증서를 추가하여 매번 지정할 필요가 없도록 할 수 있습니다:

```bash
pip config set global.cert C:\certs\company-root.pem
```

### 5단계: 환경 변수 설정

환경 변수를 설정하여 인증서 경로를 지정할 수 있습니다. Windows에서는 다음과 같이 설정합니다:

```bash
set SSL_CERT_FILE=C:\certs\company-root.pem
```

Linux 및 macOS에서는 다음과 같이 설정합니다:

```bash
export SSL_CERT_FILE=/path/to/company-root.pem
```

### 6단계: --trusted-host 사용(비추천)

임시 방편으로 `--trusted-host` 옵션을 사용할 수 있지만, 이는 보안 위험이 있으므로 가급적 사용하지 않는 것이 좋습니다. 다음과 같이 사용할 수 있습니다:

```bash
python -m pip install requests --trusted-host pypi.org --trusted-host files.pythonhosted.org
```

## 흔한 실수

- **인증서 파일 경로 오류**: 인증서 파일 경로가 올바른지 확인하세요. 잘못된 경로를 지정하면 여전히 인증서 검증 실패 오류가 발생합니다.
- **환경 변수 설정 누락**: 환경 변수를 설정한 후에는 새로운 터미널 세션을 열어야 적용됩니다.

## 재발 방지 체크리스트

1. **pip 및 certifi 버전 정기적으로 확인**: 최신 버전으로 유지합니다.
2. **시스템 시간 자동 동기화 설정**: 항상 정확한 시간을 유지합니다.
3. **사내 루트 인증서 관리**: IT 부서와 협력하여 필요한 인증서를 항상 확보합니다.
4. **환경 변수 설정 확인**: 필요한 환경 변수가 올바르게 설정되어 있는지 정기적으로 점검합니다.

이러한 절차를 통해 SSL 인증서 검증 실패 문제를 효과적으로 해결하고 재발을 방지할 수 있습니다. 문제가 지속될 경우, IT 부서와 협력하여 더 깊은 원인을 파악하는 것이 좋습니다.

![Python SSL CERTIFICATE_VERIFY_FAILED 해결 대표 이미지 - certifi 갱신·truststore 주입·Docker CA 설정 3단계](/images/posts/ssl-인증서-검증-실패-certificate-verify-failed-문제-해결하기-00-9e27bc73.jpg)

<small>이미지 출처: https://nyongs-house.tistory.com/entry/python-ssl-certificate-verify-failed-docker-certifi-fix</small>

## 참고한 자료

- [pip CERTIFICATE_VERIFY_FAILED 오류, 회사망·백신 인증서 5단계 해결](https://itrainbowm.tistory.com/185)
- [pip install SSL: CERTIFICATE_VERIFY_FAILED 오류 해결 방법｜원인부터 사내 프록시 인증서 설정까지](https://neos35.tistory.com/705)
- [Python pip SSL: CERTIFICATE_VERIFY_FAILED — 사내망·맥북 인증서 오류 해결](https://autotack.tistory.com/entry/python-pip-certificate-verify-failed-fix)
- [Python SSL CERTIFICATE_VERIFY_FAILED 해결: Docker·certifi·사내 프록시 인증서 오류](https://nyongs-house.tistory.com/entry/python-ssl-certificate-verify-failed-docker-certifi-fix)
- [[ python \] SSL: CERTIFICATE_VERIFY_FAILED 에러 해결](https://it-ability.tistory.com/170)
